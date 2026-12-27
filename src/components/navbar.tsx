"use client";

import Link from "next/link";
import { motion, useMotionValue } from "framer-motion";
import { Menu, MessageSquare, X } from "lucide-react";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { portfolio } from "@/data/portfolio";
import { moveMagnetic } from "@/lib/magnetic";
import { cn } from "@/lib/utils";

// Every nav entry — Contact included — matches a real section id, so the
// scroll spy simply watches the nav sections themselves.
const navItems = portfolio.nav.filter((item) => item.href !== "#home");
const spyIds = navItems.map((item) => item.href.replace("#", ""));

export function Navbar() {
  const progress = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  // Keep aria-current in sync with the section under the sticky header.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const height = window.innerHeight;
      const range = document.documentElement.scrollHeight - height;
      progress.set(range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0);
      if (window.scrollY <= 0) return setActive("home");
      if (window.scrollY + height >= document.documentElement.scrollHeight - 1) {
        return setActive("contact");
      }
      const probe = Math.max(headerHeight + 1, height * 0.43);
      let current = "home";
      for (const id of spyIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top > probe) break;
        current = id;
      }
      setActive(current);
    };
    let headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const observer = new ResizeObserver(() => {
      headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
      onScroll();
    });
    for (const id of spyIds) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [progress]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 80rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-maroon">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-chartreuse"
      />
      <div className="section-pad flex h-[var(--navbar-height)] items-center justify-between gap-2 sm:gap-4">
        <a
          href="#home"
          onClick={() => setOpen(false)}
          data-cursor="corners"
          aria-label="Aarya Patel — back to top"
          className="flex items-center gap-2.5 font-display text-[1.4rem] font-black uppercase leading-none tracking-[-0.04em] text-gold-bright lg:text-[1.65rem]"
        >
          <span>
            AARYA<span className="text-gold">.P</span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-4 xl:flex 2xl:gap-8">
          {navItems.map((item) => {
            const id = item.href.replace("#", "");
            const isActive = active === id;
            return (
              <a
                key={item.href}
                href={item.href}
                data-cursor="corners"
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "group relative py-2 text-[11.5px] font-bold uppercase tracking-[0.17em] transition-colors duration-300 hover:text-gold-bright",
                  "text-gold",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle className="hidden sm:grid" />
          <span id="resume-dock" aria-hidden className="w-[clamp(5rem,26vw,6rem)] shrink-0 sm:w-28" />
          <Link
            href="/chat"
            data-magnetic
            onPointerMove={moveMagnetic}
            data-cursor="corners"
            aria-label="Open AI chat assistant"
            className="group hidden items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 font-sans text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chartreuse focus-visible:ring-offset-2 focus-visible:ring-offset-maroon sm:inline-flex"
          >
            <span>CHAT</span>
            <MessageSquare
              aria-hidden
              strokeWidth={2.2}
              className="size-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110"
            />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 shrink-0 place-items-center rounded-full text-gold-bright transition-colors hover:bg-gold hover:text-maroon xl:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          data-lenis-prevent
          className="absolute inset-x-0 top-full bg-maroon-deep shadow-[0_30px_60px_rgba(0,0,0,0.35)] xl:hidden"
        >
          <nav aria-label="Mobile" className="section-pad max-h-[calc(100dvh-var(--navbar-height))] overflow-y-auto overscroll-contain pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <ul>
              {navItems.map((item, index) => {
                const id = item.href.replace("#", "");
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      data-cursor="corners"
                      onClick={() => setOpen(false)}
                      aria-current={active === id ? "location" : undefined}
                      className={cn(
                        "flex items-baseline gap-4 py-3.5 font-display text-[1.7rem] font-extrabold uppercase leading-none tracking-[-0.02em] transition-colors",
                        "text-gold hover:text-chartreuse focus-visible:text-chartreuse",

                      )}
                    >
                      <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-gold/50">
                        0{index + 1}
                      </span>
                      <span className="relative">
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <ThemeToggle className="grid sm:hidden" />
              <a
                href={portfolio.personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="corners"
                onClick={() => setOpen(false)}
                className="rounded-full border border-gold/40 px-4 py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-chartreuse hover:text-maroon focus-visible:bg-chartreuse focus-visible:text-maroon"
              >
                Resume
              </a>
              <Link
                href="/chat"
                onClick={() => setOpen(false)}
                data-magnetic
                onPointerMove={moveMagnetic}
                data-cursor="corners"
                aria-label="Open AI chat assistant"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-3.5 font-sans text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse"
              >
                <span>CHAT</span>
                <MessageSquare
                  aria-hidden
                  strokeWidth={2.2}
                  className="size-4 shrink-0 transition-transform duration-300 group-hover:scale-110"
                />
              </Link>
              <a
                href={`mailto:${portfolio.personal.email}`}
                data-cursor="corners"
                className="min-w-0 break-all font-mono text-[11px] uppercase tracking-[0.16em] text-gold/70 underline decoration-gold/30 underline-offset-4 hover:text-gold-bright"
              >
                {portfolio.personal.email}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}



