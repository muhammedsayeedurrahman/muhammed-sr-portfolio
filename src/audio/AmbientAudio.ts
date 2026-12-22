/**
 * Procedural Web Audio ambient synth + demand-driven sine-wave visualizer.
 * Pauses RAF automatically when muted & settled or when the browser tab is hidden.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private isPlaying = false;
  private canvas: HTMLCanvasElement | null;
  private phase = 0;
  private amp = 0;
  private raf = 0;
  private listeners: ((playing: boolean) => void)[] = [];

  constructor(canvas: HTMLCanvasElement | null) {
    this.canvas = canvas;
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.drawOnce();
  }

  public onChange(cb: (playing: boolean) => void): void {
    this.listeners.push(cb);
    cb(this.isPlaying);
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public toggle(): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0.0001;
      this.gain.connect(this.ctx.destination);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;

      osc1.type = "sine";
      osc1.frequency.value = 65.41;
      osc2.type = "triangle";
      osc2.frequency.value = 98.0;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(this.gain);

      osc1.start();
      osc2.start();
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    this.isPlaying = !this.isPlaying;
    if (this.gain && this.ctx) {
      const now = this.ctx.currentTime;
      this.gain.gain.cancelScheduledValues(now);
      this.gain.gain.linearRampToValueAtTime(this.isPlaying ? 0.045 : 0.0001, now + 0.35);
    }

    this.listeners.forEach((cb) => cb(this.isPlaying));
    this.startLoop();
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isPlaying) {
      this.startLoop();
    }
  };

  public redraw(): void {
    this.drawOnce();
  }

  private startLoop(): void {
    if (this.raf || document.hidden) return;
    const tick = () => {
      this.drawOnce();
      if (!this.isPlaying && this.amp < 0.03) {
        this.amp = 0;
        this.drawOnce();
        this.raf = 0;
        return;
      }
      if (!document.hidden) {
        this.raf = requestAnimationFrame(tick);
      } else {
        this.raf = 0;
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private drawOnce(): void {
    if (!this.canvas) return;
    const ctx2d = this.canvas.getContext("2d");
    if (!ctx2d) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx2d.clearRect(0, 0, w, h);

    const targetAmp = this.isPlaying ? 5.5 : 0;
    this.amp += (targetAmp - this.amp) * 0.14;
    this.phase += 0.14;

    const isDarkHeader =
      document.body.classList.contains("theme-dark") ||
      document.body.classList.contains("site-theme-obsidian");
    ctx2d.strokeStyle = isDarkHeader ? "#08090d" : "#ffffff";
    ctx2d.lineWidth = 2;
    ctx2d.lineCap = "round";
    ctx2d.beginPath();

    const startX = 12;
    const endX = w - 12;
    for (let x = startX; x <= endX; x++) {
      const norm = (x - startX) / (endX - startX);
      const env = Math.sin(norm * Math.PI);
      const y = h / 2 + Math.sin(norm * Math.PI * 3 + this.phase) * this.amp * env;
      if (x === startX) ctx2d.moveTo(x, y);
      else ctx2d.lineTo(x, y);
    }
    ctx2d.stroke();
  }
}
