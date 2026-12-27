"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

/**
 * Target Cursor, adapted from React Bits
 * (https://reactbits.dev/animations/target-cursor).
 *
 * A reticle of four corner brackets and a center dot follows the pointer,
 * turning slowly while it roams and snapping around hovered targets.
 * White difference blending inverts each pixel beneath the reticle.
 */
export interface TargetCursorProps {
  /** Elements the brackets lock onto. */
  targetSelector?: string;
  /** Seconds per turn while roaming. 0 stops the spin. */
  spinDuration?: number;
  /** Seconds the brackets take to snap onto a target. */
  hoverDuration?: number;
  /** Let locked brackets lean slightly toward the pointer. */
  parallaxOn?: boolean;
  /** Hide the system cursor while the reticle is shown. */
  hideDefaultCursor?: boolean;
  /** Size of the roaming reticle box, in px. */
  size?: number;
  /** Length of each bracket arm, in px. */
  cornerSize?: number;
  /** Bracket stroke width, in px. */
  thickness?: number;
  /** Gap between a locked target and its brackets, in px. */
  padding?: number;
  /** Round the brackets to follow the target's corner radius. */
  matchRadius?: boolean;
  /** Diameter of the center dot, in px. 0 hides it. */
  dotSize?: number;
  /** Show a target's `data-cursor-label` text above locked brackets. */
  showLabel?: boolean;
  /** Squeeze the brackets and dot while the mouse button is held. */
  clickEffect?: boolean;
  /** Limit the cursor to one element. Omit to cover the page. */
  container?: RefObject<HTMLElement | null> | HTMLElement | null;
}

type Spring = { x: number; v: number };

const CORNER_ANGLES = [0, 90, 180, 270];
const LOCAL_CORNERS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const QUARTER = Math.PI / 2;

/** Form fields keep the native caret / I-beam, so the reticle steps aside. */
const FIELD_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

const spring = (state: Spring, goal: number, stiffness: number, damping: number, dt: number) => {
  const steps = 2;
  const h = dt / steps;
  for (let i = 0; i < steps; i += 1) {
    state.v += (stiffness * (goal - state.x) - damping * state.v) * h;
    state.x += state.v * h;
  }
};

const resolveElement = (value: TargetCursorProps["container"]): HTMLElement | null =>
  (value && "current" in value ? value.current : value) || null;

/**
 * Custom cursor for fine-pointer devices. Touch input gets nothing, and
 * `prefers-reduced-motion` stops the idle spin. Over form fields the reticle
 * fades out and the native caret returns.
 */
