import "./styles/main.css";
import "./styles/target-cursor.css";
import { initTargetCursor } from "./cursor/TargetCursor";
import { RibbonCanvas } from "./webgl/RibbonCanvas";
import { AmbientAudio } from "./audio/AmbientAudio";
import { MotionSystem } from "./interactions/MotionSystem";
import { SmoothScroll } from "./interactions/SmoothScroll";
import { mountMuleCatchExplorer } from "./interactions/MuleCatchExplorer";
import { profile, projects, PROJECT_CATEGORIES, type ProjectCategory } from "./data/content";
import {
  renderHomePage,
  renderAboutPage,
  renderProjectsPage,
  renderProjectCardsHtml,
  renderProjectDetailPage,
  renderResumePage,
  renderNotFoundPage,
  renderEvidenceEntryById,
} from "./pages/renderers";
import type { ActiveStage, WebGLEngine } from "./webgl/WebGLEngine";
import type { SiteThemeMode } from "./webgl/HomeBalloonsScene";

const pageContainer = document.getElementById("page-container") as HTMLElement;
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const transitionOverlay = document.getElementById("transition-overlay") as HTMLElement;
const scrollBar = document.getElementById("scroll-indicator-bar") as HTMLElement;
const appLoader = document.getElementById("app-loader") as HTMLElement;
const menuEl = document.getElementById("header-menu") as HTMLElement;
const menuPanel = document.getElementById("header-menu-panel") as HTMLElement;
const menuBtn = document.getElementById("header-right-menu-btn") as HTMLButtonElement;
const menuBackdrop = document.getElementById("header-menu-backdrop") as HTMLElement;
const backBtn = document.getElementById("header-center-project-back-btn") as HTMLButtonElement;
const soundBtn = document.getElementById("header-right-sound-btn") as HTMLButtonElement;
const verticalSoundBtn = document.getElementById("vertical-sound-btn") as HTMLButtonElement;
const soundCanvas = document.getElementById("sound-wave-canvas") as HTMLCanvasElement;
const reelModal = document.getElementById("reel-modal") as HTMLElement;
const reelModalContent = document.getElementById("reel-modal-content") as HTMLElement;
const reelModalBackdrop = document.getElementById("reel-modal-backdrop") as HTMLElement;
const reelModalClose = document.getElementById("reel-modal-close") as HTMLButtonElement;
const reelModalVideo = document.getElementById("reel-modal-video") as HTMLVideoElement;
const activeHud = document.getElementById("active-deployments-hud") as HTMLElement;
const copyToast = document.getElementById("copy-toast") as HTMLElement;
const themeHoldBtn = document.getElementById("theme-hold-btn") as HTMLButtonElement | null;
const headerThemeBtn = document.getElementById("header-right-theme-btn") as HTMLButtonElement | null;

// Polar-opposite Light / Dark theme manager (1-click header toggle + bottom-center long-press)
const THEME_ORDER: { mode: SiteThemeMode; label: string }[] = [
  { mode: "editorial", label: "LIGHT · IVORY EDITORIAL" },
  { mode: "obsidian", label: "DARK · OBSIDIAN NOIR" },
];
let currentTheme: SiteThemeMode = "editorial";

function syncThemeChrome(mode: SiteThemeMode): void {
  const isDark = mode === "obsidian";
  document.body.classList.toggle("site-theme-obsidian", isDark);
  document.body.classList.toggle("site-theme-light", !isDark);
  document.body.classList.remove("site-theme-blueprint");
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = isDark ? "#08090d" : "#f5f1e8";
  if (headerThemeBtn) {
    headerThemeBtn.setAttribute("aria-pressed", String(isDark));
    headerThemeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    headerThemeBtn.title = isDark ? "Switch to Light (Ivory Editorial)" : "Switch to Dark (Obsidian Noir)";
  }
  if (themeHoldBtn) {
    const lbl = themeHoldBtn.querySelector(".theme-hold-label");
    if (lbl) lbl.textContent = isDark ? "HOLD · LIGHT" : "HOLD · DARK";
  }
}

