import * as THREE from "three";

const PALETTE = ["#1a2ffb", "#c1ff00", "#ff4c41", "#8832f7", "#ffc000"];
const GRAVITY_FACTOR = 38;

interface BalloonBody {
  group: THREE.Group;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  radius: number;
  mass: number;
  isColored: boolean;
  material: THREE.MeshPhysicalMaterial;
}

/**
 * Upgraded HomeBalloonsScene:
 * - Studio radial lighting & satin graphite / electric blue / crisp white 3D crosses
 * - Strong pointer-swat repulsion + tangential swipe velocity transfer
 * - Scroll-velocity wave impulse & camera parallax matching Lusion/Zenku's tactile flow
 */
export class HomeBalloonsScene {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  private bodies: BalloonBody[] = [];
  private colorIndex = 0;

  private mouseNdc = new THREE.Vector2(0, 0);
  private smoothMouse = new THREE.Vector2(0, 0);
  private mouseWorld = new THREE.Vector3(0, 0, 0);
  private prevMouseWorld = new THREE.Vector3(0, 0, 0);
  private scrollVelocity = 0;

  private tmpV0 = new THREE.Vector3();
  private tmpV1 = new THREE.Vector3();
  private tmpNormal = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();
  private swirlAxis = new THREE.Vector3(1, 1, 1).normalize();

  constructor() {
    this.scene.background = new THREE.Color("#0e111b");
    this.camera.position.set(0, 0, 17.5);

    // Rich multi-angle studio lighting so dark graphite crosses pop with silhouette & sheen
    this.scene.add(new THREE.AmbientLight("#d6e0ff", 0.72));

    const keyLight = new THREE.DirectionalLight("#ffffff", 2.8);
    keyLight.position.set(10, 12, 10);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#5c80ff", 1.65);
    fillLight.position.set(-12, -5, 7);
    this.scene.add(fillLight);

    const rimCyan = new THREE.PointLight("#00f0ff", 28, 42);
    rimCyan.position.set(-6, 9, -6);
    this.scene.add(rimCyan);

    const rimBottom = new THREE.PointLight("#1a2ffb", 22, 36);
    rimBottom.position.set(6, -8, 6);
    this.scene.add(rimBottom);

    // Shared rounded-cross geometry (3 orthogonal capsules)
    const armGeo = new THREE.CapsuleGeometry(0.32, 1.12, 10, 20);
    const armY = armGeo.clone();
    const armX = armGeo.clone().rotateZ(Math.PI / 2);
    const armZ = armGeo.clone().rotateX(Math.PI / 2);

    const configs = [
      // Electric accent crosses
      ...Array.from({ length: 5 }, (_, i) => ({
        color: PALETTE[0],
        roughness: i % 2 === 0 ? 0.18 : 0.56,
        metalness: i % 2 === 0 ? 0.18 : 0.08,
        clearcoat: i % 2 === 0 ? 1.0 : 0.28,
        isColored: true,
        radius: 1.02 + (i % 2) * 0.12,
      })),
      // Satin graphite crosses (clearly visible against #0e111b studio dark)
      ...Array.from({ length: 6 }, (_, i) => ({
        color: i < 3 ? "#2b3042" : "#3a4056",
        roughness: i < 4 ? 0.52 : 0.16,
        metalness: 0.24,
        clearcoat: i < 4 ? 0.25 : 0.95,
        isColored: false,
        radius: 0.96 + (i % 3) * 0.08,
      })),
      // Crisp studio white crosses
      ...Array.from({ length: 5 }, (_, i) => ({
        color: "#eceef7",
        roughness: i < 3 ? 0.55 : 0.15,
        metalness: 0.06,
        clearcoat: i < 3 ? 0.2 : 0.85,
        isColored: false,
        radius: 0.96 + (i % 2) * 0.14,
      })),
    ];

    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    configs.forEach((cfg) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(cfg.color),
        roughness: cfg.roughness,
        metalness: cfg.metalness,
        clearcoat: cfg.clearcoat,
        clearcoatRoughness: cfg.roughness * 0.5,
      });

      const group = new THREE.Group();
      group.add(new THREE.Mesh(armX, mat));
      group.add(new THREE.Mesh(armY, mat));
      group.add(new THREE.Mesh(armZ, mat));
      group.scale.setScalar(cfg.radius);

