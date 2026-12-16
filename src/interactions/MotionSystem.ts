/**
 * MotionSystem — Signature tactile interactions matching praneeth-zenku-portfolio.tech:
 * 1. Magnetic cursor pull on pills & icon buttons
 * 2. 3D depth-parallax tilt + radial sheen on .project-item cards
 * 3. Scroll-synced rotation on .crosshair-plus markers
 * 4. IntersectionObserver scroll-reveal masks for headings, cards, and rows
 */

export class MotionSystem {
  private cleanups: (() => void)[] = [];
  private observer: IntersectionObserver | null = null;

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
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => this.observer?.observe(el));
    }

    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    // 2. Magnetic hover on pills & action buttons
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

    // 3. 3D Depth-Parallax Tilt + Spotlight on Project Cards
    const cards = document.querySelectorAll<HTMLElement>(".project-item");
    cards.forEach((card) => {
      const main = card.querySelector<HTMLElement>(".project-item-main");
      if (!main) return;

      const onMove = (e: PointerEvent) => {
        const rect = main.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width; // 0..1
        const ny = (e.clientY - rect.top) / rect.height; // 0..1
        const rx = (0.5 - ny) * 8; // degrees
        const ry = (nx - 0.5) * 10; // degrees
        const px = (nx - 0.5) * -18; // px depth shift
        const py = (ny - 0.5) * -14;

        main.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`);
        main.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`);
        main.style.setProperty("--px", `${px.toFixed(1)}px`);
        main.style.setProperty("--py", `${py.toFixed(1)}px`);
        main.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
        main.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
        main.classList.add("is-tilting");
      };

      const onLeave = () => {
        main.style.setProperty("--tilt-x", "0deg");
        main.style.setProperty("--tilt-y", "0deg");
        main.style.setProperty("--px", "0px");
        main.style.setProperty("--py", "0px");
        main.classList.remove("is-tilting");
      };

      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      this.cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      });
    });

    // 4. Scroll-synced rotation on crosshair `+` icons
    const onScroll = () => {
      const deg = (window.scrollY * 0.18) % 360;
      document.querySelectorAll<HTMLElement>(".crosshair-plus").forEach((c, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        c.style.transform = `rotate(${(deg * dir).toFixed(1)}deg)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    this.cleanups.push(() => window.removeEventListener("scroll", onScroll));
  }

  public destroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
  }
}
