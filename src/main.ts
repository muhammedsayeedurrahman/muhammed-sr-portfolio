import "./styles/main.css";
import "./styles/target-cursor.css";
import { initTargetCursor } from "./cursor/TargetCursor";
import { WebGLEngine } from "./webgl/WebGLEngine";
import { RibbonCanvas } from "./webgl/RibbonCanvas";
import { AmbientAudio } from "./audio/AmbientAudio";
import { MotionSystem } from "./interactions/MotionSystem";
import { projects } from "./data/content";
import {
  renderHomePage,
  renderAboutPage,
  renderProjectsPage,
  renderProjectDetailPage,
  renderResumePage,
} from "./pages/renderers";

const pageContainer = document.getElementById("page-container") as HTMLElement;
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const transitionOverlay = document.getElementById("transition-overlay") as HTMLElement;
const scrollBar = document.getElementById("scroll-indicator-bar") as HTMLElement;
const preloader = document.getElementById("preloader") as HTMLElement;
const preloaderPercent = document.getElementById("preloader-percent") as HTMLElement;
const menuBtn = document.getElementById("header-right-menu-btn") as HTMLButtonElement;
const menuBackdrop = document.getElementById("header-menu-backdrop") as HTMLElement;
const backBtn = document.getElementById("header-center-project-back-btn") as HTMLButtonElement;
const soundBtn = document.getElementById("header-right-sound-btn") as HTMLButtonElement;
const soundCanvas = document.getElementById("sound-wave-canvas") as HTMLCanvasElement;
const reelModal = document.getElementById("reel-modal") as HTMLElement;
const reelModalBackdrop = document.getElementById("reel-modal-backdrop") as HTMLElement;
const reelModalClose = document.getElementById("reel-modal-close") as HTMLButtonElement;
const reelModalVideo = document.getElementById("reel-modal-video") as HTMLVideoElement;

// Boot core subsystems
initTargetCursor();
const engine = new WebGLEngine(canvas);
const ribbon = new RibbonCanvas();
const motion = new MotionSystem();
const audio = new AmbientAudio(soundCanvas);

const HERO_STAGES = [
  { start: 0, label: "01 / SPACE TO CORRIDOR" },
  { start: 7.25, label: "02 / FUTURISTIC CORRIDOR" },
  { start: 14.5, label: "03 / CORRIDOR TO OBSERVATION" },
  { start: 21.75, label: "04 / PLANET OBSERVATION" },
  { start: 29.0, label: "05 / RETURN TO DEEP SPACE" },
];

function openReelModal(): void {
  const heroVideo = document.getElementById("hero-reel-video") as HTMLVideoElement | null;
  heroVideo?.pause();
  reelModal.classList.add("is-open");
  reelModal.setAttribute("aria-hidden", "false");
  reelModalVideo.currentTime = 0;
  reelModalVideo.muted = false;
  void reelModalVideo.play().catch(() => {});
}

function closeReelModal(): void {
  reelModal.classList.remove("is-open");
  reelModal.setAttribute("aria-hidden", "true");
  reelModalVideo.pause();
  const heroVideo = document.getElementById("hero-reel-video") as HTMLVideoElement | null;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (heroVideo && !reduceMotion) {
    void heroVideo.play().catch(() => {});
  }
}

reelModalClose.addEventListener("click", closeReelModal);
reelModalBackdrop.addEventListener("click", closeReelModal);

function bindHeroVideoControls(): void {
  const video = document.getElementById("hero-reel-video") as HTMLVideoElement | null;
  if (!video) return;

  const muteBtn = document.getElementById("hero-mute-toggle") as HTMLButtonElement | null;
  const playBtn = document.getElementById("hero-play-toggle") as HTMLButtonElement | null;
  const stageLabel = document.getElementById("hero-stage-label") as HTMLElement | null;
  const openReelBtn = document.getElementById("hero-open-reel-btn") as HTMLButtonElement | null;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const syncPlayUI = () => {
    if (!playBtn) return;
    const paused = video.paused;
    playBtn.textContent = paused ? "PLAY" : "PAUSE";
    playBtn.setAttribute("aria-label", paused ? "Play hero video" : "Pause hero video");
    playBtn.setAttribute("aria-pressed", String(paused));
  };

  const syncMuteUI = () => {
    if (!muteBtn) return;
    const muted = video.muted;
    muteBtn.textContent = muted ? "MUTED" : "SOUND ON";
    muteBtn.setAttribute("aria-label", muted ? "Unmute hero video" : "Mute hero video");
    muteBtn.setAttribute("aria-pressed", String(!muted));
  };

  if (reduceMotion) {
    video.pause();
    video.removeAttribute("autoplay");
  } else {
    void video.play().catch(() => {});
  }
  syncPlayUI();
  syncMuteUI();

  muteBtn?.addEventListener("click", () => {
    video.muted = !video.muted;
    syncMuteUI();
  });

  playBtn?.addEventListener("click", () => {
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    syncPlayUI();
  });

  video.addEventListener("play", syncPlayUI);
  video.addEventListener("pause", syncPlayUI);
  video.addEventListener("timeupdate", () => {
    if (!stageLabel) return;
    const t = video.currentTime;
    let current = HERO_STAGES[0].label;
    for (const s of HERO_STAGES) {
      if (t >= s.start) current = s.label;
    }
    if (stageLabel.textContent !== current) {
      stageLabel.textContent = current;
    }
  });

  openReelBtn?.addEventListener("click", openReelModal);
  document.querySelectorAll<HTMLElement>("[data-open-reel='true']").forEach((el) => {
    el.addEventListener("click", openReelModal);
  });
}

