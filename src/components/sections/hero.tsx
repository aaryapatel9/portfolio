import { ArrowDown } from "lucide-react";

import { HeroName } from "@/components/ui/hero-name";
import { ResumeButton } from "@/components/ui/resume-button";
import { CtaButton } from "@/components/ui/cta-button";
import { TypingText } from "@/components/ui/typing-text";
import { portfolio } from "@/data/portfolio";

/**
 * Hero laid out like the original portfolio: an oversized left-aligned name
 * with both lines filled in the same warm off-white and stretched to equal
 * width, then role + summary on the
 * left with the Resume and scroll actions beside them. Purely typographic — no
 * portrait or emblem.
 */
export function Hero() {
  const { personal, hero } = portfolio;

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative overflow-clip bg-maroon text-gold"
    >
      {/* faint concentric arcs — texture only, keeps the focus on the type */}
      <svg
        aria-hidden
        viewBox="0 0 800 800"
        fill="none"
        className="pointer-events-none absolute -bottom-[24rem] -right-[20rem] hidden size-[52rem] text-gold/[0.07] lg:block"
      >
        <circle cx="400" cy="400" r="150" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="400" cy="400" r="260" stroke="currentColor" strokeWidth="1.5" />
        <circle
          cx="400"
          cy="400"
          r="370"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
      </svg>

      <div className="section-pad relative flex flex-col justify-center pb-[clamp(3.25rem,5.5vw,5.5rem)] pt-[clamp(2.25rem,4vw,4rem)] lg:min-h-[calc(100svh-96px)]">
        <p className="inline-flex w-fit flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full bg-gold/[0.08] px-4 py-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-copy/80">
          <span aria-hidden className="animate-pulse-soft size-1.5 rounded-full bg-gold-bright" />
          {hero.availability}
        </p>

        <HeroName />

        <div className="mt-8 grid gap-8 sm:mt-11 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end lg:gap-10">
          <div>
            <p className="text-[clamp(1.15rem,1.9vw,1.6rem)] font-semibold leading-tight text-copy/75">
              {hero.rolePrefix}{" "}
              <TypingText texts={hero.rotatingTitles} className="text-chartreuse" />
            </p>
            <p className="mt-5 max-w-[36rem] text-base leading-[1.85] text-copy/90">
              {personal.summary}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 pb-1 lg:justify-self-start">
            <div className="flex flex-col-reverse items-start gap-3 min-[420px]:flex-row min-[420px]:items-center">
              <CtaButton href="#projects" label="View my work" className="hover:bg-chartreuse focus-visible:bg-chartreuse" magnetic />
              <ResumeButton href={personal.resumeUrl} />
            </div>
            <a
              href="#about"
              className="group inline-flex items-center gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold/65 transition-colors duration-300 hover:text-gold-bright"
            >
              <span
                aria-hidden
                className="hidden h-px w-10 bg-gold/35 transition-all duration-300 group-hover:w-14 group-hover:bg-gold-bright sm:inline-block"
              />
              {hero.scrollText}
              <ArrowDown aria-hidden className="size-3.5 animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}





