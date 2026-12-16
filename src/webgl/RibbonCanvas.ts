/**
 * Scroll-driven Electric-Blue 3D-shaded Ribbon (#1a2ffb) rendered on 2D Canvas.
 * Uses ZERO extra WebGL contexts (keeping the app strictly at 1 WebGL context),
 * pauses automatically when offscreen, when tab is hidden, or under prefers-reduced-motion.
 */
export class RibbonCanvas {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private observer: IntersectionObserver | null = null;
  private raf = 0;
  private time = 0;
  private mouseX = 0;
  private mouseY = 0;
  private scrollBias = 0;
  private isVisible = false;
  private reduceMotion = false;

  public mount(canvas: HTMLCanvasElement): void {
    this.destroy();
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.isVisible = Boolean(entry?.isIntersecting);
        if (this.isVisible && !document.hidden) {
          if (this.reduceMotion) {
            this.draw();
          } else {
            this.startLoop();
          }
        } else {
          this.stopLoop();
        }
      },
      { rootMargin: "100px 0px" }
    );
    this.observer.observe(canvas);

    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.draw();
  }

  public setScrollProgress(p: number): void {
    this.scrollBias = p;
    if (this.reduceMotion && this.isVisible) {
      this.draw();
    }
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.isVisible) return;
    this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isVisible && !this.reduceMotion) {
      this.startLoop();
    }
  };

  private startLoop(): void {
    if (this.raf || this.reduceMotion || document.hidden || !this.isVisible) return;
    const tick = () => {
      if (!this.isVisible || document.hidden) {
        this.raf = 0;
        return;
      }
      this.raf = requestAnimationFrame(tick);
      this.time += 0.018;
      this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private draw(): void {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(rect.width * dpr);
    const h = Math.floor(rect.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    const phase = this.time * 1.1 + this.scrollBias * 3.2 + this.mouseX * 0.6;
    const amp = h * 0.28;
    const cy = h * 0.5 + this.mouseY * (h * 0.06);

    // Draw layered 3D-shaded ribbon (shadow core + electric blue body + cyan specular highlight)
    const layers = [
      { width: h * 0.23, color: "rgba(7, 27, 223, 0.22)", offsetY: h * 0.06 },
      { width: h * 0.19, color: "#1a2ffb", offsetY: 0 },
      { width: h * 0.065, color: "rgba(0, 240, 255, 0.62)", offsetY: -h * 0.032 },
    ];

    for (const layer of layers) {
      ctx.beginPath();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = layer.width;
      ctx.strokeStyle = layer.color;

      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -w * 0.04 + u * (w * 1.08);
        const y =
          cy +
          layer.offsetY +
          Math.sin(u * Math.PI * 2.4 + phase) * amp +
          Math.cos(u * Math.PI * 1.3 - phase * 0.7) * (amp * 0.35);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  public destroy(): void {
    this.stopLoop();
    this.observer?.disconnect();
    this.observer = null;
    window.removeEventListener("pointermove", this.onPointerMove);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.canvas = null;
    this.ctx = null;
    this.isVisible = false;
  }
}
