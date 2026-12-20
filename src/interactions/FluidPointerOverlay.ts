/**
 * FluidPointerOverlay — Full-viewport liquid chromatic pointer ribbon + soft dispersion wake
 * (2D Canvas, 0 extra WebGL contexts, 0% idle CPU when trail fades out).
 * Visibly glides over BOTH dark video/3D and light #f0f1fa editorial sections.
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
  private hueClock = 215;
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
    if (speed < 1.0) return;

    this.hueClock = (this.hueClock + speed * 0.35) % 360;
    const steps = Math.min(10, Math.max(1, Math.ceil(speed / 10)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.nodes.push({
        x: this.lastX + dx * t,
        y: this.lastY + dy * t,
        vx: dx * 0.06 + (Math.random() - 0.5) * 0.45,
        vy: dy * 0.06 + (Math.random() - 0.5) * 0.45,
        age: 0,
        maxAge: 0.72 + Math.min(0.28, speed * 0.004),
        size: Math.min(72, 22 + speed * 0.6),
        hue: (this.hueClock + i * 6) % 360,
      });
    }

    if (this.nodes.length > 110) {
      this.nodes.splice(0, this.nodes.length - 110);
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

      const curl = Math.sin(n.x * 0.011 + n.age * 3.8) * 0.6;
      n.x += n.vx + Math.cos(curl) * 0.45;
      n.y += n.vy + Math.sin(curl) * 0.45;
      n.vx *= 0.94;
      n.vy *= 0.94;

      const life = 1 - n.age / n.maxAge;
      const radius = n.size * (0.48 + (1 - life) * 1.15);
      const alpha = life * life * 0.38;

      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius);
      const h1 = 212 + Math.sin(n.hue * 0.04) * 48; // 164 (cyan) .. 260 (electric violet-blue)
      const h2 = (h1 + 52) % 360;
      grad.addColorStop(0, `hsla(${h1}, 100%, 56%, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.5, `hsla(${h2}, 96%, 54%, ${(alpha * 0.5).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp tapered luminous core spline connecting recent nodes
    if (this.nodes.length > 2) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < this.nodes.length; i++) {
        const a = this.nodes[i - 1];
        const b = this.nodes[i];
        const segDist = Math.hypot(b.x - a.x, b.y - a.y);
        if (segDist > 120) continue;
        const life = 1 - b.age / b.maxAge;
        ctx.strokeStyle = `rgba(26, 47, 251, ${(life * life * 0.34).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, life * 10);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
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
