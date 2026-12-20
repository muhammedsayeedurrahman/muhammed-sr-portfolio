import * as THREE from "three";

export type SiteThemeMode = "editorial" | "obsidian" | "blueprint";

const THEME_ACCENTS = [
  { main: "#2c46b8", collar: "#c8d0dc", rim: "#d4dce8" },
  { main: "#363c48", collar: "#d8ccb8", rim: "#e5dfd3" },
  { main: "#24377a", collar: "#9cb4d8", rim: "#b6c7e0" },
  { main: "#2f3e3b", collar: "#9ac2b0", rim: "#c4d6ce" },
];

interface SculptBody {
  group: THREE.Group;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  angularVel: THREE.Vector3;
  radius: number;
  mass: number;
  phase: number;
  orbitRadius: number;
  orbitSpeed: number;
  isAccent: boolean;
  bodyMat: THREE.MeshPhysicalMaterial;
  collarMat: THREE.MeshStandardMaterial;
}

/**
 * Photorealistic PBR HomeBalloonsScene:
 * - Procedural Studio HDR Environment Map via PMREMGenerator (softbox speculars & Fresnel sheen)
 * - Precision sculpted beveled cross-hubs with machined metallic collar rings
 * - Weightless harmonic orbital flow (never clumped or stuck) with silky viscous damping
 * - Adaptive portrait/mobile camera framing + full touch-drag & pointer-swipe physics
 * - Theme-synced studio atmosphere (editorial / obsidian / blueprint)
 */
export class HomeBalloonsScene {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  private bodies: SculptBody[] = [];
  private paletteIndex = 0;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private rimLight: THREE.PointLight;
  private fillLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;

  private mouseNdc = new THREE.Vector2(0, 0);
  private smoothMouse = new THREE.Vector2(0, 0);
  private mouseWorld = new THREE.Vector3(0, 0, 0);
  private prevMouseWorld = new THREE.Vector3(0, 0, 0);
  private pointerActive = false;
  private scrollVelocity = 0;
  private elapsed = 0;
  private aspect = 1.6;
  private isCompactViewport = false;

  private tmpV0 = new THREE.Vector3();
  private tmpV1 = new THREE.Vector3();
  private tmpNormal = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();