function applySiteTheme(mode: SiteThemeMode, announce = false): void {
  const normalized: SiteThemeMode = mode === "editorial" ? "editorial" : "obsidian";
  currentTheme = normalized;
  syncThemeChrome(normalized);
  try {
    window.localStorage.setItem("msr-portfolio-theme", normalized);
  } catch {
    // ignore storage errors in private browsing
  }
  engine?.setTheme(normalized);
  updateScrollState();
  window.requestAnimationFrame(() => audio.redraw());
  if (announce) {
    const info = THEME_ORDER.find((t) => t.mode === normalized);
    if (info) showToast(info.label);
  }
}

try {
  const saved = window.localStorage.getItem("msr-portfolio-theme") as SiteThemeMode | null;
  if (saved === "obsidian" || saved === "blueprint") {
    currentTheme = "obsidian";
  } else {
    currentTheme = "editorial";
  }
} catch {
  currentTheme = "editorial";
}
syncThemeChrome(currentTheme);

function cycleSiteTheme(): void {
  const next: SiteThemeMode = currentTheme === "editorial" ? "obsidian" : "editorial";
  applySiteTheme(next, true);
}

headerThemeBtn?.addEventListener("click", () => {
  cycleSiteTheme();
});

// Wire bottom-center long-press (550ms) theme switcher with smooth SVG radial progress
if (themeHoldBtn) {
  const HOLD_MS = 550;
  let holdRaf = 0;
  let holdStart = 0;
  let completedHold = false;

  const setProgress = (p: number) => {
    themeHoldBtn.style.setProperty("--hold-progress", Math.max(0, Math.min(1, p)).toFixed(3));
  };

  const cancelHold = (showHintIfShort: boolean) => {
    if (holdRaf) {
      cancelAnimationFrame(holdRaf);
      holdRaf = 0;
    }
    const elapsed = holdStart ? performance.now() - holdStart : 0;
    holdStart = 0;
    themeHoldBtn.classList.remove("is-holding");
    setProgress(0);
    if (showHintIfShort && !completedHold && elapsed >= 0 && elapsed < HOLD_MS) {
      showToast("HOLD 0.6s TO SWITCH THEME");
    }
    completedHold = false;
  };

  const startHold = () => {
    if (holdRaf) return;
    completedHold = false;
    holdStart = performance.now();
    themeHoldBtn.classList.add("is-holding");

    const step = (now: number) => {
      const p = (now - holdStart) / HOLD_MS;
      if (p >= 1) {
        completedHold = true;
        setProgress(1);
        cycleSiteTheme();
        themeHoldBtn.classList.add("is-switched");
        window.setTimeout(() => themeHoldBtn.classList.remove("is-switched"), 360);
        cancelHold(false);
        return;
      }
      setProgress(p);
      holdRaf = requestAnimationFrame(step);
    };
    holdRaf = requestAnimationFrame(step);
  };

  themeHoldBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    startHold();
  });
  themeHoldBtn.addEventListener("pointerup", () => cancelHold(true));
  themeHoldBtn.addEventListener("pointerleave", () => cancelHold(false));
  themeHoldBtn.addEventListener("pointercancel", () => cancelHold(false));
  themeHoldBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  themeHoldBtn.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  });
  themeHoldBtn.addEventListener("keyup", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      cancelHold(true);
    }
  });
}

// Boot core non-WebGL subsystems immediately (keeps initial JS bundle lean!)
initTargetCursor();
const smoothScroll = new SmoothScroll();
const ribbon = new RibbonCanvas();
const motion = new MotionSystem();
const audio = new AmbientAudio(soundCanvas);

smoothScroll.onVelocity((v) => {
  engine?.setScrollVelocity(v);
});

