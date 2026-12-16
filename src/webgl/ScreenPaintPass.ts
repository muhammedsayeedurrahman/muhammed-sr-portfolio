import * as THREE from "three";

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const PAINT_SIM_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D u_prevPaint;
  uniform vec2 u_texelSize;
  uniform vec4 u_drawFrom;
  uniform vec4 u_drawTo;
  uniform vec2 u_vel;
  uniform float u_pushStrength;
  uniform vec3 u_dissipations;
  varying vec2 v_uv;

  vec2 sdSegment(in vec2 p, in vec2 a, in vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = max(dot(ba, ba), 0.0001);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    return vec2(length(pa - ba * h), h);
  }

  void main() {
    vec2 res = sdSegment(gl_FragCoord.xy, u_drawFrom.xy, u_drawTo.xy);
    vec2 radiusWeight = mix(u_drawFrom.zw, u_drawTo.zw, res.y);
    float d = 1.0 - smoothstep(-0.01, max(radiusWeight.x, 0.001), res.x);

    vec4 prevLow = texture2D(u_prevPaint, v_uv);
    vec2 velInv = (0.5 - prevLow.xy) * u_pushStrength;

    vec4 data = texture2D(u_prevPaint, v_uv + velInv * u_texelSize);
    data.xy -= 0.5;

    vec4 delta = (u_dissipations.xxyz - 1.0) * data;
    delta += vec4(u_vel * d, radiusWeight.yy * d);
    delta.zw = sign(delta.zw) * max(vec2(0.003), abs(delta.zw));

    data += delta;
    data.xy += 0.5;
    gl_FragColor = clamp(data, vec4(0.0), vec4(1.0));
  }
`;

const DISTORTION_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D u_sceneTexture;
  uniform sampler2D u_paintTexture;
  uniform vec2 u_paintTexelSize;
  uniform float u_amount;
  uniform float u_rgbShift;
  uniform float u_shade;
  varying vec2 v_uv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec4 data = texture2D(u_paintTexture, v_uv);
    float weight = (data.z + data.w) * 0.5;
    vec2 vel = (0.5 - data.xy) * 2.0 * weight;

    float jitter = hash12(gl_FragCoord.xy);
    vec2 velocity = vel * (u_amount / 4.0) * u_paintTexelSize;
    vec2 uv = v_uv + jitter * velocity;

    vec4 color = vec4(0.0);
    for (int i = 0; i < 9; i++) {
      color += texture2D(u_sceneTexture, clamp(uv, 0.001, 0.999));
      uv += velocity;
    }
    color /= 9.0;

    float mag = max(abs(vel.x), abs(vel.y));
    color.rgb += sin(vec3(vel.x + vel.y) * 36.0 + vec3(0.0, 2.0, 4.0) * u_rgbShift)
               * smoothstep(0.45, -0.8, weight)
               * u_shade * mag;

    gl_FragColor = color;
  }
`;

export class ScreenPaintPass {
  private quadScene = new THREE.Scene();
  private quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quadMesh: THREE.Mesh;

  private prevRT: THREE.WebGLRenderTarget;
  private currRT: THREE.WebGLRenderTarget;
  private sceneRT: THREE.WebGLRenderTarget;

  private simMat: THREE.ShaderMaterial;
  private distortMat: THREE.ShaderMaterial;

  private fromDraw = new THREE.Vector4(0, 0, 0, 0);
  private toDraw = new THREE.Vector4(0, 0, 0, 0);
  private vel = new THREE.Vector2(0, 0);
  private mouseNdc = new THREE.Vector2(0, 0);
  private prevMousePx = new THREE.Vector2(0, 0);
  private mousePx = new THREE.Vector2(0, 0);
  private hasMoved = false;