let reelRaf = 0;
let reelObserver: IntersectionObserver | null = null;

function stopReelCanvas(): void {
  cancelAnimationFrame(reelRaf);
  reelRaf = 0;
  reelObserver?.disconnect();
  reelObserver = null;
}

function startReelCanvas(): void {
  stopReelCanvas();
  const rc = document.getElementById("reel-canvas") as HTMLCanvasElement | null;
  if (!rc) return;
  const ctx = rc.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = 0;
  let isVisible = false;

  const renderOnce = () => {
    const rect = rc.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (rc.width !== Math.floor(rect.width) || rc.height !== Math.floor(rect.height)) {
      rc.width = Math.floor(rect.width);
      rc.height = Math.floor(rect.height);
    }
    const w = rc.width;
    const h = rc.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(26, 47, 251, 0.28)";
    ctx.lineWidth = 1;
    const step = 42;
    const offset = (t * 24) % step;
    for (let x = -step; x < w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + offset, 0);
      ctx.lineTo(x + offset, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.strokeStyle =
        k === 0
          ? "rgba(0, 240, 255, 0.55)"
          : k === 1
            ? "rgba(26, 47, 251, 0.65)"
            : "rgba(193, 255, 0, 0.35)";
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 8) {
        const y =
          h * 0.5 +
          Math.sin(x * 0.008 + t * (1.2 + k * 0.3) + k * 2) * (h * 0.16) +
          Math.cos(x * 0.015 - t) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  const loop = () => {
    if (!isVisible || document.hidden || reduceMotion) {
      reelRaf = 0;
      return;
    }
    reelRaf = requestAnimationFrame(loop);
    t += 0.014;
    renderOnce();
  };

  reelObserver = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible && !document.hidden) {
        if (reduceMotion) renderOnce();
        else if (!reelRaf) reelRaf = requestAnimationFrame(loop);
      } else {
        cancelAnimationFrame(reelRaf);
        reelRaf = 0;
      }
    },
    { rootMargin: "100px 0px" }
  );
  reelObserver.observe(rc);
  renderOnce();
}

function updateSeoMeta(pathname: string, title: string, description: string): void {
  document.title = title;
  const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (descEl) descEl.content = description;
  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.href = `https://muhammed-sr-portfolio.vercel.app${pathname === "/" ? "/" : pathname}`;
  }
}

function setMenuOpen(open: boolean): void {
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}

function updateActiveLinks(pathname: string): void {
  document.querySelectorAll<HTMLElement>(".header-menu-link[data-route]").forEach((el) => {
    const r = el.dataset.route || "/";
    const isActive = r === "/" ? pathname === "/" : pathname.startsWith(r);
    el.classList.toggle("is-active", isActive);
  });
}

function updateScrollState(): void {
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
  scrollBar.style.height = `${(progress * 100).toFixed(1)}%`;

  const path = window.location.pathname;

  if (path === "/" || path === "") {
    const goal3d = document.getElementById("home-goal-3d");
    if (goal3d) {
      const r = goal3d.getBoundingClientRect();
      const visible = r.top < window.innerHeight + 120 && r.bottom > -120;
      engine.setStage(visible ? "hero" : "none");
    } else {
      engine.setStage("none");
    }

    const reelEl = document.getElementById("home-reel");
    if (reelEl) {
      const rr = reelEl.getBoundingClientRect();
      const rp = Math.max(0, Math.min(1, (window.innerHeight - rr.top) / (window.innerHeight + rr.height)));
      ribbon.setScrollProgress(rp);
    }
  } else if (path.startsWith("/about")) {
    engine.setStage(scrollY < window.innerHeight * 1.1 ? "about" : "none");
  } else {
    engine.setStage("none");
  }

  // Toggle dark header theme when top bar sits over a dark section
  const darkSections = document.querySelectorAll<HTMLElement>("[data-dark-section='true']");
  let overDark = false;
  darkSections.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 64 && r.bottom >= 40) {
      overDark = true;
    }
  });
  document.body.classList.toggle("theme-dark", overDark);
}