const TargetCursor = ({
  targetSelector = ".cursor-target",
  spinDuration = 2,
  hoverDuration = 0.2,
  parallaxOn = true,
  hideDefaultCursor = true,
  size = 36,
  cornerSize = 12,
  thickness = 3,
  padding = 6,
  matchRadius = true,
  dotSize = 4,
  showLabel = true,
  clickEffect = true,
  container,
}: TargetCursorProps) => {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const cornerRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const settings = {
    targetSelector,
    spinDuration,
    hoverDuration: Math.max(0.05, hoverDuration),
    parallaxOn,
    hideDefaultCursor,
    size: Math.max(4, size),
    cornerSize: Math.max(2, cornerSize),
    thickness: Math.max(0.5, thickness),
    padding,
    matchRadius,
    dotSize: Math.max(0, dotSize),
    showLabel,
    clickEffect,
    container,
  };
  const settingsRef = useRef(settings);

  // Keep the latest props available to the pointer loop and frame callbacks.
  useEffect(() => {
    settingsRef.current = settings;
  });

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    // Move a stable portal container into the modal top layer without resetting springs.
    const container = document.createElement("div");
    const update = () => {
      const parent = document.querySelector(".chat-confirm[open]") ?? document.body;
      if (container.parentElement !== parent) {
        parent.appendChild(container);
        wakeRef.current?.();
      }
      setHost(finePointer.matches ? container : null);
    };
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    update();
    finePointer.addEventListener("change", update);
    return () => {
      observer.disconnect();
      finePointer.removeEventListener("change", update);
      container.remove();
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!host || !root) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = document.createElement("style");
    document.head.appendChild(style);

    const pointer = { x: 0, y: 0, inside: false, overField: false, seen: false, pressed: false };
    const centerX = { x: 0, v: 0 };
    const centerY = { x: 0, v: 0 };
    const halfW = { x: 0, v: 0 };
    const halfH = { x: 0, v: 0 };
    const radius = { x: 0, v: 0 };
    const turn = { x: 0, v: 0 };
    const lock = { x: 0, v: 0 };
    const press = { x: 0, v: 0 };
    const presence = { x: 0, v: 0 };
    let target: Element | null = null;
    let targetRadius = 0;
    let quarter = 0;
    let spinSpeed = 0;
    let raf = 0;
    let last = 0;
    let lastLabel = "";
    let lastScope: HTMLElement | null = null;


    const scopeOf = () => resolveElement(settingsRef.current.container);

    const hideCursor = () => {
      const s = settingsRef.current;
      const scope = scopeOf();
      if (scope !== lastScope) {
        lastScope?.removeAttribute("data-target-cursor-scope");
        scope?.setAttribute("data-target-cursor-scope", "");
        lastScope = scope;
      }
      const selector = scope ? "[data-target-cursor-scope]" : "html";
      // Fields keep the native caret, so they are left out of the rule.
      const rule =
        s.hideDefaultCursor && pointer.inside
          ? `${selector}, ${selector} *:not(input):not(textarea):not(select):not([contenteditable="true"]) { cursor: none !important; }`
          : "";
      if (style.textContent !== rule) style.textContent = rule;
    };

    const findTarget = (element: Element | null): Element | null => {
      const s = settingsRef.current;
      if (!element || element.closest(FIELD_SELECTOR)) return null;
      const found = element.closest(s.targetSelector);
      const scope = scopeOf();
      if (found && scope && !scope.contains(found)) return null;
      return found;
    };

    const lockOn = (next: Element | null) => {
      if (next === target) return;
      target = next;
      if (target) {
        quarter = Math.round(turn.x / QUARTER);
        targetRadius = Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
        spinSpeed = 0;
      }
    };

    let trackedButton: Element | null = null;
    let previousRect: DOMRect | null = null;
    const frame = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;

      // A target removed from the DOM (after submit, tab switch…) releases the cursor.
      if (target && !target.isConnected) lockOn(null);
      const rect = target ? target.getBoundingClientRect() : null;
      const active = pointer.inside && !pointer.overField;
      const locked = !!rect && active;
      const magnetic = locked && target?.hasAttribute("data-magnetic");
      // Carry the brackets with the button so the spring only handles the initial snap.
      if (magnetic && trackedButton === target && previousRect && rect) {
        centerX.x += rect.left - previousRect.left;
        centerY.x += rect.top - previousRect.top;
      }
      trackedButton = magnetic ? target : null;
      previousRect = rect;
      const snapW = 4.6 / s.hoverDuration;
      const snapK = snapW * snapW;
      const snapC = 2 * 0.62 * snapW;

      spring(presence, active ? 1 : 0, 260, 32, dt);
      spring(lock, locked ? 1 : 0, snapK, 2 * snapW, dt);
      spring(press, pointer.pressed && s.clickEffect && active ? 1 : 0, 900, 40, dt);

      let goalX = pointer.x;
      let goalY = pointer.y;
      let goalW = s.size / 2;
      let goalH = s.size / 2;
      let goalR = Math.min(2, s.cornerSize / 4);
      if (locked && rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const lean = s.parallaxOn && !magnetic ? 0.08 : 0;
        goalX = cx + (pointer.x - cx) * lean;
        goalY = cy + (pointer.y - cy) * lean;
        const odd = Math.abs(quarter) % 2 === 1;
        const w = rect.width / 2 + s.padding;
        const h = rect.height / 2 + s.padding;
        goalW = odd ? h : w;
        goalH = odd ? w : h;
        goalR = s.matchRadius ? Math.min(targetRadius + Math.max(0, s.padding), s.cornerSize) : 0;
      }

      if (!active && presence.x < 0.01) pointer.seen = false;
      if (!pointer.seen) {
        centerX.x = goalX;
        centerY.x = goalY;
        halfW.x = goalW;
        halfH.x = goalH;
        pointer.seen = pointer.inside;
      }

      const follow = locked ? snapK : 2200;
      const followC = locked ? snapC : 2 * Math.sqrt(2200);
      spring(centerX, goalX, follow, followC, dt);
      spring(centerY, goalY, follow, followC, dt);
      spring(halfW, goalW, snapK, snapC, dt);
      spring(halfH, goalH, snapK, snapC, dt);
      spring(radius, goalR, snapK, 2 * snapW, dt);

      if (locked) {
        spring(turn, quarter * QUARTER, snapK, snapC, dt);
      } else {
        const speed = s.spinDuration > 0 && !reduce ? (Math.PI * 2) / s.spinDuration : 0;
        if (speed > 0) {
          spinSpeed += (speed - spinSpeed) * (1 - Math.exp(-dt * 3));
          turn.v = spinSpeed;
          turn.x += spinSpeed * dt;
        } else {
          // Without an idle spin the brackets settle upright, which also
          // straightens any angle left behind when spinning stops.
          spinSpeed = 0;
          const upright = Math.round(turn.x / QUARTER) * QUARTER;
          spring(turn, upright, 300, 2 * Math.sqrt(300), dt);
          if (Math.abs(upright - turn.x) < 0.001 && Math.abs(turn.v) < 0.02) {
            turn.x = upright;
            turn.v = 0;
          }
        }
      }
      const straightening =
        !locked &&
        spinSpeed <= 0.0001 &&
        Math.abs(turn.x - Math.round(turn.x / QUARTER) * QUARTER) > 0.0005;

      const squeeze = 1 - press.x * 0.14;
      const cos = Math.cos(turn.x);
      const sin = Math.sin(turn.x);
      const w = Math.max(0, halfW.x) * squeeze;
      const h = Math.max(0, halfH.x) * squeeze;
      const r = Math.max(0, Math.min(radius.x, s.cornerSize));
      const degrees = (turn.x * 180) / Math.PI;
      let left = Infinity;
      let top = Infinity;
      for (let i = 0; i < 4; i += 1) {
        const [lx, ly] = LOCAL_CORNERS[i];
        const x = centerX.x + lx * w * cos - ly * h * sin;
        const y = centerY.x + lx * w * sin + ly * h * cos;
        left = Math.min(left, x);
        top = Math.min(top, y);
        const corner = cornerRefs.current[i];
        if (!corner) continue;
        corner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(CORNER_ANGLES[i] + degrees).toFixed(2)}deg)`;
        corner.style.width = `${s.cornerSize}px`;
        corner.style.height = `${s.cornerSize}px`;
        corner.style.borderWidth = `${s.thickness}px 0 0 ${s.thickness}px`;
        corner.style.borderTopLeftRadius = `${r.toFixed(2)}px`;
      }

      const dot = dotRef.current;
      if (dot) {
        dot.style.opacity = locked ? "0" : "1";
        const dotScale = 1 - press.x * 0.35;
        dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
        dot.style.width = `${s.dotSize}px`;
        dot.style.height = `${s.dotSize}px`;
      }

      const label = labelRef.current;
      if (label) {
        const text = s.showLabel && target ? target.getAttribute("data-cursor-label") || "" : "";
        if (text && text !== lastLabel) label.textContent = text;
        if (text) lastLabel = text;
        const shown = text ? Math.max(0, Math.min(1, lock.x)) : 0;
        label.style.transform = `translate3d(${left.toFixed(2)}px, ${(top - 8).toFixed(2)}px, 0) translateY(-100%) translateY(${((1 - shown) * 4).toFixed(2)}px)`;
        label.style.opacity = shown.toFixed(3);
      }

      root.style.opacity = Math.max(0, Math.min(1, presence.x)).toFixed(3);

      const resting =
        !active &&
        presence.x < 0.002 &&
        Math.abs(presence.v) < 0.002 &&
        Math.abs(lock.x) < 0.002 &&
        Math.abs(press.x) < 0.002;
      const spinning = active && !locked && spinSpeed > 0.0001;
      const moving =
        Math.abs(centerX.v) + Math.abs(centerY.v) + Math.abs(halfW.v) + Math.abs(halfH.v) + Math.abs(turn.v) > 0.01 ||
        Math.abs(goalX - centerX.x) + Math.abs(goalY - centerY.x) > 0.05 ||
        Math.abs(lock.v) + Math.abs(press.v) + Math.abs(presence.v) > 0.001;
      if (!resting && (spinning || moving || locked || straightening)) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = () => {
      hideCursor();
      if (pointer.inside) syncUnderPointer();
      wake();
    };

    const syncUnderPointer = () => {
      const element = document.elementFromPoint(pointer.x, pointer.y);
      pointer.overField = Boolean(element?.closest(FIELD_SELECTOR));
      lockOn(findTarget(element));
    };

    const insideScope = (x: number, y: number, element?: Element | null) => {
      const scope = scopeOf();
      if (!scope) return true;
      if (element && scope.contains(element)) return true;
      const box = scope.getBoundingClientRect();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      const element = document.elementFromPoint(pointer.x, pointer.y);
      const inside = insideScope(pointer.x, pointer.y, element);
      if (inside !== pointer.inside) {
        pointer.inside = inside;
        hideCursor();
      }
      pointer.overField = Boolean(element?.closest(FIELD_SELECTOR));
      lockOn(inside ? findTarget(element) : null);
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
      pointer.overField = false;
      pointer.pressed = false;
      lockOn(null);
      hideCursor();
      wake();
    };

    const onScroll = () => {
      if (!pointer.inside) return;
      syncUnderPointer();
      wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      lastScope?.removeAttribute("data-target-cursor-scope");
      style.remove();
    };
  }, [host]);

  // Prop changes (target selector, container, geometry…) re-hide the native
  // cursor and wake the loop so the new settings apply right away.
  useEffect(() => {
    wakeRef.current?.();
  });

  if (!host) return null;

  return createPortal(
    <div
      ref={rootRef}
      data-target-cursor
      className="pointer-events-none fixed inset-0 z-[2147483647]"
      style={{ opacity: 0, mixBlendMode: "difference", color: "var(--color-white)" }}
      aria-hidden="true"
    >
      {CORNER_ANGLES.map((angle, index) => (
        <span
          key={angle}
          ref={(element) => {
            cornerRefs.current[index] = element;
          }}
          className="absolute left-0 top-0 box-border origin-top-left border-solid border-white will-change-transform"
        />
      ))}
      <span
        ref={dotRef}
        className="absolute left-0 top-0 rounded-full bg-white will-change-transform"
      />
      <span
        ref={labelRef}
        className="absolute left-0 top-0 whitespace-nowrap text-[12px] font-medium leading-none opacity-0 text-white will-change-[transform,opacity]"
      />
    </div>,
    host,
  );
};

export default TargetCursor;
