"use client";

import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Eased wheel scrolling, matching the reference's slow editorial feel.
 * Skipped entirely when the visitor prefers reduced motion; anchor links
 * keep working natively in that case.
 */
export function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // No offset: Lenis already honours each section's scroll-margin-top
      // (the sticky-navbar compensation), so an extra offset stacked on top
      // of the old scroll-padding and made anchor clicks land 256px short.
      anchors: false,
    });

    // Prevent native fragment jumps from interrupting the animated scroll.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section || section.tagName !== "SECTION") return;

      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      lenis.scrollTo(section, {
        duration: 0.9,
        easing: (t) => t * t * (3 - 2 * t),
        onComplete: () => {
          if (document.activeElement !== link) return;
          if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
          section.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener("click", onClick);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return null;
}
