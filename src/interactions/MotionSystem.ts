/**
 * MotionSystem — Tactile motion & editorial scroll-scrubbing:
 * 1. Scroll-scrubbed word-by-word text illumination ([data-scroll-lit])
 * 2. Magnetic cursor pull on pills & action buttons
 * 3. 3D depth-parallax tilt + radial sheen on .project-item cards
 * 4. Scroll-synced rotation on .crosshair-plus markers
 * 5. IntersectionObserver scroll-reveal masks ([data-reveal])
 */

interface ScrollLitBlock {
  el: HTMLElement;
  words: HTMLElement[];
}

export class MotionSystem {
  private cleanups: (() => void)[] = [];
  private observer: IntersectionObserver | null = null;
  private scrollLitBlocks: ScrollLitBlock[] = [];

  public mount(): void {
    this.destroy();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Scroll-reveal observer
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reduceMotion) {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    } else if (revealEls.length > 0) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              this.observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
      );
      revealEls.forEach((el) => this.observer?.observe(el));
    }

    // 2. Scroll-scrubbed editorial text illumination ([data-scroll-lit])
    const litEls = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-lit]"));
    litEls.forEach((el) => {
      if (reduceMotion) {
        el.classList.add("is-fully-lit");
        return;
      }
      const raw = (el.textContent || "").trim();
      if (!raw) return;
      const tokens = raw.split(/\s+/);
      el.innerHTML = tokens
        .map((w) => `<span class="lit-word">${w.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</span>`)
        .join(" ");
      const words = Array.from(el.querySelectorAll<HTMLElement>(".lit-word"));
      this.scrollLitBlocks.push({ el, words });
    });

    const updateScrollEffects = () => {
      // Crosshair rotation
      if (!reduceMotion) {
        const deg = (window.scrollY * 0.18) % 360;
        document.querySelectorAll<HTMLElement>(".crosshair-plus").forEach((c, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1;
          c.style.transform = `rotate(${(deg * dir).toFixed(1)}deg)`;
        });
      }

      // Word-by-word scroll illumination
      const vh = window.innerHeight;
      for (const block of this.scrollLitBlocks) {
        const rect = block.el.getBoundingClientRect();
        // Progress 0 when block enters bottom 92% of viewport, 1 when top reaches 32%
        const start = vh * 0.92;
        const end = vh * 0.28;
        const progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)));
        const litCount = Math.floor(progress * (block.words.length + 1));
        for (let i = 0; i < block.words.length; i++) {
          block.words[i].classList.toggle("is-lit", i < litCount);
        }
      }
    };

    updateScrollEffects();
    window.addEventListener("scroll", updateScrollEffects, { passive: true });
    this.cleanups.push(() => window.removeEventListener("scroll", updateScrollEffects));

    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    // 3. Magnetic hover on pills & action buttons
    const magneticEls = document.querySelectorAll<HTMLElement>(
      ".pill-cta, .hero-control-pill, #header-right-talk-btn, #header-right-menu-btn, #header-right-sound-btn, #footer-bottom-up"
    );
    magneticEls.forEach((el) => {
      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      };
      const onLeave = () => {
        el.style.transform = "";
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      this.cleanups.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      });
    });

    // 4. Restrained Spotlight & Subtle Depth-Tilt on Project Cards (preserves 16:9 framing)
    const cards = document.querySelectorAll<HTMLElement>(".project-item");
    cards.forEach((card) => {
      const main = card.querySelector<HTMLElement>(".project-item-main");
      if (!main) return;

      const onMove = (e: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - ny) * 1.5;
        const ry = (nx - 0.5) * 1.5;
        const imgX = (nx - 0.5) * -6;
        const imgY = (ny - 0.5) * -4;

        card.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`);
        main.style.setProperty("--img-x", `${imgX.toFixed(1)}px`);
        main.style.setProperty("--img-y", `${imgY.toFixed(1)}px`);
        main.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
        main.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
        card.classList.add("is-tilting");
        main.classList.add("is-tilting");
      };

      const onLeave = () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
        main.style.setProperty("--img-x", "0px");
        main.style.setProperty("--img-y", "0px");
        card.classList.remove("is-tilting");
        main.classList.remove("is-tilting");
      };

      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      this.cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      });
    });
  }

  public destroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.scrollLitBlocks = [];
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
  }
}
