/**
 * SmoothScroll — Silky inertial wheel momentum for desktop fine-pointer devices
 * (matches Lusion / Zenku's damped scroll flow without breaking native touch, keyboard,
 * scrollbar dragging, iframes, or prefers-reduced-motion).
 */

export class SmoothScroll {
  private targetY = 0;
  private currentY = 0;
  private velocity = 0;
  private raf = 0;
  private active = false;
  private enabled = false;
  private listeners: ((velocity: number) => void)[] = [];

  constructor() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduceMotion || !finePointer) return;

    this.enabled = true;
    this.targetY = window.scrollY;
    this.currentY = window.scrollY;

    window.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("scroll", this.onNativeScroll, { passive: true });
    window.addEventListener("keydown", this.onKeySync, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  public onVelocity(cb: (v: number) => void): void {
    this.listeners.push(cb);
  }

  public sync(): void {
    this.targetY = window.scrollY;
    this.currentY = window.scrollY;
    this.velocity = 0;
    this.active = false;
    this.emit(0);
  }

  private emit(v: number): void {
    const clampedSkew = Math.max(-2.6, Math.min(2.6, v * 0.045));
    const clampedShift = Math.max(-18, Math.min(18, v * 0.28));
    document.documentElement.style.setProperty("--scroll-skew", `${clampedSkew.toFixed(2)}deg`);
    document.documentElement.style.setProperty("--scroll-shift", `${clampedShift.toFixed(2)}px`);
    this.listeners.forEach((cb) => cb(v));
  }

  private onKeySync = (): void => {
    this.active = false;
  };

  private onVisibility = (): void => {
    if (document.hidden && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.active = false;
    }
  };

  private onNativeScroll = (): void => {
    if (!this.active) {
      this.targetY = window.scrollY;
      this.currentY = window.scrollY;
    }
  };

  private onWheel = (e: WheelEvent): void => {
    if (!this.enabled) return;
    // Allow pinch-zoom, horizontal scroll, modals, menu drawer, and iframes to behave natively
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (
      document.body.classList.contains("menu-open") ||
      document.getElementById("reel-modal")?.classList.contains("is-open")
    ) {
      return;
    }
    if (e.target instanceof Element && e.target.closest("iframe, .resume-pdf-frame")) return;

    e.preventDefault();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!this.active) {
      this.currentY = window.scrollY;
      this.targetY = window.scrollY;
      this.active = true;
    }

    const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
    this.targetY = Math.max(0, Math.min(maxScroll, this.targetY + delta * 1.05));

    if (!this.raf) {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  private tick = (): void => {
    const prev = this.currentY;
    this.currentY += (this.targetY - this.currentY) * 0.095;
    this.velocity = this.currentY - prev;

    if (Math.abs(this.targetY - this.currentY) < 0.35 && Math.abs(this.velocity) < 0.25) {
      this.currentY = this.targetY;
      window.scrollTo({ top: this.currentY, behavior: "instant" as ScrollBehavior });
      this.active = false;
      this.raf = 0;
      this.emit(0);
      return;
    }

    window.scrollTo({ top: this.currentY, behavior: "instant" as ScrollBehavior });
    this.emit(this.velocity);
    this.raf = requestAnimationFrame(this.tick);
  };

  public destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("scroll", this.onNativeScroll);
    window.removeEventListener("keydown", this.onKeySync);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }
}