      const pos = new THREE.Vector3(
        (rand() - 0.5) * 9,
        (rand() - 0.5) * 7,
        (rand() - 0.5) * 5
      );
      const vel = pos.clone().multiplyScalar(-1.4);
      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)
      );

      group.position.copy(pos);
      group.quaternion.copy(quat);
      this.scene.add(group);

      this.bodies.push({
        group,
        position: pos,
        velocity: vel,
        quaternion: quat,
        radius: cfg.radius * 1.06,
        mass: cfg.radius * cfg.radius * cfg.radius * 4.18,
        isColored: cfg.isColored,
        material: mat,
      });
    });
  }

  public setMouse(ndcX: number, ndcY: number): void {
    this.mouseNdc.set(ndcX, ndcY);
  }

  public setScrollVelocity(v: number): void {
    this.scrollVelocity = v;
  }

  public scatterAndCycleColor(): void {
    this.colorIndex = (this.colorIndex + 1) % PALETTE.length;
    const nextColor = new THREE.Color(PALETTE[this.colorIndex]);

    for (const body of this.bodies) {
      if (body.isColored) {
        body.material.color.copy(nextColor);
      }
      const impulse = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      )
        .normalize()
        .multiplyScalar(18);
      body.velocity.negate().add(impulse);
    }
  }

  public resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  public update(dt: number): void {
    const step = Math.min(dt, 0.033);

    // Subtle pointer & scroll camera parallax
    this.smoothMouse.lerp(this.mouseNdc, Math.min(1, step * 5));
    this.camera.position.x = this.smoothMouse.x * 0.9;
    this.camera.position.y = this.smoothMouse.y * 0.55;
    this.camera.position.z = 17.5 - Math.min(1.6, Math.abs(this.scrollVelocity) * 0.03);
    this.camera.lookAt(0, 0, 0);

    // Project cursor onto z=0 plane
    this.tmpV0.set(this.mouseNdc.x, this.mouseNdc.y, 0.5).unproject(this.camera);
    this.tmpV0.sub(this.camera.position).normalize();
    const t = -this.camera.position.z / (this.tmpV0.z || -1);
    this.prevMouseWorld.copy(this.mouseWorld);
    this.mouseWorld.copy(this.camera.position).addScaledVector(this.tmpV0, t);

    const mouseDelta = this.tmpV1
      .copy(this.mouseWorld)
      .sub(this.prevMouseWorld)
      .multiplyScalar(0.32 / Math.max(step, 0.008));

    // Clamp swipe force for stability
    if (mouseDelta.length() > 32) {
      mouseDelta.setLength(32);
    }

    const scrollKickY = Math.max(-12, Math.min(12, this.scrollVelocity * 0.14));

    for (let i = 0; i < this.bodies.length; i++) {
      const a = this.bodies[i];
      // Central gravity toward origin + subtle scroll wave
      const grav = this.tmpV0
        .copy(a.position)
        .negate()
        .multiplyScalar(GRAVITY_FACTOR / a.mass);
      grav.y += scrollKickY * (i % 2 === 0 ? 0.45 : -0.35);
      a.velocity.addScaledVector(grav, step);

      for (let j = i + 1; j < this.bodies.length; j++) {
        const b = this.bodies[j];
        this.tmpNormal.copy(a.position).sub(b.position);
        const dist = this.tmpNormal.length();
        const minDist = a.radius + b.radius;
        if (dist > 0.0001 && dist < minDist) {
          this.tmpNormal.divideScalar(dist);
          const overlap = (minDist - dist) * 0.5;
          a.position.addScaledVector(this.tmpNormal, overlap);
          b.position.addScaledVector(this.tmpNormal, -overlap);

          const va = a.velocity.dot(this.tmpNormal);
          const vb = b.velocity.dot(this.tmpNormal);
          const restitution = 0.82;
          const totalMass = a.mass + b.mass;
          const newVa = (a.mass * va + b.mass * vb - b.mass * (va - vb) * restitution) / totalMass;
          const newVb = (a.mass * va + b.mass * vb - a.mass * (vb - va) * restitution) / totalMass;
          a.velocity.addScaledVector(this.tmpNormal, (newVa - va) * 0.72);
          b.velocity.addScaledVector(this.tmpNormal, (newVb - vb) * 0.72);
        }
      }

      // Strong tactile pointer repulsion + swipe velocity transfer
      const toMouse = this.tmpNormal.copy(a.position).sub(this.mouseWorld);
      const mDist = toMouse.length();
      const repulseR = a.radius + 2.35;
      if (mDist > 0.001 && mDist < repulseR) {
        toMouse.divideScalar(mDist);
        const falloff = (repulseR - mDist) / repulseR;
        a.velocity.addScaledVector(toMouse, falloff * 34 * step);
        a.velocity.addScaledVector(mouseDelta, falloff * 0.22);
      }

      // Ambient swirl + quaternion spin from velocity
      const angle = step * 0.3 * (i % 2 === 0 ? 1 : -1);
      this.tmpQuat.setFromAxisAngle(this.swirlAxis, angle);
      a.position.applyQuaternion(this.tmpQuat);

      const spinAxis = this.tmpV0.copy(a.position).cross(a.velocity);
      const spinMag = spinAxis.length() / (a.mass * 0.52);
      if (spinMag > 0.001) {
        spinAxis.normalize();
        this.tmpQuat.setFromAxisAngle(spinAxis, Math.min(spinMag, 3.2) * step);
        a.quaternion.premultiply(this.tmpQuat);
      }

      a.position.addScaledVector(a.velocity, step);
      a.velocity.multiplyScalar(Math.pow(0.28, step));

      a.group.position.copy(a.position);
      a.group.quaternion.copy(a.quaternion);
    }

    this.scrollVelocity *= 0.88;
  }
}
