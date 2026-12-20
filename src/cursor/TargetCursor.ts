/**
 * TargetCursor — Spring-physics snapping 4-corner reticle cursor
 * Matches the exact visual behavior of the reference site:
 * - mix-blend-mode: difference (cyan on dark surfaces, red/inverted on #f0f1fa)
 * - Smooth spin when idle, snaps to interactive targets & matches border-radius
 * - Color-mixes from #00f0ff to #c1ff00 on lock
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
      'a, button, [role="button"], input, textarea, .project-item, .wipe-row, .cursor-target',
    // Subtle, cohesive tonal palettes for light (#f0f1fa) and dark (#040a13) surfaces
    lightIdleRgb: [92, 108, 148] as const,
    lightHoverRgb: [38, 68, 235] as const,
    darkIdleRgb: [190, 206, 238] as const,
    darkHoverRgb: [132, 192, 255] as const,
    spinDuration: 2.8,
    hoverDuration: 0.24,
    parallaxOn: true,
    hideDefaultCursor: true,
    size: 32,
    cornerSize: 9,
    thickness: 1.5,
    padding: 7,
    matchRadius: true,
    dotSize: 4.5,
    showLabel: true,
    clickEffect: true,
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  let colorBlend = 0; // smooth hover color interpolation (0 = idle, 1 = hovered)
  let darkBlend = 1;  // smooth surface luminance adaptation (0 = light bg, 1 = dark bg)

  const isOverDarkSurface = (el: Element | null): boolean => {
    if (document.body.classList.contains("menu-open")) return true;
    if (el?.closest('[data-dark-section="true"], #reel-modal.is-open, .project-item-main, .audit-note-card, .audit-press-btn, #active-deployments-hud, #header-menu-github-card, #scroll-nav-section, #header-right-talk-btn, #footer-bottom-up')) {
      return true;
    }
    if (document.body.classList.contains("is-project-detail")) {
      const details = document.getElementById("project-details");
      if (details && details.getBoundingClientRect().bottom > pointer.y) return true;
    }
    return false;
  };

  const hideCursor = () => {
    const rule =
      settings.hideDefaultCursor && pointer.inside
        ? "html, html * { cursor: none !important; }"
        : "";
    if (cursorStyle.textContent !== rule) cursorStyle.textContent = rule;
  };

  const findTarget = (x: number, y: number, element?: EventTarget | null): Element | null => {
    const node =
      element instanceof Element ? element : document.elementFromPoint(x, y);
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
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;

    if (target && !target.isConnected) lockOn(null);
    const rect = target ? target.getBoundingClientRect() : null;
    const locked = !!rect && pointer.inside;
    const snapW = 5.0 / settings.hoverDuration;
    const snapK = snapW * snapW;
    const snapC = 2 * 0.56 * snapW;

    stepSpring(presence, pointer.inside ? 1 : 0, 280, 32, dt);
    stepSpring(lock, locked ? 1 : 0, snapK, 2 * snapW, dt);
    stepSpring(press, pointer.pressed && settings.clickEffect ? 1 : 0, 950, 38, dt);

    // Velocity-reactive idle bracket expansion for tactile momentum feel
    const velMag = Math.hypot(centerX.v, centerY.v);
    const speedBloom = locked ? 0 : Math.min(12, velMag * 0.006);

    let goalX = pointer.x;
    let goalY = pointer.y;
    let goalW = settings.size / 2 + speedBloom;
    let goalH = settings.size / 2 + speedBloom;
    let goalR = Math.min(2, settings.cornerSize / 4);

    if (locked && rect) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const lean = settings.parallaxOn ? 0.08 : 0;
      goalX = cx + (pointer.x - cx) * lean;
      goalY = cy + (pointer.y - cy) * lean;
      const odd = Math.abs(quarter) % 2 === 1;
      const w = rect.width / 2 + settings.padding;
      const h = rect.height / 2 + settings.padding;
      goalW = odd ? h : w;
      goalH = odd ? w : h;
      goalR = settings.matchRadius
        ? Math.min(targetRadius + Math.max(0, settings.padding), settings.cornerSize)
        : 0;
    }

    if (!pointer.inside && presence.x < 0.01) pointer.seen = false;
    if (!pointer.seen) {
      centerX.x = goalX;
      centerY.x = goalY;
      halfW.x = goalW;
      halfH.x = goalH;
      pointer.seen = pointer.inside;
    }

    const follow = locked ? snapK : 960;
    const followC = locked ? snapC : 2 * 0.78 * Math.sqrt(960);
    stepSpring(centerX, goalX, follow, followC, dt);
    stepSpring(centerY, goalY, follow, followC, dt);
    stepSpring(halfW, goalW, snapK, snapC, dt);
    stepSpring(halfH, goalH, snapK, snapC, dt);
    stepSpring(radius, goalR, snapK, 2 * snapW, dt);

    if (locked) {
      stepSpring(turn, quarter * QUARTER, snapK, snapC, dt);
    } else {
      const speed =
        settings.spinDuration > 0 && !reduceMotion
          ? (Math.PI * 2) / settings.spinDuration
          : 0;
      spinSpeed += (speed - spinSpeed) * (1 - Math.exp(-dt * 3));
      turn.v = spinSpeed;
      turn.x += spinSpeed * dt;
    }

    const squeeze = 1 - press.x * 0.14;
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

    const dotScale = 1 - press.x * 0.35;
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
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

    // Smoothly interpolate hover tint & dark/light surface luminance (gentle ~350ms feel)
    const underNode = document.elementFromPoint(pointer.x, pointer.y);
    const targetDark = isOverDarkSurface(underNode) ? 1 : 0;
    const colorEase = 1 - Math.exp(-dt * 6.5);
    colorBlend += ((locked ? 1 : 0) - colorBlend) * colorEase;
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
    const alpha = lerp(0.68, 0.92, colorBlend);

    const color = `rgba(${rCh}, ${gCh}, ${bCh}, ${alpha.toFixed(2)})`;
    if (color !== lastColor) {
      root.style.setProperty("--target-cursor-color", color);
      root.style.setProperty("--target-cursor-label-color", `rgb(${rCh}, ${gCh}, ${bCh})`);
      lastColor = color;
    }
    root.style.opacity = Math.max(0, Math.min(1, presence.x)).toFixed(3);

    const colorSettling =
      Math.abs((locked ? 1 : 0) - colorBlend) > 0.008 ||
      Math.abs(targetDark - darkBlend) > 0.008;

    const resting =
      !pointer.inside &&
      presence.x < 0.002 &&
      Math.abs(presence.v) < 0.002 &&
      Math.abs(lock.x) < 0.002 &&
      Math.abs(press.x) < 0.002 &&
      !colorSettling;
    const spinning = pointer.inside && !locked && spinSpeed > 0.0001;
    const moving =
      colorSettling ||
      Math.abs(centerX.v) +
        Math.abs(centerY.v) +
        Math.abs(halfW.v) +
        Math.abs(halfH.v) +
        Math.abs(turn.v) >
        0.01 ||
      Math.abs(goalX - centerX.x) + Math.abs(goalY - centerY.x) > 0.05 ||
      Math.abs(lock.v) + Math.abs(press.v) + Math.abs(presence.v) > 0.001;

    if (!resting && (spinning || moving || locked)) {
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
