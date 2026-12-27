"use client";

import { Moon, Sun } from "lucide-react";

let transitionTimer: number;

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.classList.add("theme-changing");
  root.dataset.theme = theme;
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => root.classList.remove("theme-changing"), 400);
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The theme still applies when browser storage is disabled.
  }
}

export function ThemeToggle({ className }: { className: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-switch size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-maroon focus-visible:outline-gold ${className}`}
    >
      <span className="theme-moon">
        <Moon aria-hidden className="size-4" />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="theme-sun">
        <Sun aria-hidden className="size-4" />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  );
}
