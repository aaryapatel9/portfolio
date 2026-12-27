"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { alignName } from "@/components/ui/hero-name";
import { usePathname } from "next/navigation";

// A full reload creates a fresh module, while Next.js navigation preserves it.
let returningFromChat = false;

export function markChatVisit() {
  returningFromChat = true;
}

export function ChatTransition() {
  const path = usePathname();
  const previous = useRef(path);
  const curtain = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = path;
    const entering = from === "/" && path === "/chat";
    const returning = from === "/chat" && path === "/";
    if ((!entering && !returning) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Fade only the viewport on touch devices to avoid compositing the entire portfolio.
    if (window.matchMedia("(pointer: coarse), (max-width: 80rem)").matches) {
      const fade = curtain.current?.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 380, easing: "cubic-bezier(.3,0,.2,1)" },
      );
      return () => fade?.cancel();
    }

    const page = document.querySelector(entering ? "[data-chat-page]" : "[data-home-page]");
    const animation = page?.animate(
      [
        { opacity: 0, transform: `translateY(${entering ? 12 : -8}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 440, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    return () => animation?.cancel();
  }, [path]);

  return <div ref={curtain} aria-hidden className="pointer-events-none fixed inset-0 z-[210] bg-maroon opacity-0" />;
}

export function Intro() {
  const layer = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    if (done) {
      returningFromChat = false;
      return;
    }
    const overlay = layer.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const first = document.getElementById("hero-first");
    const last = document.getElementById("hero-last");
    if (!first || !last || !overlay || reduced.matches || window.location.hash || window.scrollY || returningFromChat) {
      setDone(true);
      return;
    }

    const viewport = overlay;
    let cancelled = false;
    const finish = () => {
      cancelled = true;

      setDone(true);
    };
    const timeout = window.setTimeout(finish, 4500);
    const bar = overlay.querySelector<HTMLElement>(".intro-bar")!;
    const counter = overlay.querySelector(".intro-count")!;
    const words = [first, last];
    const animations: Animation[] = [];
    let frame = 0;
    let loadedAt = 0;
    const started = performance.now();

    // Animate the real heading from the bottom row back to its native layout.
    function placeName() {
      const bounds = words.map((word) => word.getBoundingClientRect());
      const size = parseFloat(getComputedStyle(words[0]).fontSize);
      const gap = size * 0.2;
      const width = words[0].offsetWidth + words[1].offsetWidth + gap;
      const scale = Math.min(1, viewport.clientWidth * 0.9 / width, viewport.clientHeight * 0.2 / bounds[0].height);
      let left = (viewport.clientWidth - width * scale) / 2;
      const top = viewport.clientHeight * 0.93 - bounds[0].height * scale;
      const timing = { duration: 960, easing: "cubic-bezier(.72,0,.18,1)", fill: "both" } as const;
      const widths = words.map((word) => word.offsetWidth);
      words.forEach((word, index) => {
        const rect = bounds[index];
        const x = left - rect.left;
        const y = top - rect.top;
        const animation = word.animate(
          [
            { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})` },
            { transform: index === 0 ? "translate3d(0, 0, 0) scale(1)" : getComputedStyle(word).transform },
          ],
          timing,
        );
        animation.pause();
        animation.currentTime = 0;
        animations.push(animation);
        left += (widths[index] + gap) * scale;
      });
      viewport.dataset.ready = "true";
    }


    document.fonts.ready.then(() => {
      if (cancelled) return;
      alignName(words[0], words[1]);
      placeName();
      loadedAt = Math.max(performance.now(), started + 1050);
    }).catch(finish);

    async function fly() {
      for (const animation of animations) animation.play();
      counter.parentElement!.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 140, easing: "ease-out", fill: "forwards" },
      );
      // The heading sits above the cover. Reveal the navbar and hero together
      // as the letters slow down, finishing just after they settle.
      const reveal = viewport.querySelector(".intro-cover")!.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { delay: 540, duration: 680, easing: "cubic-bezier(.42,0,.3,1)", fill: "both" },
      );
      await Promise.all([...animations, reveal].map((animation) => animation.finished));
      if (!cancelled) finish();
    }

    function tick(now: number) {
      if (cancelled) return;
      const elapsed = Math.max(0, now - started);
      const initial = 90 * (1 - Math.pow(1 - Math.min(elapsed / 1050, 1), 2));
      const completion = loadedAt ? Math.max(0, Math.min(1, (now - loadedAt) / 250)) : 0;
      const value = initial + 10 * completion;
      bar.style.transform = `scaleX(${value / 100})`;
      counter.textContent = `${Math.floor(value)}%`;
      if (completion === 1) {

        void fly().catch(finish);
        return;
      }
      frame = requestAnimationFrame(tick);
    }


    frame = requestAnimationFrame(tick);

    window.addEventListener("scroll", finish, { once: true });
    window.addEventListener("resize", finish);
    window.addEventListener("keydown", finish);
    reduced.addEventListener("change", finish);
    return () => {
      cancelled = true;
      for (const animation of animations) animation.cancel();
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener("scroll", finish);
      window.removeEventListener("resize", finish);
      window.removeEventListener("keydown", finish);
      reduced.removeEventListener("change", finish);
    };
  }, [done]);

  if (done) return null;

  return (
    <div ref={layer} data-intro aria-hidden onClick={() => setDone(true)} className="fixed inset-0 z-[200] flex items-end justify-center pb-[max(6svh,2rem)] text-gold-bright motion-reduce:hidden">
      <div className="intro-cover absolute inset-0 bg-maroon">
        <div className="flex items-center gap-4 px-[5vw] pt-[max(1.5rem,env(safe-area-inset-top))]">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-gold/20">
            <div className="intro-bar h-full origin-left rounded-full bg-gold-bright" style={{ transform: "scaleX(0)" }} />
          </div>
          <span className="intro-count w-[4ch] text-right font-mono text-sm tabular-nums">0%</span>
        </div>
      </div>
    </div>
  );
}