// Sync both header sound button and right-edge vertical SOUND ON/OFF rail
audio.onChange((playing) => {
  soundBtn.setAttribute("aria-pressed", String(playing));
  verticalSoundBtn.setAttribute("aria-pressed", String(playing));
  verticalSoundBtn.textContent = playing ? "SOUND ON" : "SOUND OFF";
  verticalSoundBtn.classList.toggle("is-active", playing);
});

// Lazy-loaded single WebGL2 engine (code-split vendor-three + webgl-scenes)
let engine: WebGLEngine | null = null;
let engineLoading: Promise<WebGLEngine> | null = null;
let desiredStage: ActiveStage = "none";

async function ensureWebGLEngine(): Promise<WebGLEngine> {
  if (engine) return engine;
  if (!engineLoading) {
    engineLoading = import("./webgl/WebGLEngine").then(({ WebGLEngine: EngineCtor }) => {
      engine = new EngineCtor(canvas);
      engine.setTheme(currentTheme);
      engine.setStage(desiredStage);
      return engine;
    });
  }
  return engineLoading;
}

function setWebGLStage(stage: ActiveStage): void {
  desiredStage = stage;
  if (stage === "none") {
    engine?.setStage("none");
    return;
  }
  if (engine) {
    engine.setStage(stage);
  } else {
    void ensureWebGLEngine();
  }
}

// Accessible focus-trap manager for modals and drawers
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

let lastFocusedBeforeOverlay: HTMLElement | null = null;
let activeTrapContainer: HTMLElement | null = null;

function activateFocusTrap(container: HTMLElement, initialFocus?: HTMLElement | null): void {
  lastFocusedBeforeOverlay =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  activeTrapContainer = container;
  pageContainer.setAttribute("inert", "");
  const target = initialFocus || container.querySelector<HTMLElement>(FOCUSABLE);
  window.setTimeout(() => target?.focus(), 20);
}

function releaseFocusTrap(): void {
  activeTrapContainer = null;
  pageContainer.removeAttribute("inert");
  lastFocusedBeforeOverlay?.focus();
  lastFocusedBeforeOverlay = null;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Tab" && activeTrapContainer) {
    const items = Array.from(activeTrapContainer.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Click-to-copy toast feedback
let toastTimer = 0;
function showToast(message: string): void {
  copyToast.textContent = message;
  copyToast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    copyToast.classList.remove("is-visible");
  }, 2400);
}

async function copyToClipboard(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast(text);
  }
}

// Verified exact 5-stage hero-reel.mp4 boundaries (37.00s total)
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
  activateFocusTrap(reelModalContent);
  reelModalVideo.currentTime = 0;
  reelModalVideo.muted = false;
  void reelModalVideo.play().catch(() => {});
}

function closeReelModal(): void {
  if (!reelModal.classList.contains("is-open")) return;
  reelModal.classList.remove("is-open");
  reelModal.setAttribute("aria-hidden", "true");
  reelModalVideo.pause();
  releaseFocusTrap();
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
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openReelModal();
      }
    });
  });
}

