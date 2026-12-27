"use client";

import { useLayoutEffect, useRef, type PointerEvent } from "react";
import { portfolio } from "@/data/portfolio";

// Measure the original text run so kerning and the intro's landing widths stay intact.
function highlightLetter(event: PointerEvent<HTMLSpanElement>) {
  const word = event.currentTarget;
  const node = word.firstChild;
  if (event.pointerType !== "mouse" || !node || document.querySelector("[data-intro]")) return;
  const bounds = word.getBoundingClientRect();
  const range = document.createRange();
  for (let i = 0; i < (node.textContent?.length ?? 0); i++) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const rect = range.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right) continue;
    const layer = word.children[i] as HTMLElement;
    if (layer.hasAttribute("data-active")) return;
    clearLetters(word);
    layer.style.left = ((rect.left - bounds.left) / bounds.width) * 100 + "%";
    layer.setAttribute("data-active", "");
    layer.setAttribute("data-lit", "");
    return;
  }
  clearLetters(word);
}

function clearLetters(word: HTMLElement) {
  const layer = word.querySelector("[data-active]");
  if (!layer) return;
  layer.removeAttribute("data-active");
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
  window.setTimeout(() => {
    if (!layer.hasAttribute("data-active")) layer.removeAttribute("data-lit");
  }, delay);
}

function NameFill({ name }: { name: string }) {
  return (
    <>
      {name}
      {Array.from(name, (letter, index) => (
        <span key={index} aria-hidden className="hero-fill">{letter}</span>
      ))}
    </>
  );
}

const hoverProps = {
  onPointerMove: highlightLetter,
  onPointerLeave: (event: PointerEvent<HTMLSpanElement>) => clearLetters(event.currentTarget),
};

export function alignName(first: HTMLElement, last: HTMLElement) {
  const firstWidth = parseFloat(getComputedStyle(first).width);
  const lastWidth = parseFloat(getComputedStyle(last).width);
  if (firstWidth && lastWidth) last.style.setProperty("--name-scale", String(firstWidth / lastWidth));
}

export function HeroName() {
  const first = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const top = first.current;
    const bottom = last.current;
    if (!top || !bottom) return;
    const measure = () => alignName(top, bottom);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(top);
    observer.observe(bottom);
    return () => observer.disconnect();
  }, []);
  const { firstName, lastName } = portfolio.personal;

  return (
    <h1 className="mt-7 w-fit select-none font-display text-[clamp(3.6rem,13.2vw,12rem)] font-black uppercase leading-[0.82] tracking-[-0.02em] text-gold-bright sm:mt-9">
      <span id="hero-first" ref={first} className="hero-word relative inline-block" {...hoverProps}><NameFill name={firstName} /></span>
      <span className="mt-[0.05em] block">
        <span id="hero-last" ref={last} className="hero-word relative name-stretch inline-block" {...hoverProps}><NameFill name={lastName} /></span>
      </span>
    </h1>
  );
}
