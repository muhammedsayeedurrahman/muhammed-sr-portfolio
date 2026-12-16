import * as THREE from "three";

/**
 * Scroll-driven 3D Electric-Blue Ribbon (#1a2ffb) flowing across the Reel section,
 * inspired by the reference site's line_reel.buf WebGL ribbon transition.
 */
export class RibbonCanvas {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 2, 0.1, 100);
  private mesh: THREE.Mesh | null = null;
  private raf = 0;
  private time = 0;
  private mouseX = 0;
  private mouseY = 0;
  private scrollBias = 0;

  public mount(canvas: HTMLCanvasElement): void {
    this.destroy();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.camera.position.set(0, 0, 9.5);

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.AmbientLight("#ffffff", 0.7));

    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(6, 8, 8);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight("#00f0ff", 1.8);
    rim.position.set(-7, -4, 4);
    this.scene.add(rim);

    // Sculpted sinuous 3D ribbon curve
    const points = [
      new THREE.Vector3(-9.5, 1.8, -1.5),
      new THREE.Vector3(-5.2, -1.5, 0.8),
      new THREE.Vector3(-1.4, 1.4, 1.2),
      new THREE.Vector3(2.4, -1.2, -0.4),
      new THREE.Vector3(6.2, 1.3, 0.9),
      new THREE.Vector3(9.8, -0.8, -1.2),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 120, 0.44, 24, false);

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1a2ffb"),
      emissive: new THREE.Color("#071bdf"),
      emissiveIntensity: 0.22,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.95,
      clearcoatRoughness: 0.18,
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.mesh);

    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    this.raf = requestAnimationFrame(this.tick);
  }

  public setScrollProgress(p: number): void {
    this.scrollBias = p;
  }

  private onPointerMove = (e: PointerEvent): void => {
    this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private tick = (): void => {
    this.raf = requestAnimationFrame(this.tick);
    if (!this.renderer || !this.mesh) return;

    const canvas = this.renderer.domElement;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    if (canvas.width !== w || canvas.height !== h) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
    }

    this.time += 0.016;
    this.mesh.rotation.x = Math.sin(this.time * 0.65) * 0.22 + this.scrollBias * 0.8 + this.mouseY * 0.18;
    this.mesh.rotation.y = Math.cos(this.time * 0.45) * 0.14 + this.mouseX * 0.22;
    this.mesh.position.y = Math.sin(this.time * 0.8) * 0.18;

    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("pointermove", this.onPointerMove);
    if (this.mesh) {
      this.mesh.geometry.dispose();
      (this.mesh.material as THREE.Material).dispose();
      this.mesh = null;
    }
    this.renderer?.dispose();
    this.renderer = null;
  }
}