function bindAuditPressButton(): void {
  const btn = document.getElementById("audit-press-btn") as HTMLButtonElement | null;
  const panel = document.getElementById("audit-notes-panel") as HTMLElement | null;
  if (!btn || !panel) return;

  const setExpanded = (open: boolean) => {
    btn.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  };

  btn.addEventListener("click", () => {
    const isOpen = btn.getAttribute("aria-expanded") === "true";
    setExpanded(!isOpen);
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

    ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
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
          ? "rgba(154, 178, 228, 0.42)"
          : k === 1
            ? "rgba(232, 234, 240, 0.24)"
            : "rgba(125, 211, 168, 0.26)";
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

function setMetaTag(attr: "name" | "property", key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function updateSeoMeta(
  pathname: string,
  title: string,
  description: string,
  options: { image?: string; noindex?: boolean } = {}
): void {
  const canonicalUrl = `${profile.siteUrl}${pathname === "/" ? "/" : pathname}`;
  const ogImage = options.image ? `${profile.siteUrl}${options.image}` : `${profile.siteUrl}/images/hero-poster.webp`;

  document.title = title;
  setMetaTag("name", "description", description);
  setMetaTag("property", "og:title", title);
  setMetaTag("property", "og:description", description);
  setMetaTag("property", "og:url", canonicalUrl);
  setMetaTag("property", "og:image", ogImage);
  setMetaTag("name", "twitter:title", title);
  setMetaTag("name", "twitter:description", description);
  setMetaTag("name", "twitter:image", ogImage);
  setMetaTag("name", "robots", options.noindex ? "noindex, nofollow" : "index, follow");

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.href = canonicalUrl;
}

// Live hover preview readout in the left editorial column of the menu overlay
const menuPreviewNum = document.querySelector<HTMLElement>(".menu-preview-num");
const menuPreviewDesc = document.querySelector<HTMLElement>(".menu-preview-desc");
const menuNavLinks = Array.from(
  document.querySelectorAll<HTMLElement>("#header-menu-links .header-menu-link")
);

function setMenuPreviewFromLink(link: HTMLElement | null): void {
  if (!link) return;
  if (menuPreviewNum && link.dataset.menuNum) menuPreviewNum.textContent = link.dataset.menuNum;
  if (menuPreviewDesc && link.dataset.menuDesc) menuPreviewDesc.textContent = link.dataset.menuDesc;
}

menuNavLinks.forEach((link) => {
  const updatePreview = () => setMenuPreviewFromLink(link);
  link.addEventListener("pointerenter", updatePreview);
  link.addEventListener("focus", updatePreview);
});

function setMenuOpen(open: boolean): void {
  const wasOpen = document.body.classList.contains("menu-open");
  if (wasOpen === open) return;
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.dataset.cursorLabel = open ? "CLOSE" : "MENU";
  menuEl.setAttribute("aria-hidden", String(!open));
  const activeLink =
    menuNavLinks.find((link) => link.classList.contains("is-active")) || menuNavLinks[0] || null;
  if (open) {
    setMenuPreviewFromLink(activeLink);
  }
  updateScrollState();
  if (open) {
    activateFocusTrap(menuPanel, activeLink);
  } else {
    releaseFocusTrap();
  }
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
  const clean = path === "/" ? "/" : path.replace(/\/+$/, "");

  if (clean === "/") {
    if (scrollY < window.innerHeight * 0.5) {
      setActiveDirectNav(null);
    }
    const goal3d = document.getElementById("home-goal-3d");
    if (goal3d) {
      const r = goal3d.getBoundingClientRect();
      const nearOrVisible = r.top < window.innerHeight + 300 && r.bottom > -120;
      setWebGLStage(nearOrVisible ? "hero" : "none");
    } else {
      setWebGLStage("none");
    }

    const reelEl = document.getElementById("home-reel");
    if (reelEl) {
      const rr = reelEl.getBoundingClientRect();
      const rp = Math.max(0, Math.min(1, (window.innerHeight - rr.top) / (window.innerHeight + rr.height)));
      ribbon.setScrollProgress(rp);
    }
  } else if (clean === "/about") {
    setWebGLStage(scrollY < window.innerHeight * 1.1 ? "about" : "none");
  } else {
    setWebGLStage("none");
  }

  // Smart Active Deployments HUD visibility: show only in mid-page bands (never colliding with Hero controls or Footer)
  const footer = document.getElementById("footer-section");
  const endSec = document.getElementById("end-section");
  const pastHero = clean !== "/" || scrollY > window.innerHeight * 0.72;
  const nearFooter =
    (footer && footer.getBoundingClientRect().top < window.innerHeight - 40) ||
    (endSec && endSec.getBoundingClientRect().top < window.innerHeight - 40);
  const hideHud = !pastHero || Boolean(nearFooter) || document.body.classList.contains("menu-open");
  activeHud.classList.toggle("is-hidden", hideHud);

  // Toggle dark header theme when top bar sits over a dark section, and check vertical sound rail independently
  const darkSections = document.querySelectorAll<HTMLElement>("[data-dark-section='true']");
  let overDarkHeader = false;
  let overDarkBottom = false;
  const bottomProbeY = window.innerHeight - 60;
  darkSections.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 76 && r.bottom >= 24) {
      overDarkHeader = true;
    }
    if (r.top <= bottomProbeY && r.bottom >= bottomProbeY && r.right >= window.innerWidth - 18) {
      overDarkBottom = true;
    }
  });
  const scrollNav = document.getElementById("scroll-nav-section");
  if (scrollNav) {
    const sr = scrollNav.getBoundingClientRect();
    if (sr.top <= bottomProbeY && sr.bottom >= bottomProbeY) {
      overDarkBottom = true;
    }
  }
  const isFullDarkTheme = currentTheme === "obsidian" || currentTheme === "blueprint";
  const nextHeaderDark = isFullDarkTheme || overDarkHeader;
  const headerDarkChanged = document.body.classList.contains("theme-dark") !== nextHeaderDark;
  document.body.classList.toggle("theme-dark", nextHeaderDark);
  document.body.classList.toggle("is-scrolled", scrollY > 44);
  verticalSoundBtn.classList.toggle("is-on-dark", isFullDarkTheme || overDarkBottom);
  if (headerDarkChanged) {
    window.requestAnimationFrame(() => audio.redraw());
  }
}

let sectionNavObserver: IntersectionObserver | null = null;
const directNavLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(
    "#header-direct-nav .direct-nav-link, #mobile-corner-nav a.mobile-corner-link"
  )
);

