import * as THREE from "three";

const PORTAL_VERT = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

/**
 * Multi-act background shader for the 5-act GoalTunnels sequence:
 * Act 1 (0.00-0.22): Dark space + warm-amber/cyan chromatic portal halo
 * Act 2 (0.22-0.50): Deep void with subtle neon horizon glow behind wireframe grid tunnel
 * Act 3 (0.50-0.68): Blinding neon pink/cyan/white vortex flash (shattering glass core)
 * Act 4 (0.68-0.86): Electric-blue (#1a2ffb) + white organic liquid-marble tunnel backdrop
 * Act 5 (0.86-1.00): Deep cosmic blue-black space with soft rim glow for floating badges/orbs
 */
const PORTAL_FRAG = /* glsl */ `
  precision highp float;
  uniform float u_time;
  uniform float u_aspect;
  uniform float u_progress;
  varying vec2 v_uv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (v_uv - 0.5) * vec2(u_aspect, 1.0);
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Act 1: Chromatic aberration portal halo
    float act1 = 1.0 - smoothstep(0.18, 0.28, u_progress);
    float radius = mix(0.35, 0.48, clamp(u_progress / 0.25, 0.0, 1.0));
    float ringR = exp(-pow((r - (radius - 0.018)) / 0.064, 2.0));
    float ringG = exp(-pow((r - (radius + 0.002)) / 0.068, 2.0));
    float ringB = exp(-pow((r - (radius + 0.026)) / 0.075, 2.0));
    vec3 halo = vec3(ringR * 0.78, ringG * 0.65, ringB * 0.85)
              * smoothstep(radius - 0.14, radius + 0.02, r)
              * (1.0 - smoothstep(radius + 0.06, radius + 0.36, r));

    // Act 2: Dark grid-tunnel atmospheric glow
    float act2 = smoothstep(0.20, 0.30, u_progress) * (1.0 - smoothstep(0.48, 0.56, u_progress));
    vec3 gridBg = vec3(0.015, 0.025, 0.05) + vec3(0.0, 0.22, 0.32) * exp(-r * 3.5) * 0.55;

    // Act 3: Vortex / Shattering glass blinding core flash
    float act3 = smoothstep(0.48, 0.58, u_progress) * (1.0 - smoothstep(0.64, 0.72, u_progress));
    float spiral = sin(angle * 8.0 + r * 16.0 - u_time * 5.0) * 0.5 + 0.5;
    vec3 vortexCol = mix(vec3(0.95, 0.22, 0.65), vec3(0.08, 0.78, 1.0), spiral);
    float coreFlash = exp(-r * 3.2) * 1.85;
    vec3 act3Col = vortexCol * (0.45 * exp(-r * 1.4)) + vec3(0.85, 0.94, 1.0) * coreFlash;

    // Act 4: Electric-blue & white organic fluid tunnel
    float act4 = smoothstep(0.65, 0.73, u_progress) * (1.0 - smoothstep(0.84, 0.90, u_progress));
    float n1 = noise(vec2(angle * 2.5, r * 5.0 - u_time * 1.4 - u_progress * 18.0));
    float n2 = noise(vec2(angle * 4.0 + n1 * 2.0, r * 8.0 - u_time * 2.0));
    float whiteBands = smoothstep(0.56, 0.74, n2) * smoothstep(0.08, 0.45, r);
    vec3 blueTunnel = mix(vec3(0.06, 0.35, 0.98), vec3(0.94, 0.97, 1.0), whiteBands * 0.85);
    blueTunnel += vec3(0.25, 0.75, 1.0) * exp(-r * 3.0) * 0.6;

    // Act 5: Deep dark space for floating iridescent badges & bubbles
    float act5 = smoothstep(0.85, 0.92, u_progress);
    vec3 endSpace = vec3(0.02, 0.025, 0.045) + vec3(0.08, 0.14, 0.38) * exp(-r * 2.4) * 0.5;

    vec3 color = vec3(0.012, 0.015, 0.025);
    color += halo * act1;
    color = mix(color, gridBg, act2);
    color += act3Col * act3;
    color = mix(color, blueTunnel, act4);
    color = mix(color, endSpace, act5);

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface FloatingItem {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  speed: number;
  rotSpeed: THREE.Vector3;
}

interface ShardItem {
  mesh: THREE.Mesh;
  dir: THREE.Vector3;
  basePos: THREE.Vector3;
  rotSpeed: THREE.Vector3;
}

/**
 * Full 5-act scroll-choreographed 3D Astronaut Space Tunnel:
 *  Act 1 (0.00–0.22): Astronaut floats facing viewer inside chromatic halo while giant text zooms past
 *  Act 2 (0.22–0.50): Infinite 3D neon wireframe cubic grid corridor rushing past with cyan/green/orange light nodes
 *  Act 3 (0.50–0.68): Shattering glass shards & neon pink/cyan vortex explosion
 *  Act 4 (0.68–0.86): Electric-blue & white organic plasma tunnel rings with astronaut advancing forward
 *  Act 5 (0.86–1.00): Cosmic void with iridescent bubbles & colorful floating 3D badges around waving astronaut
 */
export class GoalTunnelScene {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(46, 1, 0.1, 140);

  private portalMat: THREE.ShaderMaterial;
  private astronaut = new THREE.Group();
  private leftArm = new THREE.Group();
  private rightArm = new THREE.Group();
  private leftLeg = new THREE.Group();
  private rightLeg = new THREE.Group();

  private stars: THREE.Points;
  private gridGroup = new THREE.Group();
  private gridSegments: THREE.Group[] = [];
  private gridGlowMats: THREE.MeshBasicMaterial[] = [];

  private glassGroup = new THREE.Group();
  private shards: ShardItem[] = [];

  private blueRingsGroup = new THREE.Group();
  private blueRings: THREE.Mesh[] = [];

  private stickersGroup = new THREE.Group();
  private floatingItems: FloatingItem[] = [];

  private time = 0;

  constructor() {
    this.scene.background = new THREE.Color("#030408");
    this.camera.position.set(0, 0, 7.2);

    // Full-screen multi-act background shader
    this.portalMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_VERT,
      fragmentShader: PORTAL_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        u_time: { value: 0 },
        u_aspect: { value: 1.6 },
        u_progress: { value: 0 },
      },
    });
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.portalMat);
    bgMesh.frustumCulled = false;
    bgMesh.renderOrder = -100;
    this.scene.add(bgMesh);

    // Lighting
    this.scene.add(new THREE.AmbientLight("#c8d6ff", 0.65));
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(4, 6, 8);
    this.scene.add(key);

    const rimCyan = new THREE.DirectionalLight("#00e5ff", 1.8);
    rimCyan.position.set(-6, 2, -3);
    this.scene.add(rimCyan);

    const rimWarm = new THREE.PointLight("#ff8c38", 10, 24);
    rimWarm.position.set(3, -3, 3);
    this.scene.add(rimWarm);

    this.buildAstronaut();
    this.scene.add(this.astronaut);

    this.stars = this.buildStarfield();
    this.scene.add(this.stars);

    this.buildGridTunnel();
    this.scene.add(this.gridGroup);

    this.buildGlassShards();
    this.scene.add(this.glassGroup);

    this.buildBlueRings();
    this.scene.add(this.blueRingsGroup);

    this.buildFloatingBadges();
    this.scene.add(this.stickersGroup);
  }

  private buildAstronaut(): void {
    const suitMat = new THREE.MeshStandardMaterial({
      color: "#eef1f8",
      roughness: 0.58,
      metalness: 0.12,
      emissive: new THREE.Color("#1a3875"),
      emissiveIntensity: 0.18,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: "#222632",
      roughness: 0.45,
      metalness: 0.45,
    });
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: "#090d16",
      roughness: 0.08,
      metalness: 0.92,
      clearcoat: 1.0,
    });

    // Torso + chest pack
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.56, 12, 24), suitMat);
    this.astronaut.add(torso);

    const chestPack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), suitMat);
    chestPack.position.set(0, 0.08, 0.4);
    this.astronaut.add(chestPack);

    // Life-support backpack
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.78, 0.34), suitMat);
    backpack.position.set(0, 0.08, -0.38);
    this.astronaut.add(backpack);

    // Helmet + reflective visor
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.37, 24, 24), suitMat);
    helmet.position.set(0, 0.82, 0.02);
    this.astronaut.add(helmet);

    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), visorMat);
    visor.position.set(0, 0.82, 0.14);
    visor.scale.set(0.95, 0.84, 0.76);
    this.astronaut.add(visor);

    // Waist ring
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), trimMat);
    belt.position.set(0, -0.34, 0);
    this.astronaut.add(belt);

    // Arms
    const armGeo = new THREE.CapsuleGeometry(0.15, 0.54, 8, 16);
    const gloveGeo = new THREE.SphereGeometry(0.14, 14, 14);

    const lArmMesh = new THREE.Mesh(armGeo, suitMat);
    lArmMesh.position.set(-0.24, -0.18, 0.06);
    lArmMesh.rotation.z = -0.82;
    const lGlove = new THREE.Mesh(gloveGeo, trimMat);
    lGlove.position.set(-0.5, -0.36, 0.12);
    this.leftArm.position.set(-0.42, 0.34, 0);
    this.leftArm.add(lArmMesh, lGlove);
    this.astronaut.add(this.leftArm);

    const rArmMesh = new THREE.Mesh(armGeo, suitMat);
    rArmMesh.position.set(0.24, -0.18, 0.06);
    rArmMesh.rotation.z = 0.82;
    const rGlove = new THREE.Mesh(gloveGeo, trimMat);
    rGlove.position.set(0.5, -0.36, 0.12);
    this.rightArm.position.set(0.42, 0.34, 0);
    this.rightArm.add(rArmMesh, rGlove);
    this.astronaut.add(this.rightArm);

    // Legs + Boots
    const legGeo = new THREE.CapsuleGeometry(0.17, 0.64, 8, 16);
    const bootGeo = new THREE.BoxGeometry(0.24, 0.2, 0.36);

    const lLegMesh = new THREE.Mesh(legGeo, suitMat);
    lLegMesh.position.set(0, -0.42, 0);
    const lBoot = new THREE.Mesh(bootGeo, trimMat);
    lBoot.position.set(0, -0.84, 0.06);
    this.leftLeg.position.set(-0.22, -0.42, 0);
    this.leftLeg.add(lLegMesh, lBoot);
    this.astronaut.add(this.leftLeg);

    const rLegMesh = new THREE.Mesh(legGeo, suitMat);
    rLegMesh.position.set(0, -0.42, 0);
    const rBoot = new THREE.Mesh(bootGeo, trimMat);
    rBoot.position.set(0, -0.84, 0.06);
    this.rightLeg.position.set(0.22, -0.42, 0);
    this.rightLeg.add(rLegMesh, rBoot);
    this.astronaut.add(this.rightLeg);
  }

  private buildStarfield(): THREE.Points {
    const count = 900;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 12;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.sin(theta) * radius;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 55;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: "#dce6ff",
        size: 0.06,
        transparent: true,
        opacity: 0.78,
      })
    );
  }

  /** Act 2: Infinite glowing 3D cubic wireframe grid corridor with colored light nodes */
  private buildGridTunnel(): void {
    const segCount = 14;
    const spacing = 4.2;
    const size = 4.6;
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(size, size, spacing));
    const lineMat = new THREE.LineBasicMaterial({
      color: "#8ab8ff",
      transparent: true,
      opacity: 0.45,
    });
    const nodeGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const nodeColors = ["#00f0ff", "#c1ff00", "#ff4c41", "#ff9f1c", "#ffffff"];

    for (let i = 0; i < segCount; i++) {
      const seg = new THREE.Group();
      const wire = new THREE.LineSegments(edgeGeo, lineMat);
      seg.add(wire);

      // Glowing corner pulse nodes
      const col = new THREE.Color(nodeColors[i % nodeColors.length]);
      const glowMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.9,
      });
      this.gridGlowMats.push(glowMat);

      const corners: [number, number][] = [
        [-size / 2, -size / 2],
        [size / 2, -size / 2],
        [size / 2, size / 2],
        [-size / 2, size / 2],
      ];
      corners.forEach(([cx, cy]) => {
        const node = new THREE.Mesh(nodeGeo, glowMat);
        node.position.set(cx, cy, 0);
        seg.add(node);
      });

      // Inner glowing rail bars
      const railGeo = new THREE.BoxGeometry(0.035, 0.035, spacing);
      corners.forEach(([cx, cy]) => {
        const rail = new THREE.Mesh(railGeo, glowMat);
        rail.position.set(cx * 0.98, cy * 0.98, 0);
        seg.add(rail);
      });

      seg.position.z = -i * spacing;
      this.gridGroup.add(seg);
      this.gridSegments.push(seg);
    }
    this.gridGroup.visible = false;
  }

  /** Act 3: Shattering crystalline glass shards exploding around neon vortex */
  private buildGlassShards(): void {
    const shardGeo = new THREE.OctahedronGeometry(0.55, 0);
    const neonColors = ["#ff2a85", "#00f0ff", "#ffffff", "#7e09f5"];

    for (let i = 0; i < 42; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(neonColors[i % neonColors.length]),
        emissive: new THREE.Color(neonColors[(i + 1) % neonColors.length]),
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0.35,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 42) * Math.PI * 2 + (i % 3) * 0.4;
      const rad = 0.6 + (i % 5) * 0.42;
      const basePos = new THREE.Vector3(
        Math.cos(angle) * rad,
        Math.sin(angle) * rad,
        (Math.random() - 0.5) * 6 - 1
      );
      mesh.position.copy(basePos);
      mesh.scale.set(0.4 + Math.random() * 0.8, 1.1 + Math.random() * 1.4, 0.18);
      this.glassGroup.add(mesh);

      this.shards.push({
        mesh,
        basePos,
        dir: new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0.7).normalize(),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3
        ),
      });
    }
    this.glassGroup.visible = false;
  }

  /** Act 4: Electric-blue & white glowing organic tunnel rings */
  private buildBlueRings(): void {
    const torusGeo = new THREE.TorusGeometry(2.6, 0.14, 16, 48);
    for (let i = 0; i < 12; i++) {
      const isWhite = i % 2 === 0;
      const mat = new THREE.MeshBasicMaterial({
        color: isWhite ? "#ffffff" : "#40a8ff",
        transparent: true,
        opacity: isWhite ? 0.82 : 0.55,
      });
      const ring = new THREE.Mesh(torusGeo, mat);
      ring.position.z = -i * 3.0;
      this.blueRingsGroup.add(ring);
      this.blueRings.push(ring);
    }
    this.blueRingsGroup.visible = false;
  }

  /** Act 5: Floating iridescent bubbles & vibrant 3D badges around waving astronaut */
  private buildFloatingBadges(): void {
    const badgePalette = [
      { color: "#ff4c41", shape: "heart" },
      { color: "#c1ff00", shape: "disc" },
      { color: "#00f0ff", shape: "ring" },
      { color: "#ffc000", shape: "octa" },
      { color: "#8832f7", shape: "disc" },
      { color: "#1a2ffb", shape: "ring" },
    ];

    // 18 colorful floating 3D badges + bubbles
    for (let i = 0; i < 18; i++) {
      const isBubble = i % 3 === 0;
      let mesh: THREE.Mesh;

      if (isBubble) {
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.18 + (i % 3) * 0.08, 18, 18),
          new THREE.MeshPhysicalMaterial({
            color: "#c8e6ff",
            roughness: 0.05,
            metalness: 0.15,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.55,
          })
        );
      } else {
        const spec = badgePalette[i % badgePalette.length];
        const geo =
          spec.shape === "ring"
            ? new THREE.TorusGeometry(0.32, 0.1, 14, 28)
            : spec.shape === "octa"
              ? new THREE.OctahedronGeometry(0.34, 0)
              : new THREE.CylinderGeometry(0.36, 0.36, 0.1, 24);
        const mat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.28,
          roughness: 0.25,
          metalness: 0.2,
        });
        mesh = new THREE.Mesh(geo, mat);
        if (spec.shape === "disc" || spec.shape === "heart") {
          mesh.rotation.x = Math.PI / 2;
        }
      }

      const side = i % 2 === 0 ? -1 : 1;
      const basePos = new THREE.Vector3(
        side * (1.5 + (i % 4) * 0.65),
        ((i % 5) - 2) * 0.85,
        1.5 - (i % 6) * 0.9
      );
      mesh.position.copy(basePos);
      this.stickersGroup.add(mesh);

      this.floatingItems.push({
        mesh,
        basePos,
        speed: 0.8 + (i % 4) * 0.35,
        rotSpeed: new THREE.Vector3(
          (i % 2 ? 1 : -1) * 0.6,
          0.9,
          (i % 3 ? -1 : 1) * 0.4
        ),
      });
    }
    this.stickersGroup.visible = false;
  }

  public resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.portalMat.uniforms.u_aspect.value = width / Math.max(1, height);
  }

  public update(dt: number, p: number): void {
    this.time += dt;
    this.portalMat.uniforms.u_time.value = this.time;
    this.portalMat.uniforms.u_progress.value = p;

    // 1. Starfield speed responds to tunnel velocity
    const starSpeed = 3.0 + (p > 0.2 && p < 0.86 ? 18.0 : 4.0);
    const posAttr = this.stars.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let z = posAttr.getZ(i) + dt * starSpeed;
      if (z > 10) z = -45;
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;

    // 2. Astronaut choreography across all 5 acts
    if (p < 0.24) {
      // Act 1: Facing viewer with arms wide, then turning away & flying into portal
      const t1 = p / 0.24;
      this.astronaut.position.set(
        Math.sin(this.time * 0.8) * 0.08,
        -0.15 + Math.sin(this.time * 1.3) * 0.1,
        THREE.MathUtils.lerp(2.6, -3.2, t1)
      );
      this.astronaut.rotation.set(
        THREE.MathUtils.lerp(0.0, 0.25, t1),
        THREE.MathUtils.lerp(0.0, Math.PI, Math.max(0, (t1 - 0.35) / 0.65)),
        Math.sin(this.time * 0.7) * 0.06
      );
      this.leftArm.rotation.z = 0.55 + Math.sin(this.time * 1.5) * 0.12;
      this.rightArm.rotation.z = -0.55 - Math.sin(this.time * 1.5) * 0.12;
    } else if (p < 0.52) {
      // Act 2: Flying deep down the neon cubic wireframe grid corridor
      const t2 = (p - 0.24) / 0.28;
      this.astronaut.position.set(
        Math.sin(t2 * Math.PI * 2) * 0.45,
        Math.cos(t2 * Math.PI * 2) * 0.25,
        THREE.MathUtils.lerp(-3.2, -5.0, t2)
      );
      this.astronaut.rotation.set(0.32, Math.PI + Math.sin(this.time) * 0.35, t2 * 1.2);
      this.leftArm.rotation.z = 0.2;
      this.rightArm.rotation.z = -0.2;
    } else if (p < 0.68) {
      // Act 3: Tumbling through shattering glass vortex
      const t3 = (p - 0.52) / 0.16;
      this.astronaut.position.set(0, Math.sin(t3 * Math.PI) * 0.2, THREE.MathUtils.lerp(-4.5, -1.5, t3));
      this.astronaut.rotation.set(0.2 + t3 * 0.8, Math.PI + t3 * Math.PI, Math.sin(t3 * Math.PI) * 0.4);
    } else if (p < 0.86) {
      // Act 4: Floating forward through electric-blue & white plasma tunnel facing camera
      const t4 = (p - 0.68) / 0.18;
      this.astronaut.position.set(
        Math.sin(this.time * 0.9) * 0.12,
        -0.1 + Math.sin(this.time * 1.4) * 0.12,
        THREE.MathUtils.lerp(-1.8, 2.2, t4)
      );
      this.astronaut.rotation.set(0.05, Math.sin(this.time * 0.7) * 0.2, 0);
      this.leftArm.rotation.z = 0.85 + Math.sin(this.time * 2.0) * 0.15;
      this.rightArm.rotation.z = -0.85 - Math.sin(this.time * 2.0) * 0.15;
    } else {
      // Act 5: Close-up hero astronaut floating amidst colorful badges & bubbles
      const t5 = (p - 0.86) / 0.14;
      this.astronaut.position.set(
        0,
        -0.2 + Math.sin(this.time * 1.2) * 0.1,
        THREE.MathUtils.lerp(2.2, 3.0, t5)
      );
      this.astronaut.rotation.set(0.04, Math.sin(this.time * 0.6) * 0.18, 0);
      // Friendly wave / float gesture
      this.leftArm.rotation.z = 0.35 + Math.sin(this.time * 1.8) * 0.2;
      this.rightArm.rotation.z = -0.95 + Math.sin(this.time * 3.2) * 0.25;
    }

    this.leftLeg.rotation.x = Math.sin(this.time * 1.4) * 0.24 + 0.12;
    this.rightLeg.rotation.x = Math.cos(this.time * 1.4) * 0.24 - 0.12;

    // 3. Toggle & animate Act 2: Wireframe Grid Tunnel
    const showGrid = p >= 0.2 && p <= 0.56;
    this.gridGroup.visible = showGrid;
    if (showGrid) {
      const spacing = 4.2;
      const totalDepth = this.gridSegments.length * spacing;
      const travel = ((p - 0.2) * 48 + this.time * 4.5) % spacing;
      this.gridSegments.forEach((seg, i) => {
        let z = -i * spacing + travel + 4.0;
        if (z > 6) z -= totalDepth;
        seg.position.z = z;
      });
      this.gridGroup.rotation.z = Math.sin(this.time * 0.45) * 0.08 + (p - 0.2) * 0.6;
    }

    // 4. Toggle & animate Act 3: Shattering Glass Shards
    const showGlass = p >= 0.47 && p <= 0.72;
    this.glassGroup.visible = showGlass;
    if (showGlass) {
      const blast = Math.max(0, (p - 0.47) / 0.25);
      this.shards.forEach((s) => {
        s.mesh.position.copy(s.basePos).addScaledVector(s.dir, blast * 5.2);
        s.mesh.rotation.x += s.rotSpeed.x * dt;
        s.mesh.rotation.y += s.rotSpeed.y * dt;
        s.mesh.rotation.z += s.rotSpeed.z * dt;
      });
      this.glassGroup.rotation.z = blast * 1.4;
    }

    // 5. Toggle & animate Act 4: Electric-blue & white organic rings
    const showRings = p >= 0.64 && p <= 0.89;
    this.blueRingsGroup.visible = showRings;
    if (showRings) {
      const spacing = 3.0;
      const total = this.blueRings.length * spacing;
      const travel = ((p - 0.64) * 38 + this.time * 5.0) % spacing;
      this.blueRings.forEach((ring, i) => {
        let z = -i * spacing + travel + 5.0;
        if (z > 7) z -= total;
        ring.position.z = z;
        const pulse = 1 + Math.sin(this.time * 2.2 + i * 0.7) * 0.14;
        ring.scale.set(pulse, 1 / pulse, 1);
      });
    }

    // 6. Toggle & animate Act 5: Floating badges & iridescent bubbles
    const showStickers = p >= 0.84;
    this.stickersGroup.visible = showStickers;
    if (showStickers) {
      const enter = Math.min(1, (p - 0.84) / 0.08);
      this.stickersGroup.scale.setScalar(0.5 + enter * 0.5);
      this.floatingItems.forEach((item) => {
        item.mesh.position.y =
          item.basePos.y + Math.sin(this.time * item.speed + item.basePos.x) * 0.26;
        item.mesh.rotation.x += item.rotSpeed.x * dt;
        item.mesh.rotation.y += item.rotSpeed.y * dt;
        item.mesh.rotation.z += item.rotSpeed.z * dt;
      });
    }
  }
}