  constructor(width: number, height: number) {
    const pw = Math.max(1, width >> 2);
    const ph = Math.max(1, height >> 2);

    const rtOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    this.prevRT = new THREE.WebGLRenderTarget(pw, ph, rtOpts);
    this.currRT = new THREE.WebGLRenderTarget(pw, ph, rtOpts);
    this.sceneRT = new THREE.WebGLRenderTarget(Math.max(1, width), Math.max(1, height), {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
    });

    this.simMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: PAINT_SIM_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        u_prevPaint: { value: this.prevRT.texture },
        u_texelSize: { value: new THREE.Vector2(1 / pw, 1 / ph) },
        u_drawFrom: { value: this.fromDraw },
        u_drawTo: { value: this.toDraw },
        u_vel: { value: this.vel },
        u_pushStrength: { value: 22.0 },
        u_dissipations: { value: new THREE.Vector3(0.96, 0.965, 0.55) },
      },
    });

    this.distortMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DISTORTION_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        u_sceneTexture: { value: this.sceneRT.texture },
        u_paintTexture: { value: this.currRT.texture },
        u_paintTexelSize: { value: new THREE.Vector2(1 / pw, 1 / ph) },
        u_amount: { value: 16.0 },
        u_rgbShift: { value: 1.0 },
        u_shade: { value: 0.55 },
      },
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );
    this.quadMesh = new THREE.Mesh(geo, this.simMat);
    this.quadScene.add(this.quadMesh);
  }

  public getSceneRenderTarget(): THREE.WebGLRenderTarget {
    return this.sceneRT;
  }

  public clear(renderer: THREE.WebGLRenderer): void {
    const oldColor = renderer.getClearColor(new THREE.Color());
    const oldAlpha = renderer.getClearAlpha();
    renderer.setClearColor(new THREE.Color(0.5, 0.5, 0), 0);
    renderer.setRenderTarget(this.prevRT);
    renderer.clear(true, false, false);
    renderer.setRenderTarget(this.currRT);
    renderer.clear(true, false, false);
    renderer.setRenderTarget(null);
    renderer.setClearColor(oldColor, oldAlpha);
  }

  public setPointer(clientX: number, clientY: number, width: number, height: number): void {
    this.prevMousePx.copy(this.mousePx);
    this.mousePx.set(clientX, clientY);
    this.mouseNdc.set((clientX / width) * 2 - 1, -(clientY / height) * 2 + 1);
    if (!this.hasMoved) {
      this.prevMousePx.copy(this.mousePx);
      const pw = this.currRT.width;
      const ph = this.currRT.height;
      this.toDraw.set(((this.mouseNdc.x + 1) * pw) / 2, ((this.mouseNdc.y + 1) * ph) / 2, 0, 1);
      this.fromDraw.copy(this.toDraw);
      this.hasMoved = true;
    }
  }

  public resize(width: number, height: number, renderer: THREE.WebGLRenderer): void {
    const pw = Math.max(1, width >> 2);
    const ph = Math.max(1, height >> 2);
    this.prevRT.setSize(pw, ph);
    this.currRT.setSize(pw, ph);
    this.sceneRT.setSize(Math.max(1, width), Math.max(1, height));
    this.simMat.uniforms.u_texelSize.value.set(1 / pw, 1 / ph);
    this.distortMat.uniforms.u_paintTexelSize.value.set(1 / pw, 1 / ph);
    this.clear(renderer);
  }

  public updateAndComposite(renderer: THREE.WebGLRenderer, dt: number): void {
    const pw = this.currRT.width;
    const ph = this.currRT.height;

    const tmp = this.prevRT;
    this.prevRT = this.currRT;
    this.currRT = tmp;

    const dist = this.mousePx.distanceTo(this.prevMousePx);
    this.prevMousePx.copy(this.mousePx);

    const radius = this.hasMoved ? Math.min(24, (dist / 85) * 22) : 0;
    this.fromDraw.copy(this.toDraw);
    this.toDraw.set(
      ((this.mouseNdc.x + 1) * pw) / 2,
      ((this.mouseNdc.y + 1) * ph) / 2,
      radius,
      1
    );

    const dx = (this.toDraw.x - this.fromDraw.x) * Math.min(dt, 0.05) * 0.9;
    const dy = (this.toDraw.y - this.fromDraw.y) * Math.min(dt, 0.05) * 0.9;
    this.vel.multiplyScalar(0.8).add(new THREE.Vector2(dx, dy));

    // Step 1: update paint ping-pong FBO
    this.simMat.uniforms.u_prevPaint.value = this.prevRT.texture;
    this.quadMesh.material = this.simMat;
    renderer.setRenderTarget(this.currRT);
    renderer.render(this.quadScene, this.quadCamera);

    // Step 2: composite scene + chromatic cursor smear to screen
    this.distortMat.uniforms.u_sceneTexture.value = this.sceneRT.texture;
    this.distortMat.uniforms.u_paintTexture.value = this.currRT.texture;
    this.quadMesh.material = this.distortMat;
    renderer.setRenderTarget(null);
    renderer.render(this.quadScene, this.quadCamera);
  }

  public dispose(): void {
    this.prevRT.dispose();
    this.currRT.dispose();
    this.sceneRT.dispose();
    this.simMat.dispose();
    this.distortMat.dispose();
    this.quadMesh.geometry.dispose();
  }
}