function mountRoute(pathname: string): void {
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  document.body.classList.remove("is-project-detail", "project-theme");
  document.documentElement.style.removeProperty("--project-details-bg");
  document.documentElement.style.removeProperty("--project-details-accent");

  ribbon.destroy();
  motion.destroy();
  stopReelCanvas();

  if (clean === "/") {
    pageContainer.innerHTML = renderHomePage();
    engine.setStage("none");
    startReelCanvas();
    bindHeroVideoControls();
    updateSeoMeta(
      "/",
      "Muhammed Sayeedur Rahman — Applied AI & Systems Engineer",
      "Applied AI & Systems Engineer in Chennai building on-device vision, sensor fusion, multilingual voice AI, medical imaging, and RL systems."
    );

    const ribbonCanvas = document.getElementById("reel-ribbon-canvas") as HTMLCanvasElement | null;
    if (ribbonCanvas) ribbon.mount(ribbonCanvas);

    const goal3dBox = document.getElementById("home-goal-3d-viewport");
    goal3dBox?.addEventListener("click", () => engine.scatterHero());
  } else if (clean === "/about") {
    pageContainer.innerHTML = renderAboutPage();
    engine.setStage("about");
    updateSeoMeta(
      "/about",
      "About — Muhammed Sayeedur Rahman",
      "Background, capabilities, internships at Jaay Technology & Medfits, and 7 hackathon builds across ISRO, Kaggle MedGemma, Meta PyTorch OpenEnv, and iQOO."
    );
  } else if (clean === "/projects") {
    pageContainer.innerHTML = renderProjectsPage();
    engine.setStage("none");
    updateSeoMeta(
      "/projects",
      "Projects (18) — Muhammed Sayeedur Rahman",
      "18 applied AI, systems engineering, on-device vision, NLP, and web projects with leakage-controlled evaluation."
    );
  } else if (clean.startsWith("/projects/")) {
    const slug = clean.replace("/projects/", "");
    const proj = projects.find((p) => p.slug === slug) ?? projects[0];
    document.body.classList.add("is-project-detail", "project-theme");
    document.documentElement.style.setProperty("--project-details-bg", proj.bgColor);
    document.documentElement.style.setProperty("--project-details-accent", proj.textColor);
    pageContainer.innerHTML = renderProjectDetailPage(slug);
    engine.setStage("none");
    updateSeoMeta(
      `/projects/${proj.slug}`,
      `${proj.name} — Muhammed Sayeedur Rahman`,
      `${proj.name}: ${proj.problem.slice(0, 145)}`
    );
  } else if (clean === "/resume") {
    pageContainer.innerHTML = renderResumePage();
    engine.setStage("none");
    updateSeoMeta(
      "/resume",
      "Resume — Muhammed Sayeedur Rahman",
      "Official resume and curriculum vitae of Muhammed Sayeedur Rahman, Applied AI & Systems Engineer."
    );
  } else {
    pageContainer.innerHTML = renderHomePage();
    engine.setStage("none");
    startReelCanvas();
    bindHeroVideoControls();
    updateSeoMeta(
      "/",
      "Muhammed Sayeedur Rahman — Applied AI & Systems Engineer",
      "Applied AI & Systems Engineer in Chennai building on-device vision, sensor fusion, multilingual voice AI, medical imaging, and RL systems."
    );
  }

  motion.mount();

  // Wire back-to-top button
  document.getElementById("footer-bottom-up")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateActiveLinks(clean);
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  updateScrollState();
}

let isTransitioning = false;
function navigate(to: string): void {
  if (isTransitioning) return;
  setMenuOpen(false);
  if (to === window.location.pathname) return;

  isTransitioning = true;
  transitionOverlay.classList.remove("is-leaving");
  transitionOverlay.classList.add("is-entering");

  window.setTimeout(() => {
    window.history.pushState({}, "", to);
    mountRoute(to);
    transitionOverlay.classList.remove("is-entering");
    transitionOverlay.classList.add("is-leaving");
    window.setTimeout(() => {
      transitionOverlay.classList.remove("is-leaving");
      isTransitioning = false;
    }, 420);
  }, 360);
}

// Delegated SPA navigation & scroll-to links
document.addEventListener("click", (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const scrollTrigger = target.closest<HTMLElement>("[data-scroll-to]");
  if (scrollTrigger) {
    e.preventDefault();
    setMenuOpen(false);
    const id = scrollTrigger.dataset.scrollTo;
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
    return;
  }

  const routeTrigger = target.closest<HTMLElement>("[data-route]");
  if (routeTrigger) {
    const href = routeTrigger.dataset.route;
    if (href && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      navigate(href);
    }
  }
});

menuBtn.addEventListener("click", () => {
  setMenuOpen(!document.body.classList.contains("menu-open"));
});
menuBackdrop.addEventListener("click", () => setMenuOpen(false));
backBtn.addEventListener("click", () => navigate("/projects"));
soundBtn.addEventListener("click", () => audio.toggle());

window.addEventListener("popstate", () => mountRoute(window.location.pathname));
window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setMenuOpen(false);
    if (reelModal.classList.contains("is-open")) closeReelModal();
  }
});

// Mount initial route immediately + animate 000 -> 100 preloader
mountRoute(window.location.pathname);

let pct = 0;
const preloaderTick = () => {
  pct = Math.min(100, pct + 7);
  preloaderPercent.textContent = String(pct).padStart(3, "0");
  if (pct < 100) {
    requestAnimationFrame(preloaderTick);
  } else {
    window.setTimeout(() => preloader.classList.add("is-done"), 140);
  }
};
requestAnimationFrame(preloaderTick);
