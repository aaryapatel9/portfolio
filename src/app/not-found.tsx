import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-maroon px-5 py-14 text-center text-gold">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_38%,#25634F,transparent_65%),linear-gradient(#103D32,#092F27)]"
      />
      <div>
        <p className="eyebrow text-gold/80">Page not found</p>
        <div aria-hidden className="relative mx-auto my-8 flex w-fit items-center font-display text-[clamp(5rem,min(28vw,35vh),22rem)] font-black leading-[0.9] tracking-[-0.07em] text-gold-bright">
          <span className="motion-safe:animate-[map-enter_600ms_ease-out_both]">4</span>
          <svg viewBox="0 0 200 200" className="mx-[0.025em] size-[0.88em] overflow-visible">
            <circle cx="100" cy="100" r="87" fill="none" stroke="currentColor" strokeWidth="22" />
            <g className="origin-center motion-safe:animate-spin-slower" fill="none" stroke="currentColor">
              <circle cx="100" cy="100" r="71" strokeDasharray="1 5.196" strokeWidth="5" />
              <circle cx="100" cy="100" r="109" opacity=".32" />
            </g>
            <g className="origin-center motion-safe:animate-[compass-settle_2s_ease-out_both]">
              <path d="M100 37 117 100H83Z" fill="currentColor" />
              <path d="M100 163 117 100H83Z" fill="var(--color-ember-soft)" />
              <circle cx="100" cy="100" r="8" fill="var(--color-maroon)" stroke="currentColor" strokeWidth="3" />
            </g>
          </svg>
          <span className="pr-[0.07em] motion-safe:animate-[map-enter_600ms_100ms_ease-out_both]">4</span>
        </div>
        <div className="motion-safe:animate-[map-enter_600ms_180ms_ease-out_both]">
          <h1 className="display text-[clamp(2rem,5vw,4rem)]">
            <span className="sr-only">404 — </span>Off the map
          </h1>
          <p className="mx-auto mt-4 max-w-[40ch] text-sm leading-relaxed text-cream/80 sm:text-base">
            The page you&rsquo;re looking for has moved or doesn&rsquo;t exist.
          </p>
          <Link
            href="/"
            data-cursor="corners"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-maroon transition-colors hover:bg-gold-bright"
          >
            <ArrowLeft aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
