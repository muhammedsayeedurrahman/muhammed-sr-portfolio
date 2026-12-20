/**
 * FluidPointerOverlay — Multi-strand quadratic-Bézier liquid chromatic ribbon + click shockwave.
 * Uses 2D Canvas (0 extra WebGL contexts), frame-rate independent dt physics (60/120/144Hz),
 * and sleeps cleanly (0% idle CPU) once the ribbon and ripples settle.
 */

interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  speed: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const STRANDS = [
  { offset: -3.5, color: "rgba(110, 185, 255, ", widthScale: 0.72, phase: 0 },
  { offset: 0, color: "rgba(56, 94, 245, ", widthScale: 0.92, phase: 2.1 },
  { offset: 3.5, color: "rgba(145, 162, 240, ", widthScale: 0.6, phase: 4.2 },
];

export class FluidPointerOverlay {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private trail: TrailPoint[] = [];
  private ripples: ClickRipple[] = [];
  private raf = 0;
  private lastTime = 0;

  private pointerX = 0;
  private pointerY = 0;
  private smoothX = 0;
  private smoothY = 0;
  private prevX = 0;
  private prevY = 0;
  private hasPointer = false;
  private clock = 0;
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
    window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private wake(): void {
    if (!this.raf && !document.hidden) {
      this.lastTime = 0;
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private onVisibilityChange = (): void => {
    if (document.hidden && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (!document.hidden && (this.trail.length > 0 || this.ripples.length > 0)) {
      this.wake();
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;

    if (!this.hasPointer) {
      this.smoothX = this.pointerX;
      this.smoothY = this.pointerY;
      this.prevX = this.pointerX;
      this.prevY = this.pointerY;
      this.hasPointer = true;
    }
    this.wake();
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    this.ripples.push({
      x: e.clientX,
      y: e.clientY,
      radius: 8,
      maxRadius: 68,
      alpha: 0.72,
    });
    this.wake();
  };

  private tick = (now: number): void => {
    if (!this.ctx || document.hidden) {
      this.raf = 0;
      return;
    }
    const dt = this.lastTime ? Math.min(0.05, (now - this.lastTime) / 1000) : 1 / 60;
    this.lastTime = now;
    this.clock += dt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Frame-rate-independent spring-follow head for silky curved interpolation
    if (this.hasPointer) {
      const follow = 1 - Math.exp(-dt * 28);
      this.smoothX += (this.pointerX - this.smoothX) * follow;
      this.smoothY += (this.pointerY - this.smoothY) * follow;

      const dx = this.smoothX - this.prevX;
      const dy = this.smoothY - this.prevY;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.8) {
        this.trail.push({
          x: this.smoothX,
          y: this.smoothY,
          vx: dx / Math.max(dt, 0.008),
          vy: dy / Math.max(dt, 0.008),
          life: 1.0,
          speed: Math.min(1800, dist / Math.max(dt, 0.008)),
        });
        if (this.trail.length > 34) {
          this.trail.shift();
        }
        this.prevX = this.smoothX;
        this.prevY = this.smoothY;
      }
    }

    // Decay & gently curl-advect existing ribbon vertices
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const pt = this.trail[i];
      pt.life -= dt * 1.9;
      if (pt.life <= 0) {
        this.trail.splice(i, 1);
        continue;
      }
      const swirl = Math.sin(pt.x * 0.015 + this.clock * 4.5) * 14 * dt;
      pt.x += pt.vx * dt * 0.035 + Math.cos(swirl) * 0.3;
      pt.y += pt.vy * dt * 0.035 + Math.sin(swirl) * 0.3;
      pt.vx *= Math.pow(0.08, dt);
      pt.vy *= Math.pow(0.08, dt);
    }

    // Draw 3 intertwined chromatic quadratic-Bézier liquid ribbons
    if (this.trail.length >= 3) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const strand of STRANDS) {
        for (let i = 1; i < this.trail.length - 1; i++) {
          const p0 = this.trail[i - 1];
          const p1 = this.trail[i];
          const p2 = this.trail[i + 1];

          const t = i / (this.trail.length - 1);
          const life = p1.life * t;
          if (life < 0.01) continue;

          // Compute perpendicular normal for chromatic separation
          const tx = p2.x - p0.x;
          const ty = p2.y - p0.y;
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;

          const speedFactor = Math.min(1.6, 0.45 + p1.speed / 900);
          const wave = Math.sin(this.clock * 7 + i * 0.45 + strand.phase) * 2.4;
          const sep = (strand.offset * speedFactor + wave) * (1 - t * 0.35);

          const mx0 = (p0.x + p1.x) * 0.5 + nx * sep;
          const my0 = (p0.y + p1.y) * 0.5 + ny * sep;
          const cx = p1.x + nx * sep;
          const cy = p1.y + ny * sep;
          const mx1 = (p1.x + p2.x) * 0.5 + nx * sep;
          const my1 = (p1.y + p2.y) * 0.5 + ny * sep;

          const width = Math.max(1.0, life * 7.2 * strand.widthScale * speedFactor);
          const alpha = Math.min(0.22, life * life * 0.24);

          // Soft outer chromatic glow
          ctx.strokeStyle = `${strand.color}${(alpha * 0.26).toFixed(3)})`;
          ctx.lineWidth = width * 2.1;
          ctx.beginPath();
          ctx.moveTo(mx0, my0);
          ctx.quadraticCurveTo(cx, cy, mx1, my1);
          ctx.stroke();

          // Crisp liquid ribbon core
          ctx.strokeStyle = `${strand.color}${alpha.toFixed(3)})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(mx0, my0);
          ctx.quadraticCurveTo(cx, cy, mx1, my1);
          ctx.stroke();
        }
      }
    }

    // Draw subtle tactile click ripple
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * (1 - Math.exp(-dt * 9.5));
      r.alpha -= dt * 2.2;
      if (r.alpha <= 0.01) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(96, 152, 255, ${(r.alpha * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    const pointerSettled =
      !this.hasPointer ||
      Math.hypot(this.pointerX - this.smoothX, this.pointerY - this.smoothY) < 0.4;

    if (this.trail.length > 0 || this.ripples.length > 0 || !pointerSettled) {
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
    window.removeEventListener("pointerdown", this.onPointerDown);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }
}
