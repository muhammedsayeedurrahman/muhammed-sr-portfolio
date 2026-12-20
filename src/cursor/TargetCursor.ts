/**
 * TargetCursor — Critically-damped, cinema-smooth snapping reticle cursor
 * - Critically damped springs (zeta = 1.0) for zero wobble or overshoot
 * - Hugs compact controls (pills, nav links, buttons); glides as a calm 46px
 *   lens over large cards/viewports instead of violently expanding across the screen
 * - Smoothly adapts luminance across light editorial, obsidian dark, and blueprint themes
 */

interface SpringState {
  x: number;
  v: number;
}

const CORNER_ANGLES = [0, 90, 180, 270];
const QUARTER = Math.PI / 2;

function stepSpring(
  state: SpringState,
  goal: number,
  stiffness: number,
  damping: number,
  dt: number
): void {
  const steps = 2;
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    state.v += (stiffness * (goal - state.x) - damping * state.v) * h;
    state.x += state.v * h;
  }
}

export interface TargetCursorHandle {
  destroy(): void;
}

export function initTargetCursor(): TargetCursorHandle | null {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    return null;
  }

  const settings = {
    targetSelector:
      'a, button, [role="button"], [role="tab"], .project-item, .wipe-row, .cursor-target, .mc-svg-node',
    nativeCursorSelector:
      'input, textarea, select, [contenteditable="true"], iframe, p, li, code, pre, blockquote, dd, dt, h1, h2, h3, h4, h5, h6',
    lightIdleRgb: [96, 102, 118] as const,
    lightHoverRgb: [35, 63, 214] as const,
    darkIdleRgb: [176, 180, 192] as const,
    darkHoverRgb: [232, 234, 240] as const,
    spinDuration: 12.0,
    hoverDuration: 0.22,
    parallaxOn: true,
    hideDefaultCursor: false,
    size: 26,
    largeLensSize: 42,
    cornerSize: 8,
    thickness: 1.25,
    padding: 5,
    matchRadius: true,
    dotSize: 4,
    showLabel: true,
    clickEffect: true,
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    return null;
  }

  const cursorStyle = document.createElement("style");
  cursorStyle.id = "target-cursor-style";
  document.head.appendChild(cursorStyle);

  const root = document.createElement("div");
  root.className = "target-cursor";
  root.style.opacity = "0";
  root.setAttribute("aria-hidden", "true");

  const cornerElements = CORNER_ANGLES.map(() => {
    const span = document.createElement("span");
    span.className = "target-cursor__corner";
    root.appendChild(span);
    return span;
  });

  const dot = document.createElement("span");
  dot.className = "target-cursor__dot";
  root.appendChild(dot);

  const label = document.createElement("span");
  label.className = "target-cursor__label";
  root.appendChild(label);

  document.body.appendChild(root);

  const pointer = { x: 0, y: 0, inside: false, seen: false, pressed: false };
  let dotX = 0;
  let dotY = 0;
  const centerX: SpringState = { x: 0, v: 0 };
  const centerY: SpringState = { x: 0, v: 0 };
  const halfW: SpringState = { x: 0, v: 0 };
  const halfH: SpringState = { x: 0, v: 0 };
  const radius: SpringState = { x: 0, v: 0 };
  const turn: SpringState = { x: 0, v: 0 };
  const lock: SpringState = { x: 0, v: 0 };
  const press: SpringState = { x: 0, v: 0 };
  const presence: SpringState = { x: 0, v: 0 };

  let target: Element | null = null;
  let targetRadius = 0;
  let quarter = 0;
  let spinSpeed = 0;
  let raf = 0;
  let last = 0;
  let lastLabel = "";
  let lastColor = "";
  let colorBlend = 0;
  let darkBlend = 1;

  const isOverDarkSurface = (el: Element | null): boolean => {
    if (
      document.body.classList.contains("menu-open") ||
      document.body.classList.contains("site-theme-obsidian") ||
      document.body.classList.contains("site-theme-blueprint")
    ) {
      return true;
    }
    if (
      el?.closest(
        '[data-dark-section="true"], #reel-modal.is-open, .project-item-main, .audit-note-card, .audit-press-btn, #theme-hold-btn, #active-deployments-hud, #header-menu-github-card, #scroll-nav-section, #header-right-talk-btn, #footer-bottom-up'
      )
    ) {
      return true;
    }
    if (document.body.classList.contains("is-project-detail")) {
      const details = document.getElementById("project-details");
      if (details && details.getBoundingClientRect().bottom > pointer.y) return true;
    }
    return false;
  };

  const isOverNativeTextOrInput = (el: Element | null): boolean => {
    const sel = window.getSelection();
    if (sel && sel.type === "Range" && sel.toString().length > 0) return true;
    if (!el) return false;
    if (el.closest('input, textarea, select, [contenteditable="true"], iframe')) return true;
    if (el.closest(settings.targetSelector)) return false;
    return Boolean(el.closest(settings.nativeCursorSelector));
  };

  const hideCursor = () => {
    // Never globally override native text-selection or input cursors
    if (cursorStyle.textContent !== "") cursorStyle.textContent = "";
  };

  const findTarget = (x: number, y: number, element?: EventTarget | null): Element | null => {
    const node = element instanceof Element ? element : document.elementFromPoint(x, y);
    return node?.closest?.(settings.targetSelector) ?? null;
  };

  const lockOn = (next: Element | null) => {
    if (next === target) return;
    target = next;
    if (target) {
      quarter = Math.round(turn.x / QUARTER);
      targetRadius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
      spinSpeed = 0;
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
    last = now;

    if (target && !target.isConnected) lockOn(null);
    const rect = target ? target.getBoundingClientRect() : null;
    const isInteractive = !!rect && pointer.inside;
    const isCompactBox = isInteractive && rect !== null && rect.width <= 270 && rect.height <= 96;

    const underNode = document.elementFromPoint(pointer.x, pointer.y);
    const preserveNative = isOverNativeTextOrInput(underNode);
    const showReticle = pointer.inside && !preserveNative && isInteractive;

    // Critically damped springs (zeta = 1.0) — completely smooth with zero jitter or overshoot
    const snapW = 18.0;
    const snapK = snapW * snapW;
    const snapC = 2.0 * snapW;

    stepSpring(presence, showReticle ? 1 : 0, 260, 32, dt);
    stepSpring(lock, isInteractive && !preserveNative ? 1 : 0, snapK, snapC, dt);
    stepSpring(press, pointer.pressed && settings.clickEffect ? 1 : 0, 720, 54, dt);

    let goalX = pointer.x;
    let goalY = pointer.y;
    let goalW = settings.size / 2;
    let goalH = settings.size / 2;
    let goalR = 3;

    if (isCompactBox && rect) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const lean = settings.parallaxOn ? 0.06 : 0;
      goalX = cx + (pointer.x - cx) * lean;
      goalY = cy + (pointer.y - cy) * lean;
      const odd = Math.abs(quarter) % 2 === 1;
      const w = rect.width / 2 + settings.padding;
      const h = rect.height / 2 + settings.padding;
      goalW = odd ? h : w;
      goalH = odd ? w : h;
      goalR = settings.matchRadius
        ? Math.min(targetRadius + Math.max(0, settings.padding), settings.cornerSize)
        : 2;
    } else if (isInteractive) {
      // Calm floating lens over large cards / sections (no jarring screen-wide explosion)
      goalX = pointer.x;
      goalY = pointer.y;
      goalW = settings.largeLensSize / 2;
      goalH = settings.largeLensSize / 2;
      goalR = settings.cornerSize;
    }

    if (!pointer.inside && presence.x < 0.01) pointer.seen = false;
    if (!pointer.seen) {
      centerX.x = goalX;
      centerY.x = goalY;
      dotX = pointer.x;
      dotY = pointer.y;
      halfW.x = goalW;
      halfH.x = goalH;
      pointer.seen = pointer.inside;
    }

    // Critically damped position follow (smooth & immediate)
    const followW = isCompactBox ? 18.0 : 24.0;
    const followK = followW * followW;
    const followC = 2.0 * followW;
    stepSpring(centerX, goalX, followK, followC, dt);
    stepSpring(centerY, goalY, followK, followC, dt);
    stepSpring(halfW, goalW, snapK, snapC, dt);
    stepSpring(halfH, goalH, snapK, snapC, dt);
    stepSpring(radius, goalR, snapK, snapC, dt);

    // Smooth silky dot glide
    const dotEase = 1 - Math.exp(-dt * 30);
    dotX += (pointer.x - dotX) * dotEase;
    dotY += (pointer.y - dotY) * dotEase;

    if (isInteractive) {
      stepSpring(turn, quarter * QUARTER, snapK, snapC, dt);
    } else {
      const speed =
        settings.spinDuration > 0 && !reduceMotion
          ? (Math.PI * 2) / settings.spinDuration
          : 0;
      spinSpeed += (speed - spinSpeed) * (1 - Math.exp(-dt * 2.5));
      turn.v = spinSpeed;
      turn.x += spinSpeed * dt;
    }

    const squeeze = 1 - press.x * 0.12;
    const cos = Math.cos(turn.x);
    const sin = Math.sin(turn.x);
    const w = Math.max(0, halfW.x) * squeeze;
    const h = Math.max(0, halfH.x) * squeeze;
    const local: [number, number][] = [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ];
    const r = Math.max(0, Math.min(radius.x, settings.cornerSize));
    const degrees = (turn.x * 180) / Math.PI;

    let left = Infinity;
    let top = Infinity;
    cornerElements.forEach((corner, i) => {
      const [lx, ly] = local[i];
      const x = centerX.x + lx * cos - ly * sin;
      const y = centerY.x + lx * sin + ly * cos;
      left = Math.min(left, x);
      top = Math.min(top, y);
      corner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(
        CORNER_ANGLES[i] + degrees
      ).toFixed(2)}deg)`;
      corner.style.width = `${settings.cornerSize}px`;
      corner.style.height = `${settings.cornerSize}px`;
      corner.style.borderWidth = `${settings.thickness}px 0 0 ${settings.thickness}px`;
      corner.style.borderTopLeftRadius = `${r.toFixed(2)}px`;
    });

    const dotScale = 1 - press.x * 0.3;
    dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
    dot.style.width = `${settings.dotSize}px`;
    dot.style.height = `${settings.dotSize}px`;

    const text =
      settings.showLabel && target ? target.getAttribute("data-cursor-label") || "" : "";
    if (text && text !== lastLabel) label.textContent = text;
    if (text) lastLabel = text;
    const shown = text ? Math.max(0, Math.min(1, lock.x)) : 0;
    label.style.transform = `translate3d(${left.toFixed(2)}px, ${(top - 8).toFixed(2)}px, 0) translateY(-100%) translateY(${(
      (1 - shown) *
      4
    ).toFixed(2)}px)`;
    label.style.opacity = shown.toFixed(3);

    // Smooth surface-aware tint interpolation
    const targetDark = isOverDarkSurface(underNode) ? 1 : 0;
    const colorEase = 1 - Math.exp(-dt * 7.5);
    colorBlend += ((isInteractive ? 1 : 0) - colorBlend) * colorEase;
    darkBlend += (targetDark - darkBlend) * colorEase;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const lr = lerp(settings.lightIdleRgb[0], settings.lightHoverRgb[0], colorBlend);
    const lg = lerp(settings.lightIdleRgb[1], settings.lightHoverRgb[1], colorBlend);
    const lb = lerp(settings.lightIdleRgb[2], settings.lightHoverRgb[2], colorBlend);

    const dr = lerp(settings.darkIdleRgb[0], settings.darkHoverRgb[0], colorBlend);
    const dg = lerp(settings.darkIdleRgb[1], settings.darkHoverRgb[1], colorBlend);
    const db = lerp(settings.darkIdleRgb[2], settings.darkHoverRgb[2], colorBlend);

    const rCh = Math.round(lerp(lr, dr, darkBlend));
    const gCh = Math.round(lerp(lg, dg, darkBlend));
    const bCh = Math.round(lerp(lb, db, darkBlend));
    const alpha = lerp(0.64, 0.9, colorBlend);

    const color = `rgba(${rCh}, ${gCh}, ${bCh}, ${alpha.toFixed(2)})`;
    if (color !== lastColor) {
      root.style.setProperty("--target-cursor-color", color);
      root.style.setProperty("--target-cursor-label-color", `rgb(${rCh}, ${gCh}, ${bCh})`);
      lastColor = color;
    }
    root.style.opacity = Math.max(0, Math.min(1, presence.x)).toFixed(3);

    const colorSettling =
      Math.abs((isInteractive ? 1 : 0) - colorBlend) > 0.008 ||
      Math.abs(targetDark - darkBlend) > 0.008;

    const resting =
      !pointer.inside &&
      presence.x < 0.002 &&
      Math.abs(presence.v) < 0.002 &&
      Math.abs(lock.x) < 0.002 &&
      Math.abs(press.x) < 0.002 &&
      !colorSettling;
    const spinning = pointer.inside && !isInteractive && spinSpeed > 0.0001;
    const moving =
      colorSettling ||
      Math.abs(pointer.x - dotX) + Math.abs(pointer.y - dotY) > 0.1 ||
      Math.abs(centerX.v) +
        Math.abs(centerY.v) +
        Math.abs(halfW.v) +
        Math.abs(halfH.v) +
        Math.abs(turn.v) >
        0.01 ||
      Math.abs(goalX - centerX.x) + Math.abs(goalY - centerY.x) > 0.05 ||
      Math.abs(lock.v) + Math.abs(press.v) + Math.abs(presence.v) > 0.001;

    if (!resting && (spinning || moving || isInteractive)) {
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  };

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!pointer.inside) {
      pointer.inside = true;
      hideCursor();
    }
    lockOn(findTarget(pointer.x, pointer.y, event.target));
    wake();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    pointer.pressed = true;
    wake();
  };

  const onPointerUp = () => {
    pointer.pressed = false;
    wake();
  };

  const onLeave = () => {
    pointer.inside = false;
    pointer.pressed = false;
    lockOn(null);
    hideCursor();
    wake();
  };

  const onScroll = () => {
    if (!pointer.inside) return;
    lockOn(findTarget(pointer.x, pointer.y));
    wake();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);

  wake();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cursorStyle.remove();
      root.remove();
    },
  };
}
