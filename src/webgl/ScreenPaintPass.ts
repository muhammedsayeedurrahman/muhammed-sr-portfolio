import * as THREE from "three";

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Upgraded ScreenPaint simulation with curl-noise fluid advection
 * and smooth HalfFloat-ready dissipation.
 */
const PAINT_SIM_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D u_prevPaint;
  uniform vec2 u_texelSize;
  uniform vec4 u_drawFrom;
  uniform vec4 u_drawTo;
  uniform vec2 u_vel;
  uniform float u_pushStrength;
  uniform float u_curlScale;
  uniform float u_curlStrength;
  uniform vec3 u_dissipations;
  varying vec2 v_uv;

  vec2 sdSegment(in vec2 p, in vec2 a, in vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = max(dot(ba, ba), 0.0001);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    return vec2(length(pa - ba * h), h);
  }

  vec2 hash2(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
  }

  vec3 noised(in vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    vec2 ga = hash2(i + vec2(0.0, 0.0));
    vec2 gb = hash2(i + vec2(1.0, 0.0));
    vec2 gc = hash2(i + vec2(0.0, 1.0));
    vec2 gd = hash2(i + vec2(1.0, 1.0));
    float va = dot(ga, f - vec2(0.0, 0.0));
    float vb = dot(gb, f - vec2(1.0, 0.0));
    float vc = dot(gc, f - vec2(0.0, 1.0));
    float vd = dot(gd, f - vec2(1.0, 1.0));
    return vec3(
      va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * (va - vb - vc + vd),
      ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd)
         + du * (u.yx * (va - vb - vc + vd) + vec2(vb, vc) - va)
    );
  }

  void main() {
    vec2 res = sdSegment(gl_FragCoord.xy, u_drawFrom.xy, u_drawTo.xy);
    vec2 radiusWeight = mix(u_drawFrom.zw, u_drawTo.zw, res.y);
    float d = 1.0 - smoothstep(0.0, max(radiusWeight.x, 0.001), res.x);

    vec4 prevLow = texture2D(u_prevPaint, v_uv);
    vec2 velInv = (0.5 - prevLow.xy) * u_pushStrength;

    vec3 n3 = noised(gl_FragCoord.xy * u_curlScale * (1.0 - prevLow.xy));
    vec2 curl = noised(gl_FragCoord.xy * u_curlScale * (2.0 - prevLow.xy * (0.5 + n3.x) + n3.yz * 0.1)).yz;
    velInv += curl * (prevLow.z + prevLow.w) * u_curlStrength;

    vec4 data = texture2D(u_prevPaint, clamp(v_uv + velInv * u_texelSize, 0.001, 0.999));
    data.xy -= 0.5;

    data.xy *= u_dissipations.x;
    data.z *= u_dissipations.y;
    data.w *= u_dissipations.z;

    data.xy += u_vel * d;
    data.z = max(data.z, radiusWeight.y * d);
    data.w = max(data.w, radiusWeight.y * d);

    data.xy += 0.5;
    gl_FragColor = clamp(data, vec4(0.0), vec4(1.0));
  }
`;

/**
 * Composite shader with proper Three.js ACES tone mapping + linear-to-sRGB output encoding
 * so dark studio backgrounds and satin graphite 3D crosses retain full tonal richness.
 */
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

    // Refined liquid-glass cobalt / ice-cyan refractive wake (restrained, real optical sheen)
    float mag = max(abs(vel.x), abs(vel.y));
    vec3 cobalt = vec3(0.09, 0.24, 0.96);
    vec3 iceCyan = vec3(0.06, 0.72, 0.94);
    vec3 wakeTint = mix(cobalt, iceCyan, smoothstep(0.05, 0.55, mag + weight * 0.45));
    color.rgb += wakeTint * smoothstep(0.04, 0.78, weight) * u_shade * (0.11 + mag * 0.55);

    gl_FragColor = vec4(color.rgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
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
  private lastSampledPx = new THREE.Vector2(0, 0);
  private mousePx = new THREE.Vector2(0, 0);
  private pendingTravel = 0;
  private hasMoved = false;

  constructor(width: number, height: number) {
    const pw = Math.max(1, width >> 2);
    const ph = Math.max(1, height >> 2);

    const rtOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    this.prevRT = new THREE.WebGLRenderTarget(pw, ph, rtOpts);
    this.currRT = new THREE.WebGLRenderTarget(pw, ph, rtOpts);
    this.sceneRT = new THREE.WebGLRenderTarget(Math.max(1, width), Math.max(1, height), {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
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
        u_pushStrength: { value: 7.5 },
        u_curlScale: { value: 0.032 },
        u_curlStrength: { value: 1.65 },
        u_dissipations: { value: new THREE.Vector3(0.972, 0.97, 0.90) },
      },
    });

    this.distortMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DISTORTION_FRAG,
      depthTest: false,
      depthWrite: false,
      toneMapped: true,
      uniforms: {
        u_sceneTexture: { value: this.sceneRT.texture },
        u_paintTexture: { value: this.currRT.texture },
        u_paintTexelSize: { value: new THREE.Vector2(1 / pw, 1 / ph) },
        u_amount: { value: 20.0 },
        u_rgbShift: { value: 0.85 },
        u_shade: { value: 0.92 },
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
    const prevX = this.mousePx.x;
    const prevY = this.mousePx.y;
    this.mousePx.set(clientX, clientY);
    this.mouseNdc.set((clientX / width) * 2 - 1, -(clientY / height) * 2 + 1);
    if (!this.hasMoved) {
      this.lastSampledPx.copy(this.mousePx);
      const pw = this.currRT.width;
      const ph = this.currRT.height;
      this.toDraw.set(((this.mouseNdc.x + 1) * pw) / 2, ((this.mouseNdc.y + 1) * ph) / 2, 0, 1);
      this.fromDraw.copy(this.toDraw);
      this.hasMoved = true;
    } else {
      this.pendingTravel += Math.hypot(clientX - prevX, clientY - prevY);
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

  public updateAndComposite(renderer: THREE.WebGLRenderer, _dt: number): void {
    const pw = this.currRT.width;
    const ph = this.currRT.height;

    const tmp = this.prevRT;
    this.prevRT = this.currRT;
    this.currRT = tmp;

    const dist = Math.max(this.pendingTravel, this.mousePx.distanceTo(this.lastSampledPx));
    this.lastSampledPx.copy(this.mousePx);
    this.pendingTravel = 0;

    const radius = this.hasMoved && dist > 0.5 ? Math.min(36, 10 + (dist / 40) * 24) : 0;
    this.fromDraw.copy(this.toDraw);
    this.toDraw.set(
      ((this.mouseNdc.x + 1) * pw) / 2,
      ((this.mouseNdc.y + 1) * ph) / 2,
      radius,
      1
    );

    const dx = Math.max(-0.42, Math.min(0.42, (this.toDraw.x - this.fromDraw.x) * 0.055));
    const dy = Math.max(-0.42, Math.min(0.42, (this.toDraw.y - this.fromDraw.y) * 0.055));
    this.vel.multiplyScalar(0.74).add(new THREE.Vector2(dx, dy));

    // Step 1: update paint ping-pong FBO
    this.simMat.uniforms.u_prevPaint.value = this.prevRT.texture;
    this.quadMesh.material = this.simMat;
    renderer.setRenderTarget(this.currRT);
    renderer.render(this.quadScene, this.quadCamera);

    // Step 2: composite scene + chromatic cursor smear to screen (with tone mapping & sRGB output)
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
