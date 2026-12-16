import * as THREE from "three";
import { HomeBalloonsScene } from "./HomeBalloonsScene";
import { GoalTunnelScene } from "./GoalTunnelScene";
import { AboutParticlesScene } from "./AboutParticlesScene";
import { ScreenPaintPass } from "./ScreenPaintPass";

export type ActiveStage = "hero" | "tunnel" | "about" | "none";

export class WebGLEngine {
  private renderer: THREE.WebGLRenderer;
  private heroScene: HomeBalloonsScene;
  private tunnelScene: GoalTunnelScene;
  private aboutScene: AboutParticlesScene;
  private screenPaint: ScreenPaintPass;

  private activeStage: ActiveStage = "hero";
  private tunnelProgress = 0;
  private raf = 0;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);

    this.heroScene = new HomeBalloonsScene();
    this.tunnelScene = new GoalTunnelScene();
    this.aboutScene = new AboutParticlesScene();
    this.screenPaint = new ScreenPaintPass(w, h);
    this.screenPaint.clear(this.renderer);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    this.start();
  }

  public setStage(stage: ActiveStage): void {
    this.activeStage = stage;
  }

  public setTunnelProgress(progress: number): void {
    this.tunnelProgress = Math.max(0, Math.min(1, progress));
  }

  public scatterHero(): void {
    this.heroScene.scatterAndCycleColor();
  }

  private onPointerMove = (e: PointerEvent): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ndcX = (e.clientX / w) * 2 - 1;
    const ndcY = -(e.clientY / h) * 2 + 1;
    this.heroScene.setMouse(ndcX, ndcY);
    this.aboutScene.setMouse(ndcX, ndcY);
    this.screenPaint.setPointer(e.clientX, e.clientY, w, h);
  };

  private resize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.heroScene.resize(w, h);
    this.tunnelScene.resize(w, h);
    this.aboutScene.resize(w, h);
    this.screenPaint.resize(w, h, this.renderer);
  };

  private start(): void {
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const dt = this.lastTime ? Math.min(0.05, (now - this.lastTime) / 1000) : 1 / 60;
      this.lastTime = now;

      if (this.activeStage === "none") return;

      const target = this.screenPaint.getSceneRenderTarget();
      this.renderer.setRenderTarget(target);

      if (this.activeStage === "hero") {
        this.heroScene.update(dt);
        this.renderer.render(this.heroScene.scene, this.heroScene.camera);
      } else if (this.activeStage === "tunnel") {
        this.tunnelScene.update(dt, this.tunnelProgress);
        this.renderer.render(this.tunnelScene.scene, this.tunnelScene.camera);
      } else if (this.activeStage === "about") {
        this.aboutScene.update(dt);
        this.renderer.render(this.aboutScene.scene, this.aboutScene.camera);
      }

      this.screenPaint.updateAndComposite(this.renderer, dt);
    };

    this.raf = requestAnimationFrame(tick);
  }

  public destroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointerMove);
    this.renderer.dispose();
  }
}
