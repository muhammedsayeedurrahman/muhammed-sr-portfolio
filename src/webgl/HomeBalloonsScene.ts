import * as THREE from "three";

const PALETTE = ["#1a2ffb", "#c1ff00", "#ff4c41", "#8832f7", "#ffc000"];
const GRAVITY_FACTOR = 34;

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
 * Clean-room recreation of HomeBalloons:
 * Floating 3D rounded interlocking cross-cylinders with central radial gravity,
 * pairwise sphere-sphere elastic collision, mouse-ray repulsion, and click-to-scatter palette cycle.
 */
export class HomeBalloonsScene {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  private bodies: BalloonBody[] = [];
  private colorIndex = 0;

  private mouseNdc = new THREE.Vector2(0, 0);
  private mouseWorld = new THREE.Vector3(0, 0, 0);
  private prevMouseWorld = new THREE.Vector3(0, 0, 0);
  private tmpV0 = new THREE.Vector3();
  private tmpV1 = new THREE.Vector3();
  private tmpNormal = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();
  private swirlAxis = new THREE.Vector3(1, 1, 1).normalize();

  constructor() {
    this.scene.background = new THREE.Color("#111216");
    this.camera.position.set(0, 0, 17.5);

    // Studio three-point lighting + subtle rim
    const ambient = new THREE.AmbientLight("#ffffff", 0.55);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffffff", 2.4);
    keyLight.position.set(10, 10, 8);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#6c8cff", 1.15);
    fillLight.position.set(-10, -4, 6);
    this.scene.add(fillLight);

    const rimLight = new THREE.PointLight("#00f0ff", 18, 35);
    rimLight.position.set(0, 8, -8);
    this.scene.add(rimLight);

    // Build shared rounded-cross geometry (3 orthogonal capsules)
    const armGeo = new THREE.CapsuleGeometry(0.32, 1.12, 10, 20);
    const armY = armGeo.clone();
    const armX = armGeo.clone().rotateZ(Math.PI / 2);
    const armZ = armGeo.clone().rotateX(Math.PI / 2);

    const configs = [
      // Colored accent crosses
      ...Array.from({ length: 5 }, (_, i) => ({
        color: PALETTE[0],
        roughness: i % 2 === 0 ? 0.22 : 0.68,
        metalness: i % 2 === 0 ? 0.15 : 0.05,
        clearcoat: i % 2 === 0 ? 0.85 : 0.15,
        isColored: true,
        radius: 1.0 + (i % 2) * 0.12,
      })),
      // Matte charcoal crosses
      ...Array.from({ length: 6 }, (_, i) => ({
        color: "#1a1c24",
        roughness: i < 4 ? 0.72 : 0.18,
        metalness: 0.12,
        clearcoat: i < 4 ? 0.1 : 0.9,
        isColored: false,
        radius: 0.96 + (i % 3) * 0.08,
      })),
      // Matte off-white crosses
      ...Array.from({ length: 5 }, (_, i) => ({
        color: "#e6e8f2",
        roughness: i < 3 ? 0.65 : 0.16,
        metalness: 0.05,
        clearcoat: i < 3 ? 0.1 : 0.8,
        isColored: false,
        radius: 0.94 + (i % 2) * 0.14,
      })),
    ];

    // Deterministic placement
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
        clearcoatRoughness: cfg.roughness * 0.6,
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
        .multiplyScalar(14);
      body.velocity.negate().add(impulse);
    }
  }

  public resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  public update(dt: number): void {
    const step = Math.min(dt, 0.033);

    // Project cursor onto z=0 plane
    this.tmpV0.set(this.mouseNdc.x, this.mouseNdc.y, 0.5).unproject(this.camera);
    this.tmpV0.sub(this.camera.position).normalize();
    const t = -this.camera.position.z / (this.tmpV0.z || -1);
    this.prevMouseWorld.copy(this.mouseWorld);
    this.mouseWorld.copy(this.camera.position).addScaledVector(this.tmpV0, t);

    const mouseDelta = this.tmpV1
      .copy(this.mouseWorld)
      .sub(this.prevMouseWorld)
      .multiplyScalar(0.14 / Math.max(step, 0.008));

    // Gravity + pairwise collision + mouse repulsion + swirl
    for (let i = 0; i < this.bodies.length; i++) {
      const a = this.bodies[i];
      // Central gravity toward origin
      const grav = this.tmpV0
        .copy(a.position)
        .negate()
        .multiplyScalar(GRAVITY_FACTOR / a.mass);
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
          const restitution = 0.78;
          const totalMass = a.mass + b.mass;
          const newVa = (a.mass * va + b.mass * vb - b.mass * (va - vb) * restitution) / totalMass;
          const newVb = (a.mass * va + b.mass * vb - a.mass * (vb - va) * restitution) / totalMass;
          a.velocity.addScaledVector(this.tmpNormal, (newVa - va) * 0.65);
          b.velocity.addScaledVector(this.tmpNormal, (newVb - vb) * 0.65);
        }
      }

      // Mouse repulsion
      const toMouse = this.tmpNormal.copy(a.position).sub(this.mouseWorld);
      const mDist = toMouse.length();
      const repulseR = a.radius + 1.45;
      if (mDist > 0.001 && mDist < repulseR) {
        toMouse.divideScalar(mDist);
        const push = (repulseR - mDist) * 18 * step;
        a.velocity.addScaledVector(toMouse, push);
        a.velocity.addScaledVector(mouseDelta, 0.04);
      }

      // Gentle ambient swirl + rotational spin
      const angle = step * 0.25 * (i % 2 === 0 ? 1 : -1);
      this.tmpQuat.setFromAxisAngle(this.swirlAxis, angle);
      a.position.applyQuaternion(this.tmpQuat);

      const spinAxis = this.tmpV0.copy(a.position).cross(a.velocity);
      const spinMag = spinAxis.length() / (a.mass * 0.65);
      if (spinMag > 0.001) {
        spinAxis.normalize();
        this.tmpQuat.setFromAxisAngle(spinAxis, Math.min(spinMag, 2.2) * step);
        a.quaternion.premultiply(this.tmpQuat);
      }

      a.position.addScaledVector(a.velocity, step);
      a.velocity.multiplyScalar(Math.pow(0.24, step));

      a.group.position.copy(a.position);
      a.group.quaternion.copy(a.quaternion);
    }
  }
}