  constructor() {
    const bgHex = "#0a0a0c";
    this.scene.background = new THREE.Color(bgHex);
    this.fog = new THREE.FogExp2(bgHex, 0.022);
    this.scene.fog = this.fog;
    this.camera.position.set(0, 0, 16.5);

    // Three-point architectural gallery lighting (matte silver & soft tungsten-daylight balance)
    this.scene.add(new THREE.HemisphereLight("#e8eaef", "#0d0e12", 0.9));

    const keyLight = new THREE.DirectionalLight("#f7f6f2", 2.7);
    keyLight.position.set(9, 13, 11);
    this.scene.add(keyLight);

    this.fillLight = new THREE.DirectionalLight("#7b8fb8", 1.45);
    this.fillLight.position.set(-11, -6, 8);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.PointLight("#d4dce8", 28, 48, 1.5);
    this.rimLight.position.set(-5, 8, -7);
    this.scene.add(this.rimLight);

    const underBounce = new THREE.PointLight("#465985", 18, 40, 1.6);
    underBounce.position.set(6, -9, 5);
    this.scene.add(underBounce);

    // Precision high-segment sculpted geometry
    const armGeo = new THREE.CapsuleGeometry(0.27, 1.06, 16, 28);
    const armY = armGeo.clone();
    const armX = armGeo.clone().rotateZ(Math.PI / 2);
    const armZ = armGeo.clone().rotateX(Math.PI / 2);

    const hubGeo = new THREE.SphereGeometry(0.41, 28, 28);
    const ringGeo = new THREE.TorusGeometry(0.285, 0.032, 14, 36);
    const ringX = ringGeo.clone().rotateY(Math.PI / 2);
    const ringY = ringGeo.clone().rotateX(Math.PI / 2);
    const ringZ = ringGeo.clone();

    const configs = [
      // Liquid Cobalt Enamel (4 hero accents)
      ...Array.from({ length: 4 }, (_, i) => ({
        color: THEME_ACCENTS[0].main,
        collar: i % 2 === 0 ? "#c8d0dc" : "#d8ccb8",
        roughness: i % 2 === 0 ? 0.1 : 0.2,
        metalness: i % 2 === 0 ? 0.35 : 0.52,
        clearcoat: 1.0,
        isAccent: true,
        radius: 0.96 + (i % 2) * 0.14,
      })),
      // Anodized Obsidian Titanium (5 dark machined metal bodies)
      ...Array.from({ length: 5 }, (_, i) => ({
        color: i % 2 === 0 ? "#182236" : "#24314a",
        collar: i % 2 === 0 ? "#60a5fa" : "#94a3b8",
        roughness: i < 3 ? 0.2 : 0.34,
        metalness: 0.88,
        clearcoat: 0.92,
        isAccent: false,
        radius: 0.92 + (i % 3) * 0.1,
      })),
      // Brushed Aerospace Ceramic Pearl (4 crisp silver-white bodies)
      ...Array.from({ length: 4 }, (_, i) => ({
        color: i % 2 === 0 ? "#dce5f5" : "#eef3fc",
        collar: "#1a2ffb",
        roughness: i % 2 === 0 ? 0.18 : 0.28,
        metalness: 0.42,
        clearcoat: 0.95,
        isAccent: false,
        radius: 0.88 + (i % 2) * 0.14,
      })),
    ];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    configs.forEach((cfg, idx) => {
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(cfg.color),
        roughness: cfg.roughness,
        metalness: cfg.metalness,
        clearcoat: cfg.clearcoat,
        clearcoatRoughness: Math.max(0.05, cfg.roughness * 0.45),
        reflectivity: 1.0,
        envMapIntensity: 1.6,
      });

      const collarMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.collar),
        metalness: 0.75,
        roughness: 0.2,
        emissive: new THREE.Color(cfg.collar),
        emissiveIntensity: cfg.isAccent ? 0.32 : 0.12,
        envMapIntensity: 1.4,
      });

      const group = new THREE.Group();
      group.add(new THREE.Mesh(armX, bodyMat));
      group.add(new THREE.Mesh(armY, bodyMat));
      group.add(new THREE.Mesh(armZ, bodyMat));
      group.add(new THREE.Mesh(hubGeo, bodyMat));

      // Machined collar accents at the junctions for unmistakable real 3D silhouette depth
      const cX1 = new THREE.Mesh(ringX, collarMat);
      cX1.position.x = 0.42;
      const cX2 = new THREE.Mesh(ringX, collarMat);
      cX2.position.x = -0.42;
      const cY1 = new THREE.Mesh(ringY, collarMat);
      cY1.position.y = 0.42;
      const cZ1 = new THREE.Mesh(ringZ, collarMat);
      cZ1.position.z = 0.42;
      group.add(cX1, cX2, cY1, cZ1);

      group.scale.setScalar(cfg.radius);

      // Well-distributed initial orbital constellation (never clumped)
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / configs.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const r0 = 2.6 + rand() * 1.9;
      const pos = new THREE.Vector3(
        r0 * Math.sin(phi) * Math.cos(theta) * 1.25,
        r0 * Math.cos(phi) * 0.92,
        r0 * Math.sin(phi) * Math.sin(theta) * 0.85
      );

      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)
      );
      const angularVel = new THREE.Vector3(
        (rand() - 0.5) * 0.55,
        (rand() - 0.5) * 0.55,
        (rand() - 0.5) * 0.45
      );

      group.position.copy(pos);
      group.quaternion.copy(quat);
      this.scene.add(group);

      this.bodies.push({
        group,
        position: pos,
        velocity: new THREE.Vector3((rand() - 0.5) * 0.8, (rand() - 0.5) * 0.8, 0),
        quaternion: quat,
        angularVel,
        radius: cfg.radius * 1.12,
        mass: cfg.radius * cfg.radius * cfg.radius * 3.8,
        phase: rand() * Math.PI * 2,
        orbitRadius: 1.85 + rand() * 1.75,
        orbitSpeed: (0.28 + rand() * 0.24) * (idx % 2 === 0 ? 1 : -1),
        isAccent: cfg.isAccent,
        bodyMat,
        collarMat,
      });
    });
  }

  /**
   * Builds a lightweight procedural studio HDR softbox environment map via PMREMGenerator
   * so metallic and clearcoat PBR materials show authentic curved reflections.
   */
  public initEnvironment(renderer: THREE.WebGLRenderer): void {
    if (this.envRT) return;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#09090b");

    const makeLightPanel = (
      w: number,
      h: number,
      color: string,
      intensity: number,
      pos: [number, number, number],
      lookAt: [number, number, number] = [0, 0, 0]
    ) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide,
        })
      );
      mesh.position.set(...pos);
      mesh.lookAt(...lookAt);
      envScene.add(mesh);
    };

    // Overhead neutral studio softbox
    makeLightPanel(18, 9, "#f5f4f0", 3.1, [0, 12, 2]);
    // Left muted slate-blue architectural light strip
    makeLightPanel(14, 6, "#5d76b8", 2.6, [-13, 3, 5]);
    // Right brushed-silver specular edge strip
    makeLightPanel(10, 4, "#dce2ec", 2.2, [13, 5, -3]);
    // Soft neutral fill card from lower front
    makeLightPanel(16, 6, "#9aa3b2", 1.35, [2, -11, 9]);
    // Rear rim strip for clean silhouette separation
    makeLightPanel(16, 5, "#cfd6e0", 2.1, [0, 4, -14]);

    this.envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();
  }

  public setTheme(theme: SiteThemeMode): void {
    const bgHex =
      theme === "blueprint" ? "#0e1117" : theme === "obsidian" ? "#0a0a0c" : "#0b0c10";
    (this.scene.background as THREE.Color).set(bgHex);
    this.fog.color.set(bgHex);
    this.rimLight.color.set(theme === "blueprint" ? "#b6cbe8" : theme === "obsidian" ? "#e5dfd3" : "#d4dce8");
    this.fillLight.color.set(theme === "blueprint" ? "#6d88ba" : "#7b8fb8");
  }

  public setMouse(ndcX: number, ndcY: number, active = true): void {
    this.mouseNdc.set(ndcX, ndcY);
    this.pointerActive = active;
  }

  public setScrollVelocity(v: number): void {
    this.scrollVelocity = v;
  }

  public scatterAndCycleColor(): void {
    this.paletteIndex = (this.paletteIndex + 1) % THEME_ACCENTS.length;
    const preset = THEME_ACCENTS[this.paletteIndex];
    const mainCol = new THREE.Color(preset.main);
    const collarCol = new THREE.Color(preset.collar);
    this.rimLight.color.set(preset.rim);

    for (const body of this.bodies) {
      if (body.isAccent) {
        body.bodyMat.color.copy(mainCol);
        body.collarMat.color.copy(collarCol);
        body.collarMat.emissive.copy(collarCol);
      }
      const impulse = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        (Math.random() - 0.5) * 0.7
      )
        .normalize()
        .multiplyScalar(11.5);
      body.velocity.multiplyScalar(0.35).add(impulse);
      body.angularVel.set(
        (Math.random() - 0.5) * 2.4,
        (Math.random() - 0.5) * 2.4,
        (Math.random() - 0.5) * 2.0
      );
    }
  }

  public resize(width: number, height: number): void {
    this.aspect = width / Math.max(1, height);
    this.isCompactViewport = width <= 768;
    this.camera.aspect = this.aspect;
    // Slightly wider FOV on portrait/mobile so the sculptural cluster stays framed cleanly
    this.camera.fov = this.aspect < 1 ? 34 : 28;
    this.camera.updateProjectionMatrix();
  }

  public update(dt: number): void {
    const step = Math.min(dt, 0.033);
    this.elapsed += step;

    // Adaptive camera distance: cleanly fits all sculptures on both 16:9 desktop and 9:19 mobile
    const baseZ = this.aspect < 1 ? Math.min(27.0, 18.0 / Math.max(this.aspect, 0.58)) : 16.2;
    const spreadScale = this.aspect < 1 ? 0.62 : 1.0;

    // Gentle organic camera breathing + smooth pointer parallax
    this.smoothMouse.lerp(this.mouseNdc, 1 - Math.exp(-step * 4.5));
    const swayX = Math.sin(this.elapsed * 0.35) * 0.45;
    const swayY = Math.cos(this.elapsed * 0.28) * 0.3;
    this.camera.position.x = swayX + this.smoothMouse.x * (this.isCompactViewport ? 0.65 : 1.15);
    this.camera.position.y = swayY + this.smoothMouse.y * (this.isCompactViewport ? 0.45 : 0.75);
    this.camera.position.z = baseZ - Math.min(1.4, Math.abs(this.scrollVelocity) * 0.025);
    this.camera.lookAt(0, 0, 0);

    // Project pointer onto z=0 plane
    this.tmpV0.set(this.mouseNdc.x, this.mouseNdc.y, 0.5).unproject(this.camera);
    this.tmpV0.sub(this.camera.position).normalize();
    const t = -this.camera.position.z / (this.tmpV0.z || -1);
    this.prevMouseWorld.copy(this.mouseWorld);
    this.mouseWorld.copy(this.camera.position).addScaledVector(this.tmpV0, t);

    const mouseDelta = this.tmpV1
      .copy(this.mouseWorld)
      .sub(this.prevMouseWorld)
      .multiplyScalar(0.28 / Math.max(step, 0.008));
    if (mouseDelta.length() > 22) mouseDelta.setLength(22);

    const scrollKickY = Math.max(-8, Math.min(8, this.scrollVelocity * 0.1));

    for (let i = 0; i < this.bodies.length; i++) {
      const a = this.bodies[i];

      // Weightless harmonic orbital target so sculptures flow continuously instead of clumping
      const orbAngle = this.elapsed * a.orbitSpeed + a.phase;
      const targetX = Math.cos(orbAngle) * a.orbitRadius * spreadScale * 1.18;
      const targetY = Math.sin(orbAngle * 0.85 + a.phase * 0.5) * a.orbitRadius * spreadScale * 0.78;
      const targetZ = Math.sin(orbAngle * 0.6 + i) * 1.6;

      this.tmpV0.set(targetX - a.position.x, targetY - a.position.y, targetZ - a.position.z);
      a.velocity.addScaledVector(this.tmpV0, (10.5 / a.mass) * step * 2.6);
      a.velocity.y += scrollKickY * (i % 2 === 0 ? 0.28 : -0.22) * step;

      // Soft elastic collision separation (glides smoothly without jitter)
      for (let j = i + 1; j < this.bodies.length; j++) {
        const b = this.bodies[j];
        this.tmpNormal.copy(a.position).sub(b.position);
        const dist = this.tmpNormal.length();
        const minDist = (a.radius + b.radius) * (this.isCompactViewport ? 0.92 : 1.02);
        if (dist > 0.0001 && dist < minDist) {
          this.tmpNormal.divideScalar(dist);
          const overlap = (minDist - dist) * 0.38;
          a.position.addScaledVector(this.tmpNormal, overlap);
          b.position.addScaledVector(this.tmpNormal, -overlap);

          const va = a.velocity.dot(this.tmpNormal);
          const vb = b.velocity.dot(this.tmpNormal);
          if (va - vb < 0) {
            const restitution = 0.84;
            const totalMass = a.mass + b.mass;
            const impulse = (-(1 + restitution) * (va - vb)) / totalMass;
            a.velocity.addScaledVector(this.tmpNormal, impulse * b.mass * 0.65);
            b.velocity.addScaledVector(this.tmpNormal, -impulse * a.mass * 0.65);
          }
        }
      }

      // Smooth tactile pointer/touch repulsion & tangential wake
      if (this.pointerActive) {
        const toMouse = this.tmpNormal.copy(a.position).sub(this.mouseWorld);
        const mDist = toMouse.length();
        const repulseR = a.radius + (this.isCompactViewport ? 2.1 : 2.6);
        if (mDist > 0.001 && mDist < repulseR) {
          toMouse.divideScalar(mDist);
          const falloff = Math.pow((repulseR - mDist) / repulseR, 1.5);
          a.velocity.addScaledVector(toMouse, falloff * 24 * step);
          a.velocity.addScaledVector(mouseDelta, falloff * 0.16);
          a.angularVel.x += toMouse.y * falloff * 1.4 * step;
          a.angularVel.y -= toMouse.x * falloff * 1.4 * step;
        }
      }

      // Silky viscous damping + gentle persistent rotation so every piece catches studio reflections
      a.velocity.multiplyScalar(Math.pow(0.56, step));
      a.position.addScaledVector(a.velocity, step);

      a.angularVel.multiplyScalar(Math.pow(0.78, step));
      const baseSpin = 0.24 * (i % 2 === 0 ? 1 : -1);
      const wx = a.angularVel.x + baseSpin * 0.6;
      const wy = a.angularVel.y + baseSpin * 0.9;
      const wz = a.angularVel.z + baseSpin * 0.35;
      const wMag = Math.hypot(wx, wy, wz);
      if (wMag > 0.0001) {
        this.tmpV0.set(wx / wMag, wy / wMag, wz / wMag);
        this.tmpQuat.setFromAxisAngle(this.tmpV0, Math.min(wMag, 2.8) * step);
        a.quaternion.premultiply(this.tmpQuat);
        a.quaternion.normalize();
      }

      a.group.position.copy(a.position);
      a.group.quaternion.copy(a.quaternion);
    }

    this.scrollVelocity *= Math.pow(0.18, step);
  }

  public dispose(): void {
    this.envRT?.dispose();
    this.envRT = null;
  }
}
