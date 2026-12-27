import { ArrowUpRight } from "lucide-react";

/**
 * Gold typographic poster that balances the Skills copy. Decorative, so it is
 * hidden from assistive tech — every technology named here also appears in the
 * lists beside it.
 */
export function SkillsArt() {
  return (
    <div
      aria-hidden
      className="relative flex w-full max-w-[560px] select-none flex-col overflow-hidden rounded-[28px] bg-gold p-6 text-maroon sm:p-8 lg:h-full lg:max-w-none"
    >
      {/* concentric ambition arcs */}
      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="pointer-events-none absolute -bottom-28 -right-28 size-[108%] text-maroon"
      >
        <circle cx="420" cy="420" r="340" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
        <circle cx="420" cy="420" r="268" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
        <circle
          cx="420"
          cy="420"
          r="196"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        <circle cx="420" cy="420" r="124" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
      </svg>

      <div className="relative flex items-start justify-between">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-maroon/70">
          Capability Index
        </span>
        <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-maroon/70 sm:block">
          04 / Focus Areas
        </span>
      </div>

      <p className="relative mt-auto pt-10 font-editorial text-[clamp(3rem,10vw,4.25rem)] font-black uppercase leading-[0.84] tracking-[-0.045em] lg:pt-8 lg:text-[clamp(3rem,4.5vw,4.5rem)]">
        Build.
        <br />
        <span className="outline-text-maroon">Train.</span>
        <br />
        Ship.
      </p>

      <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-maroon/20 pt-4">
        <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-maroon/75">
          From raw data to deployment
        </span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-maroon/40">
          <ArrowUpRight className="size-3.5" strokeWidth={1.8} />
        </span>
      </div>
    </div>
  );
}
