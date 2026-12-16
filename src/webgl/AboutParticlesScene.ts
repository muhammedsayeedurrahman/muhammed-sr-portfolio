import * as THREE from "three";

/**
 * Dark 3D GPU particle cloud/burst scene for /about hero behind the giant white wordmark.
 */
export class AboutParticlesScene {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  private points: THREE.Points;
  private basePositions: Float32Array;
  private time = 0;
  private mouseNdc = new THREE.Vector2(0, 0);
  private smoothMouse = new THREE.Vector2(0, 0);

  constructor() {
    this.scene.background = new THREE.Color("#06070d");
    this.camera.position.set(0, 0, 9.5);

    const count = 2600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.basePositions = new Float32Array(count * 3);

    const cBlue = new THREE.Color("#1a2ffb");
    const cCyan = new THREE.Color("#00f0ff");
    const cWhite = new THREE.Color("#f0f1fa");

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = 1.6 + Math.pow(Math.random(), 0.7) * 3.8;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.basePositions[i * 3] = x;
      this.basePositions[i * 3 + 1] = y;
      this.basePositions[i * 3 + 2] = z;

      const pick = Math.random();
      const col = pick < 0.55 ? cBlue : pick < 0.85 ? cWhite : cCyan;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
    this.scene.add(this.points);
  }

  public setMouse(ndcX: number, ndcY: number): void {
    this.mouseNdc.set(ndcX, ndcY);
  }

  public resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  public update(dt: number): void {
    this.time += dt;
    this.smoothMouse.lerp(this.mouseNdc, Math.min(1, dt * 4));
    this.camera.position.x = this.smoothMouse.x * 1.1;
    this.camera.position.y = this.smoothMouse.y * 0.7;
    this.camera.lookAt(0, 0, 0);

    this.points.rotation.y = this.time * 0.12 + this.smoothMouse.x * 0.35;
    this.points.rotation.x = Math.sin(this.time * 0.25) * 0.15 - this.smoothMouse.y * 0.25;

    const attr = this.points.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      const bx = this.basePositions[i * 3];
      const by = this.basePositions[i * 3 + 1];
      const bz = this.basePositions[i * 3 + 2];
      const wave = 1 + Math.sin(this.time * 0.9 + bx * 0.6 + by * 0.6) * 0.08;
      attr.setXYZ(i, bx * wave, by * wave, bz * wave);
    }
    attr.needsUpdate = true;
  }
}
