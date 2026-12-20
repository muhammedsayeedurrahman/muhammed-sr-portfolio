import * as THREE from "three";
import { HomeBalloonsScene, type SiteThemeMode } from "./HomeBalloonsScene";
import { AboutParticlesScene } from "./AboutParticlesScene";
import { ScreenPaintPass } from "./ScreenPaintPass";

export type ActiveStage = "hero" | "about" | "none";

export class WebGLEngine {
  private renderer: THREE.WebGLRenderer;
  private heroScene: HomeBalloonsScene;
  private aboutScene: AboutParticlesScene;
  private screenPaint: ScreenPaintPass;

  private activeStage: ActiveStage = "none";
  private raf = 0;
  private lastTime = 0;
  private reduceMotion: boolean;

  constructor(canvas: HTMLCanvasElement) {
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: false,
      powerPreference: "high-performance",
    });
    const maxDpr = isMobile ? 1.25 : 1.75;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);

    this.heroScene = new HomeBalloonsScene();
    this.heroScene.initEnvironment(this.renderer);
    this.aboutScene = new AboutParticlesScene();
    this.screenPaint = new ScreenPaintPass(w, h);
    this.screenPaint.clear(this.renderer);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerdown", this.onPointerMove, { passive: true });
    window.addEventListener("touchmove", this.onTouchMove, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  public setStage(stage: ActiveStage): void {
    if (this.activeStage === stage) return;
    this.activeStage = stage;

    if (stage === "none") {
      this.stopLoop();
      return;
    }

    if (this.reduceMotion) {
      this.stopLoop();
      this.renderFrame(1 / 60);
    } else if (!document.hidden) {
      this.startLoop();
    }
  }

  public scatterHero(): void {
    this.heroScene.scatterAndCycleColor();
    if (this.reduceMotion && this.activeStage === "hero") {
      this.renderFrame(1 / 60);
    }
  }

  public setScrollVelocity(v: number): void {
    this.heroScene.setScrollVelocity(v);
  }

  public setTheme(theme: SiteThemeMode): void {
    this.heroScene.setTheme(theme);
    if (this.reduceMotion && this.activeStage === "hero") {
      this.renderFrame(1 / 60);
    }
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.activeStage !== "none" && !this.reduceMotion) {
      this.startLoop();
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.activeStage === "none") return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ndcX = (e.clientX / w) * 2 - 1;
    const ndcY = -(e.clientY / h) * 2 + 1;
    this.heroScene.setMouse(ndcX, ndcY, true);
    this.aboutScene.setMouse(ndcX, ndcY);
    this.screenPaint.setPointer(e.clientX, e.clientY, w, h);
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (this.activeStage === "none" || e.touches.length === 0) return;
    const touch = e.touches[0];
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ndcX = (touch.clientX / w) * 2 - 1;
    const ndcY = -(touch.clientY / h) * 2 + 1;
    this.heroScene.setMouse(ndcX, ndcY, true);
    this.aboutScene.setMouse(ndcX, ndcY);
    this.screenPaint.setPointer(touch.clientX, touch.clientY, w, h);
  };

  private resize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w <= 768;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    this.renderer.setSize(w, h, false);
    this.heroScene.resize(w, h);
    this.aboutScene.resize(w, h);
    this.screenPaint.resize(w, h, this.renderer);
    if (this.activeStage !== "none") {
      this.renderFrame(1 / 60);
    }
  };

  private renderFrame(dt: number): void {
    if (this.activeStage === "none") return;

    const target = this.screenPaint.getSceneRenderTarget();
    this.renderer.setRenderTarget(target);

    if (this.activeStage === "hero") {
      this.heroScene.update(dt);
      this.renderer.render(this.heroScene.scene, this.heroScene.camera);
    } else if (this.activeStage === "about") {
      this.aboutScene.update(dt);
      this.renderer.render(this.aboutScene.scene, this.aboutScene.camera);
    }

    this.screenPaint.updateAndComposite(this.renderer, dt);
  }

  private startLoop(): void {
    if (this.raf || this.activeStage === "none" || document.hidden || this.reduceMotion) return;
    this.lastTime = 0;
    const tick = (now: number) => {
      if (this.activeStage === "none" || document.hidden) {
        this.raf = 0;
        return;
      }
      this.raf = requestAnimationFrame(tick);
      const dt = this.lastTime ? Math.min(0.05, (now - this.lastTime) / 1000) : 1 / 60;
      this.lastTime = now;
      this.renderFrame(dt);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.lastTime = 0;
  }

  public destroy(): void {
    this.stopLoop();
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerMove);
    window.removeEventListener("touchmove", this.onTouchMove);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.heroScene.dispose();
    this.screenPaint.dispose();
    this.renderer.dispose();
  }
}
