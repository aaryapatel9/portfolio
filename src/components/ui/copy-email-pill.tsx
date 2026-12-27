"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

type CopyEmailPillProps = {
  email: string;
};

export function CopyEmailPill({ email }: CopyEmailPillProps) {
  const [copied, setCopied] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (!document.execCommand("copy")) return;
      } finally {
        textarea.remove();
      }
    }

    setCopied((count) => count + 1);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setCopied(0), 2000);
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? `${email} copied to clipboard` : `Copy email address ${email}`}
      className="group relative mt-10 inline-flex max-w-full cursor-pointer items-center gap-2 sm:gap-4 overflow-hidden rounded-[28px] bg-maroon-card p-3 sm:pr-6 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chartreuse focus-visible:ring-offset-2 focus-visible:ring-offset-maroon"
    >
      {/* Slide-left gold invert overlay */}
      <span
        aria-hidden
        className={`absolute inset-0 bg-chartreuse transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          copied ? "translate-x-0" : "translate-x-full group-hover:translate-x-0 group-focus-visible:translate-x-0"
        }`}
      />

      {/* Base email content */}
      <span
        className={`relative z-10 flex items-center gap-2 sm:gap-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          copied
            ? "-translate-x-3 opacity-0"
            : "group-hover:-translate-x-3 group-hover:opacity-0 group-focus-visible:-translate-x-3 group-focus-visible:opacity-0"
        }`}
      >
        <span className="grid size-9 sm:size-12 shrink-0 place-items-center rounded-full bg-gold text-maroon">
          <Mail aria-hidden className="size-5" strokeWidth={1.8} />
        </span>
        <span className="min-w-0">
          <span className="block break-all font-editorial text-[clamp(1.125rem,5.4vw,1.5rem)] font-extrabold tracking-[-0.01em] text-gold-bright">
            {email}
          </span>
        </span>
      </span>

      {/* Hover / copied overlay label */}
      <span
        aria-live="polite"
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-maroon transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          copied
            ? "translate-x-0 opacity-100"
            : "translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
        }`}
      >
        {copied ? (
          <span key={copied} className="copy-success flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-maroon text-gold">
              <Check aria-hidden className="size-4" strokeWidth={2.6} />
            </span>
            Copied!
          </span>
        ) : (
          <>
            <Copy aria-hidden className="size-4" strokeWidth={2.2} />
            Copy Email
          </>
        )}
      </span>
    </button>
  );
}
