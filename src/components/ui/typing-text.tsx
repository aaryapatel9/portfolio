"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

type TypingTextProps = {
  texts: readonly string[];
  className?: string;
};

/**
 * Typewriter-style rotation for the hero role line. With reduced motion the
 * roles are shown as one static list so nothing keeps animating or hides.
 */
export function TypingText({ texts, className }: TypingTextProps) {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState("");
  const [phase, setPhase] = useState<"typing" | "pause" | "deleting">("typing");
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const reduceMotion = mounted && prefersReducedMotion;

  const cycle = useCallback(() => {
    const full = texts[index] ?? "";

    if (phase === "typing") {
      if (display.length < full.length) {
        setDisplay(full.slice(0, display.length + 1));
        return;
      }
      setPhase("pause");
      return;
    }

    if (phase === "pause") {
      setPhase("deleting");
      return;
    }

    if (phase === "deleting") {
      if (display.length > 0) {
        setDisplay(display.slice(0, -1));
        return;
      }
      setPhase("typing");
      setIndex((value) => (value + 1) % texts.length);
    }
  }, [texts, index, display, phase]);

  useEffect(() => {
    if (reduceMotion) return;
    const delays: Record<typeof phase, number> = { typing: 80, pause: 1800, deleting: 40 };
    const timer = setTimeout(cycle, delays[phase]);
    return () => clearTimeout(timer);
  }, [cycle, phase, reduceMotion]);

  if (reduceMotion) {
    return <span className={className}>{texts.join(" / ")}</span>;
  }

  return (
    <span className={className}>
      {display}
      <span aria-hidden className="ml-0.5 inline-block animate-pulse font-light">
        |
      </span>
    </span>
  );
}