function setActiveDirectNav(sectionId: string | null): void {
  directNavLinks.forEach((link) => {
    const isMatch = sectionId !== null && link.dataset.sectionLink === sectionId;
    link.classList.toggle("is-active", isMatch);
    if (isMatch) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function bindSectionNavSpy(): void {
  sectionNavObserver?.disconnect();
  sectionNavObserver = null;
  setActiveDirectNav(null);

  const ids = ["home-reel", "home-featured", "evidence-lab", "home-timeline", "end-section"];
  const targets = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));
  if (targets.length === 0) return;

  sectionNavObserver = new IntersectionObserver(
    (entries) => {
      if (window.scrollY < window.innerHeight * 0.5) {
        setActiveDirectNav(null);
        return;
      }
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) {
        setActiveDirectNav(visible[0].target.id);
      }
    },
    { rootMargin: "-20% 0px -48% 0px", threshold: [0.08, 0.3, 0.55] }
  );
  targets.forEach((el) => sectionNavObserver?.observe(el));
}

function bindEvidenceLab(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-evidence-id]"));
  const panel = document.getElementById("ev-lab-panel");
  if (tabs.length === 0 || !panel) return;

  const activate = (id: string) => {
    tabs.forEach((t) => {
      const active = t.dataset.evidenceId === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    panel.setAttribute("aria-labelledby", `ev-tab-${id}`);
    panel.innerHTML = renderEvidenceEntryById(id);
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.evidenceId;
      if (id) activate(id);
    });
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus();
        if (next.dataset.evidenceId) activate(next.dataset.evidenceId);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        if (prev.dataset.evidenceId) activate(prev.dataset.evidenceId);
      }
    });
  });
}

