import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats a YYYY-MM-DD string without timezone drift. */
export function formatIsoDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** "2026-12-24" -> "24 Dec 2026" split so the day can be styled differently. */
export function formatIsoDateParts(iso: string) {
  const formatted = formatIsoDate(iso);
  const [day, month, year] = formatted.replace(/,/g, "").split(" ");
  return { day, month, year };
}

export function padTwo(value: number) {
  return String(value).padStart(2, "0");
}
