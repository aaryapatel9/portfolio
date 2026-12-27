import { Asterisk } from "lucide-react";

import { Reveal } from "@/components/ui/reveal";
import { portfolio } from "@/data/portfolio";
import { cn } from "@/lib/utils";

function CornerArcs({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden
      className={cn("pointer-events-none absolute -right-10 -top-10 size-52", className)}
    >
      <circle cx="200" cy="0" r="70" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="200" cy="0" r="120" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="200"
        cy="0"
        r="170"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Education() {
  const { education } = portfolio;
  const { items, record } = education;

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative overflow-clip bg-maroon text-gold"
    >
      <div className="section-pad section-y">
        {/* heading + intro */}
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-gold/60">
            <span aria-hidden className="h-px w-8 bg-gold/30" />
            05 — Education
          </p>
          <h2
            id="education-heading"
            className="display mt-5 text-[clamp(1.8rem,5.4vw,5.75rem)] text-gold-bright"
          >
            {education.heading}
          </h2>
          <p className="mt-6 text-[12px] font-semibold uppercase leading-[1.9] tracking-[0.085em] text-copy/75">
            {education.intro}
          </p>
        </Reveal>

        {/* credential cards + academic record */}
        <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:gap-6">
          {items.map((item, index) => {
            const isGold = item.highlight;
            return (
              <Reveal
                key={item.title}
                delay={index * 0.06}
                className={isGold ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <article
                  className={cn(
                    "relative flex h-full min-h-[330px] flex-col overflow-hidden rounded-[26px] p-7 sm:p-9",
                    isGold ? "bg-gold text-maroon" : "bg-maroon-card text-gold",
                  )}
                >
                  {isGold ? <CornerArcs className="text-maroon/15" /> : null}
                  <div className="relative flex items-start justify-between gap-4">
                    <span
                      className={cn(
                        "select-none font-display text-[clamp(4rem,7vw,6.25rem)] font-black uppercase leading-[0.85] tracking-[-0.05em]",
                        isGold ? "outline-text-maroon" : "outline-text-gold",
                      )}
                    >
                      {item.tag}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1 grid size-10 shrink-0 place-items-center rounded-full",
                        isGold ? "border border-maroon/30 text-maroon" : "text-gold-bright",
                      )}
                    >
                      <Asterisk className="size-4" strokeWidth={1.8} />
                    </span>
                  </div>
                  <div className="relative mt-auto pt-12">
                    <h3
                      className={cn(
                        "font-display text-[clamp(1.5rem,2.4vw,2.15rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.02em]",
                        isGold ? "text-maroon" : "text-gold-bright",
                      )}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em]",
                        isGold ? "text-maroon/70" : "text-gold/65",
                      )}
                    >
                      {item.place}
                    </p>
                    <p
                      className={cn(
                        "mt-4 max-w-[54ch] text-[11.5px] font-semibold uppercase leading-[1.85] tracking-[0.075em]",
                        isGold ? "text-maroon/80" : "text-copy/75",
                      )}
                    >
                      {item.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}

          {/* degree */}
          <Reveal className="lg:col-span-7">
            <article className="relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[26px] bg-maroon-card p-7 text-gold sm:p-9">
              <CornerArcs className="text-gold/10" />
              <span className="outline-text-gold relative block select-none font-display text-[clamp(4rem,7vw,6.25rem)] font-black uppercase leading-[0.85] tracking-[-0.05em]">
                {record.tag}
              </span>
              <div className="relative mt-auto pt-12">
                <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.15rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.02em] text-gold-bright">
                  {record.title}
                </h3>
                <p className="mt-4 max-w-[56ch] text-[11.5px] font-semibold uppercase leading-[1.85] tracking-[0.075em] text-copy/75">
                  {record.text}
                </p>
              </div>
            </article>
          </Reveal>

          {/* CGPA tile */}
          <Reveal className="lg:col-span-5" delay={0.08}>
            <article className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-[26px] bg-gold p-7 text-maroon sm:p-9">
              <CornerArcs className="text-maroon/15" />
              <div className="relative flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-maroon/70">
                  Academic record
                </span>
                <span
                  aria-hidden
                  className="grid size-10 place-items-center rounded-full border border-maroon/30 text-maroon"
                >
                  <Asterisk className="size-4" strokeWidth={1.8} />
                </span>
              </div>
              <div className="relative mt-auto pt-12">
                <p className="font-display text-[clamp(4.2rem,7.4vw,7.25rem)] font-black leading-[0.8] tracking-[-0.05em] text-maroon">
                  {record.cgpa}
                  <span className="ml-1.5 align-baseline text-[0.27em] font-extrabold tracking-[-0.01em] text-maroon/65">
                    / {record.cgpaMax}
                  </span>
                </p>
                <p className="mt-5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-maroon/70">
                  CGPA · B.Tech AI/ML
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