function bindProjectsDirectory(): void {
  const grid = document.getElementById("projects-grid");
  const statusEl = document.getElementById("projects-results-status");
  const emptyEl = document.getElementById("projects-empty-state");
  const emptyMsg = document.getElementById("projects-empty-msg");
  const resetBtn = document.getElementById("projects-reset-btn") as HTMLButtonElement | null;
  const searchInput = document.getElementById("projects-search-input") as HTMLInputElement | null;
  const clearBtn = document.getElementById("projects-search-clear") as HTMLButtonElement | null;
  const sortSelect = document.getElementById("projects-sort-select") as HTMLSelectElement | null;
  const catBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-project-cat]"));

  if (!grid || !statusEl || !emptyEl) return;

  let activeCat: "all" | ProjectCategory = "all";
  let query = "";
  let sortMode: "featured" | "latest" = "featured";

  const indexedProjects = projects.map((item, idx) => ({ item, idx }));

  const applyFilter = () => {
    const q = query.trim().toLowerCase();

    const filtered = indexedProjects
      .filter(({ item }) => {
        const catOk = activeCat === "all" || item.categories.includes(activeCat);
        if (!catOk) return false;
        if (!q) return true;
        const haystack = [
          item.name,
          item.slug,
          item.problem,
          item.stack,
          item.tagsLine,
          item.event || "",
          item.dateLabel,
          item.headline?.value || "",
          item.headline?.label || "",
          item.categories.join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (sortMode === "latest") {
          const cmp = b.item.date.localeCompare(a.item.date);
          return cmp !== 0 ? cmp : a.idx - b.idx;
        }
        return a.idx - b.idx;
      })
      .map((entry) => entry.item);

    catBtns.forEach((btn) => {
      const match = btn.dataset.projectCat === activeCat;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", String(match));
    });

    if (clearBtn) clearBtn.hidden = query.length === 0;

    const catLabel =
      PROJECT_CATEGORIES.find((c) => c.id === activeCat)?.label || "All Projects";

    if (filtered.length === 0) {
      grid.innerHTML = "";
      grid.hidden = true;
      emptyEl.hidden = false;
      statusEl.textContent = `Showing 0 of ${projects.length} projects`;
      if (emptyMsg) {
        emptyMsg.textContent = q
          ? `No projects match "${query.trim()}"${activeCat !== "all" ? ` in ${catLabel}` : ""}. Try a different term or reset filters.`
          : `No projects found in ${catLabel}.`;
      }
    } else {
      grid.hidden = false;
      emptyEl.hidden = true;
      grid.innerHTML = renderProjectCardsHtml(filtered, 2, true);
      const suffix =
        activeCat !== "all"
          ? ` in ${catLabel}`
          : q
            ? ` matching "${query.trim()}"`
            : "";
      statusEl.textContent = `Showing ${filtered.length} of ${projects.length} projects${suffix}`;
      motion.mount();
    }
  };

  catBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.projectCat as "all" | ProjectCategory | undefined;
      if (cat) {
        activeCat = cat;
        applyFilter();
      }
    });
  });

  searchInput?.addEventListener("input", () => {
    query = searchInput.value;
    applyFilter();
  });

  clearBtn?.addEventListener("click", () => {
    query = "";
    if (searchInput) {
      searchInput.value = "";
      searchInput.focus();
    }
    applyFilter();
  });

  sortSelect?.addEventListener("change", () => {
    sortMode = sortSelect.value === "latest" ? "latest" : "featured";
    applyFilter();
  });

  resetBtn?.addEventListener("click", () => {
    activeCat = "all";
    query = "";
    sortMode = "featured";
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "featured";
    applyFilter();
    catBtns[0]?.focus();
  });
}

