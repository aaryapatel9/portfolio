"use client";

import { ArrowRight, ArrowUpRight, Download } from "lucide-react";

import { moveMagnetic } from "@/lib/magnetic";
import { cn } from "@/lib/utils";

type CtaButtonProps = {
  href: string;
  label: string;
  magnetic?: boolean;
  /** "gold" = gold pill on a dark surface, "maroon" = maroon pill on a light surface. */
  tone?: "gold" | "maroon";
  external?: boolean;
  download?: string | boolean;
  icon?: "arrow" | "up-right" | "download";
  className?: string;
  size?: "md" | "sm";
};

/**
 * Solid pill call-to-action with the arrow/download icon inside the button.
 * Hovering brightens the pill and nudges the icon in its pointing direction.
 */
export function CtaButton({
  href,
  label,
  magnetic = false,
  tone = "gold",
  external = false,
  download,
  icon = "arrow",
  className,
  size = "md",
}: CtaButtonProps) {
  const Icon = icon === "up-right" ? ArrowUpRight : icon === "download" ? Download : ArrowRight;
  const isExternal = external && !download;
  const linkProps = isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <a
      href={href}
      data-magnetic={magnetic || undefined}
      onPointerMove={magnetic ? moveMagnetic : undefined}
      download={download}
      {...linkProps}
      data-cursor="corners"
      className={cn(
        "group inline-flex items-center justify-center rounded-full font-sans font-extrabold uppercase transition-colors duration-300",
        size === "md"
          ? "gap-2.5 px-6 py-3.5 text-[11.5px] tracking-[0.16em] lg:gap-3 lg:px-7 lg:py-4 lg:text-xs"
          : "gap-2 px-5 py-2.5 text-[10.5px] tracking-[0.16em]",
        tone === "gold"
          ? "bg-gold text-maroon hover:bg-gold-bright"
          : "bg-maroon text-gold hover:bg-maroon-deep",
        className,
      )}
    >
      <span>{label}</span>
      <Icon
        aria-hidden
        strokeWidth={2.2}
        className={cn(
          "shrink-0 transition-transform duration-300",
          size === "md" ? "size-4" : "size-3.5",
          icon === "download" ? "group-hover:translate-y-0.5" : "group-hover:translate-x-0.5",
        )}
      />
    </a>
  );
}

