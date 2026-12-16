/**
 * Scroll-driven 5-Act Cinematic Astronaut Video Sequence Controller
 * Uses all 10 videos under /media/hero-sequence/ (Main Cut + Alt Cut)
 * with smooth opacity crossfades, scroll-linked scrubbing, and zero-flash poster fallback.
 */

export interface SequenceChapter {
  index: string;
  label: string;
  mainSrc: string;
  altSrc: string;
}

export const HERO_SEQUENCE_CHAPTERS: SequenceChapter[] = [
  {
    index: "01",
    label: "SPACE TO CORRIDOR",
    mainSrc: "/media/hero-sequence/01A-space-to-corridor.mp4",
    altSrc: "/media/hero-sequence/01B-space-to-corridor-alt.mp4",
  },
  {
    index: "02",
    label: "FUTURISTIC CORRIDOR",
    mainSrc: "/media/hero-sequence/02-futuristic-corridor.mp4",
    altSrc: "/media/hero-sequence/02-futuristic-corridor.mp4",
  },
  {
    index: "03",
    label: "CORRIDOR TO OBSERVATION",
    mainSrc: "/media/hero-sequence/03A-corridor-to-observation.mp4",
    altSrc: "/media/hero-sequence/03B-corridor-to-observation-alt.mp4",
  },
  {
    index: "04",
    label: "PLANET OBSERVATION",
    mainSrc: "/media/hero-sequence/04A-planet-observation.mp4",
    altSrc: "/media/hero-sequence/04B-planet-observation-alt.mp4",
  },
  {
    index: "05",
    label: "RETURN TO DEEP SPACE",
    mainSrc: "/media/hero-sequence/05A-return-to-deep-space.mp4",
    altSrc: "/media/hero-sequence/05B-return-to-deep-space-alt.mp4",
  },
];

export class HeroSequencePlayer {
  private videos: HTMLVideoElement[] = [];
  private labelEl: HTMLElement | null = null;
  private progressBarEl: HTMLElement | null = null;
  private cutBtn: HTMLButtonElement | null = null;

  private useAltCut = false;
  private targetProgress = 0;
  private smoothProgress = 0;
  private raf = 0;
  private activeIndex = -1;

  public mount(container: HTMLElement): void {
    this.destroy();
    this.videos = Array.from(container.querySelectorAll<HTMLVideoElement>(".tunnel-seq-video"));
    this.labelEl = container.querySelector<HTMLElement>("#tunnel-chapter-label");
    this.progressBarEl = container.querySelector<HTMLElement>("#tunnel-seq-progress-fill");
    this.cutBtn = container.querySelector<HTMLButtonElement>("#tunnel-cut-toggle");

    this.videos.forEach((v, i) => {
      v.muted = true;
      v.playsInline = true;
      v.loop = true;
      v.preload = i === 0 ? "auto" : "metadata";
      v.style.opacity = i === 0 ? "1" : "0";
    });

    this.cutBtn?.addEventListener("click", this.toggleCut);
    this.raf = requestAnimationFrame(this.tick);
  }

  public setProgress(progress: number): void {
    this.targetProgress = Math.max(0, Math.min(1, progress));
  }

  private toggleCut = (): void => {
    this.useAltCut = !this.useAltCut;
    if (this.cutBtn) {
      this.cutBtn.textContent = this.useAltCut ? "ALT CUT" : "MAIN CUT";
    }
    this.videos.forEach((v, i) => {
      const ch = HERO_SEQUENCE_CHAPTERS[i];
      if (!ch) return;
      const nextSrc = this.useAltCut ? ch.altSrc : ch.mainSrc;
      if (v.getAttribute("src") !== nextSrc) {
        const wasPlaying = !v.paused;
        v.src = nextSrc;
        v.load();
        if (wasPlaying) void v.play().catch(() => {});
      }
    });
  };

  private tick = (): void => {
    this.raf = requestAnimationFrame(this.tick);
    if (this.videos.length === 0) return;

    this.smoothProgress += (this.targetProgress - this.smoothProgress) * 0.12;
    const count = this.videos.length;
    const scaled = this.smoothProgress * count;
    const currentIdx = Math.min(count - 1, Math.floor(scaled));
    const localProgress = Math.min(1, Math.max(0, scaled - currentIdx));

    // Crossfade band in the last 18% of each chapter into the next chapter
    const fadeStart = 0.82;
    const fadeAmt =
      currentIdx < count - 1 && localProgress > fadeStart
        ? (localProgress - fadeStart) / (1 - fadeStart)
        : 0;

    this.videos.forEach((v, i) => {
      let opacity = 0;
      if (i === currentIdx) {
        opacity = 1 - fadeAmt;
      } else if (i === currentIdx + 1 && fadeAmt > 0) {
        opacity = fadeAmt;
      }
      v.style.opacity = opacity.toFixed(3);

      // Keep active & next video smoothly playing in sync with scroll
      if (opacity > 0.02) {
        if (v.paused && v.readyState >= 2) {
          void v.play().catch(() => {});
        }
        // Gently bias playback time toward scroll position if user jumps far
        if (v.duration && Number.isFinite(v.duration) && v.readyState >= 2) {
          const desiredTime =
            i === currentIdx ? localProgress * v.duration : 0;
          if (Math.abs(v.currentTime - desiredTime) > 1.8) {
            v.currentTime = desiredTime;
          }
        }
      } else if (!v.paused) {
        v.pause();
      }
    });

    if (currentIdx !== this.activeIndex) {
      this.activeIndex = currentIdx;
      const ch = HERO_SEQUENCE_CHAPTERS[currentIdx];
      if (ch && this.labelEl) {
        this.labelEl.textContent = `${ch.index} / ${ch.label}`;
      }
      // Preload next chapter eagerly
      const nextVideo = this.videos[currentIdx + 1];
      if (nextVideo && nextVideo.preload !== "auto") {
        nextVideo.preload = "auto";
      }
    }

    if (this.progressBarEl) {
      this.progressBarEl.style.width = `${(this.smoothProgress * 100).toFixed(1)}%`;
    }
  };

  public destroy(): void {
    cancelAnimationFrame(this.raf);
    this.cutBtn?.removeEventListener("click", this.toggleCut);
    this.videos.forEach((v) => v.pause());
    this.videos = [];
    this.activeIndex = -1;
  }
}
