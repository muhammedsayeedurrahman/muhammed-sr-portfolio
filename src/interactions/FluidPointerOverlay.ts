/**
 * FluidPointerOverlay — Full-viewport liquid chromatic pointer trail (2D Canvas, 0 extra WebGL contexts).
 * Delivers Lusion / Zenku's signature iridescent fluid smear EVERYWHERE on the page (over both
 * dark video/3D and light editorial sections), while sleeping automatically when idle (0% idle CPU).
 */

interface FluidNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  hue: number;
}

export class FluidPointerOverlay {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private nodes: FluidNode[] = [];
  private raf = 0;
  private lastX = 0;
  private lastY = 0;
  private hasLast = false;
  private hueClock = 215; // starts in electric blue/cyan band
  private reduceMotion: boolean;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (this.reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private onVisibilityChange = (): void => {
    if (document.hidden && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (!document.hidden && this.nodes.length > 0 && !this.raf) {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const x = e.clientX;
    const y = e.clientY;
    if (!this.hasLast) {
      this.lastX = x;
      this.lastY = y;
      this.hasLast = true;
      return;
    }

    const dx = x - this.lastX;
    const dy = y - this.lastY;
    const speed = Math.hypot(dx, dy);
    if (speed < 1.2) return;

    this.hueClock = (this.hueClock + speed * 0.25) % 360;
    const steps = Math.min(4, Math.max(1, Math.floor(speed / 14)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.nodes.push({
        x: this.lastX + dx * t,
        y: this.lastY + dy * t,
        vx: dx * 0.08 + (Math.random() - 0.5) * 0.6,
        vy: dy * 0.08 + (Math.random() - 0.5) * 0.6,
        age: 0,
        maxAge: 0.52 + Math.min(0.28, speed * 0.004),
        size: Math.min(64, 18 + speed * 0.65),
        hue: (this.hueClock + i * 8) % 360,
      });
    }

    if (this.nodes.length > 90) {
      this.nodes.splice(0, this.nodes.length - 90);
    }

    this.lastX = x;
    this.lastY = y;
    if (!this.raf && !document.hidden) {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  private tick = (): void => {
    if (!this.ctx || document.hidden) {
      this.raf = 0;
      return;
    }
    const ctx = this.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const dt = 1 / 60;
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      n.age += dt;
      if (n.age >= n.maxAge) {
        this.nodes.splice(i, 1);
        continue;
      }

      // Gentle curl drift + velocity damping
      const curl = Math.sin(n.x * 0.012 + n.age * 4) * 0.55;
      n.x += n.vx + Math.cos(curl) * 0.5;
      n.y += n.vy + Math.sin(curl) * 0.5;
      n.vx *= 0.94;
      n.vy *= 0.94;

      const life = 1 - n.age / n.maxAge;
      const radius = n.size * (0.45 + (1 - life) * 1.15);
      const alpha = life * life * 0.24;

      // Chromatic cyan / electric-blue / violet / lime fluid puff
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius);
      const h1 = 210 + Math.sin(n.hue * 0.04) * 45; // 165 (cyan) .. 255 (electric indigo)
      const h2 = (h1 + 55) % 360;
      grad.addColorStop(0, `hsla(${h1}, 100%, 60%, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `hsla(${h2}, 96%, 55%, ${(alpha * 0.48).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.nodes.length > 0) {
      this.raf = requestAnimationFrame(this.tick);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      this.raf = 0;
    }
  };

  public destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointerMove);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }
}
