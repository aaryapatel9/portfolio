"use client";

import { useLayoutEffect, useRef } from "react";
import { CtaButton } from "@/components/ui/cta-button";

export function ResumeButton({ href }: { href: string }) {
  const origin = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const slot = origin.current;
    const button = mover.current;
    const dock = document.getElementById("resume-dock");
    if (!slot || !button || !dock) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const start = slot.getBoundingClientRect();
      const end = dock.getBoundingClientRect();
      const width = button.offsetWidth;
      const height = button.offsetHeight;
      const destinationY = end.top + end.height / 2;
      const distance = start.top + height / 2 - destinationY;
      // Finish horizontal travel below the header, while still following the
      // hero row vertically. Only enter the header inside the reserved slot.
      const clearance = destinationY + height / 2 + 12;
      const available = start.top + window.scrollY + height / 2 - destinationY;
      const travel = Math.max(1, Math.min(window.innerHeight * 0.65, available - clearance));
      const t = Math.max(0, Math.min(1, (travel + clearance - distance) / travel));
      const progress = reduced.matches ? Number(distance <= 0) : t * t * t * (10 + t * (6 * t - 15));
      const dockScale = Math.min(1, end.width / width, 40 / height);
      const scale = 1 + (dockScale - 1) * progress;
      const dockX = end.left + (end.width - width) / 2;
      const x = start.left + (dockX - start.left) * progress;
      // Round the approach to a stop with a continuous slope at both ends.
      const radius = reduced.matches ? 0 : Math.min(32, clearance / 2);
      const remaining = distance <= -radius ? 0 : distance >= radius
        ? distance
        : (distance + radius) ** 2 / (4 * radius);
      const y = destinationY + remaining - height / 2;

      // Keep the hero layout stable while the single link moves in viewport coordinates.
      slot.style.width = width + "px";
      slot.style.height = height + "px";
      button.style.position = "fixed";
      button.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(button);
    if (slot.parentElement) observer.observe(slot.parentElement);
    observer.observe(dock);
    observer.observe(document.getElementById("home") ?? slot);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div ref={origin} className="shrink-0">
      <div data-resume-mover ref={mover} className="top-0 left-0 z-[51] flex w-max origin-center">
        <CtaButton href={href} label="Resume" className="hover:bg-chartreuse focus-visible:bg-chartreuse" magnetic icon="download" external />
      </div>
    </div>
  );
}