function scrollToSectionId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function mountRoute(pathname: string, scrollTargetId?: string): void {
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  document.body.classList.remove("is-project-detail", "project-theme");
  document.documentElement.style.removeProperty("--project-details-bg");
  document.documentElement.style.removeProperty("--project-details-accent");

  ribbon.destroy();
  motion.destroy();
  stopReelCanvas();
  sectionNavObserver?.disconnect();
  sectionNavObserver = null;

  if (clean === "/") {
    pageContainer.innerHTML = renderHomePage();
    setWebGLStage("none");
    startReelCanvas();
    bindHeroVideoControls();
    bindAuditPressButton();
    bindEvidenceLab();
    bindSectionNavSpy();
    updateSeoMeta(
      "/",
      "Muhammed Sayeedur Rahman — Applied AI & Systems Engineer",
      "Applied AI & Systems Engineer in Chennai building on-device vision, sensor fusion, multilingual voice AI, medical imaging, and RL systems."
    );

    const ribbonCanvas = document.getElementById("reel-ribbon-canvas") as HTMLCanvasElement | null;
    if (ribbonCanvas) ribbon.mount(ribbonCanvas);

    const goal3dBox = document.getElementById("home-goal-3d-viewport");
    goal3dBox?.addEventListener("click", () => {
      void ensureWebGLEngine().then((eng) => eng.scatterHero());
    });
  } else if (clean === "/about") {
    pageContainer.innerHTML = renderAboutPage();
    setWebGLStage("about");
    setActiveDirectNav("home-reel");
    updateSeoMeta(
      "/about",
      "About — Muhammed Sayeedur Rahman",
      "Background, capabilities, internships at Jaay Technology & Medfits, certifications, and 7 hackathon builds across ISRO, Kaggle MedGemma, Meta PyTorch OpenEnv, and iQOO."
    );
  } else if (clean === "/projects") {
    pageContainer.innerHTML = renderProjectsPage();
    bindProjectsDirectory();
    setWebGLStage("none");
    setActiveDirectNav("home-featured");
    updateSeoMeta(
      "/projects",
      `Projects (${projects.length}) — Muhammed Sayeedur Rahman`,
      `${projects.length} selected applied AI, systems engineering, on-device vision, multimodal forensics, and voice AI projects with leakage-controlled evaluation.`
    );
  } else if (clean.startsWith("/projects/")) {
    const slug = clean.slice("/projects/".length);
    const proj = projects.find((p) => p.slug === slug);
    if (proj) {
      document.body.classList.add("is-project-detail", "project-theme");
      document.documentElement.style.setProperty("--project-details-bg", proj.bgColor);
      document.documentElement.style.setProperty("--project-details-accent", proj.textColor);
      pageContainer.innerHTML = renderProjectDetailPage(proj);
      if (proj.slug === "mulecatch") {
        mountMuleCatchExplorer();
      }
      setWebGLStage("none");
      setActiveDirectNav("home-featured");
      updateSeoMeta(
        `/projects/${proj.slug}`,
        `${proj.name} — Muhammed Sayeedur Rahman`,
        `${proj.name}: ${proj.problem.slice(0, 145)}`,
        { image: proj.image }
      );
    } else {
      pageContainer.innerHTML = renderNotFoundPage(clean);
      setWebGLStage("none");
      setActiveDirectNav(null);
      updateSeoMeta(
        clean,
        "404 Not Found — Muhammed Sayeedur Rahman",
        `Project "${slug}" was not found.`,
        { noindex: true }
      );
    }
  } else if (clean === "/resume") {
    pageContainer.innerHTML = renderResumePage();
    setWebGLStage("none");
    setActiveDirectNav(null);
    updateSeoMeta(
      "/resume",
      "Resume — Muhammed Sayeedur Rahman",
      "Official resume and curriculum vitae of Muhammed Sayeedur Rahman, Applied AI & Systems Engineer."
    );
  } else {
    pageContainer.innerHTML = renderNotFoundPage(clean);
    setWebGLStage("none");
    setActiveDirectNav(null);
    updateSeoMeta(
      clean,
      "404 Not Found — Muhammed Sayeedur Rahman",
      `The requested route ${clean} does not exist.`,
      { noindex: true }
    );
  }

  motion.mount();

  document.getElementById("footer-bottom-up")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateActiveLinks(clean);
  if (scrollTargetId) {
    window.requestAnimationFrame(() => {
      scrollToSectionId(scrollTargetId);
      smoothScroll.sync();
      updateScrollState();
    });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    smoothScroll.sync();
    updateScrollState();
  }
}

let isTransitioning = false;
function navigate(to: string, scrollTargetId?: string): void {
  if (isTransitioning) return;
  setMenuOpen(false);
  const cleanCurrent = window.location.pathname === "/" ? "/" : window.location.pathname.replace(/\/+$/, "");
  const cleanTo = to === "/" ? "/" : to.replace(/\/+$/, "");
  if (cleanTo === cleanCurrent) {
    if (scrollTargetId) scrollToSectionId(scrollTargetId);
    return;
  }

  isTransitioning = true;
  transitionOverlay.classList.remove("is-leaving");
  transitionOverlay.classList.add("is-entering");

  window.setTimeout(() => {
    window.history.pushState({}, "", scrollTargetId ? `${to}#${scrollTargetId}` : to);
    mountRoute(to, scrollTargetId);
    transitionOverlay.classList.remove("is-entering");
    transitionOverlay.classList.add("is-leaving");
    window.setTimeout(() => {
      transitionOverlay.classList.remove("is-leaving");
      isTransitioning = false;
    }, 420);
  }, 360);
}

// Delegated click handlers: copy-to-clipboard, section nav, scroll-to, SPA route navigation
document.addEventListener("click", (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const copyTrigger = target.closest<HTMLElement>("[data-copy-text]");
  if (copyTrigger) {
    e.preventDefault();
    const text = copyTrigger.dataset.copyText || "";
    const label = copyTrigger.dataset.copyLabel || "COPIED TO CLIPBOARD";
    void copyToClipboard(text, label);
    return;
  }

  const sectionTrigger = target.closest<HTMLElement>("[data-section-link]");
  if (sectionTrigger && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    setMenuOpen(false);
    const id = sectionTrigger.dataset.sectionLink;
    if (!id) return;
    if (document.getElementById(id)) {
      scrollToSectionId(id);
    } else {
      navigate("/", id);
    }
    return;
  }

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

// Keyboard activation on role="link" bottom scroll-nav bar
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (reelModal.classList.contains("is-open")) closeReelModal();
    else if (document.body.classList.contains("menu-open")) setMenuOpen(false);
  }
  if ((e.key === "Enter" || e.key === " ") && document.activeElement instanceof HTMLElement) {
    const el = document.activeElement;
    if (el.id === "scroll-nav-section" && el.dataset.route) {
      e.preventDefault();
      navigate(el.dataset.route);
    }
  }
});

menuBtn.addEventListener("click", () => {
  setMenuOpen(!document.body.classList.contains("menu-open"));
});
document.getElementById("mobile-corner-menu-trigger")?.addEventListener("click", () => {
  setMenuOpen(true);
});
menuBackdrop.addEventListener("click", () => setMenuOpen(false));
backBtn.addEventListener("click", () => navigate("/projects"));
soundBtn.addEventListener("click", () => audio.toggle());
verticalSoundBtn.addEventListener("click", () => audio.toggle());

window.addEventListener("popstate", () => {
  const hash = window.location.hash ? window.location.hash.slice(1) : undefined;
  mountRoute(window.location.pathname, hash);
});
window.addEventListener("scroll", updateScrollState, { passive: true });

// Mount initial route & dismiss real-readiness loader when fonts + hero poster decode (capped at 900ms)
const initialHash = window.location.hash ? window.location.hash.slice(1) : undefined;
mountRoute(window.location.pathname, initialHash);

const dismissLoader = () => appLoader.classList.add("is-done");
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  dismissLoader();
} else {
  const posterReady = new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = "/images/hero-poster.webp";
  });
  const timeoutCap = new Promise<void>((resolve) => window.setTimeout(resolve, 900));
  void Promise.race([Promise.all([document.fonts.ready, posterReady]), timeoutCap]).then(
    dismissLoader
  );
}
