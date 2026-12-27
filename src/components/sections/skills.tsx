import { SkillsArt } from "@/components/art/skills-art";
import { Reveal } from "@/components/ui/reveal";
import { portfolio } from "@/data/portfolio";

export function Skills() {
  const { skillAreas } = portfolio;

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-clip bg-maroon text-gold"
    >
      <div className="section-pad section-y">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-gold/60">
            <span aria-hidden className="h-px w-8 bg-gold/30" />
            02 — Skills &amp; Capabilities
          </p>
          <h2
            id="skills-heading"
            className="display mt-5 text-[clamp(1.85rem,6.2vw,6.25rem)] text-gold-bright"
          >
            Skills &amp; Capabilities
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-y-10 lg:mt-14 lg:grid-cols-12 lg:items-stretch lg:gap-x-10">
          <Reveal className="flex justify-center lg:col-span-5 lg:justify-start">
            <SkillsArt />
          </Reveal>

          <div className="flex flex-col justify-between gap-7 lg:col-span-7 lg:gap-8">
            {skillAreas.map((area, index) => (
              <Reveal key={area.title} delay={index * 0.04}>
                <article
                  className={
                    index === 0 ? "pt-0" : "border-t border-gold/15 pt-7 lg:pt-8"
                  }
                >
                  <div className="flex items-start justify-between gap-5">
                    <h3 className="font-editorial text-[clamp(1.45rem,2.2vw,2.05rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-gold-bright">
                      {area.title}
                    </h3>
                    <div
                      role="img"
                      aria-label={`Proficiency: ${area.level} out of 5`}
                      className="flex shrink-0 gap-1.5 pt-1.5"
                    >
                      {Array.from({ length: 5 }, (_, dot) => (
                        <span
                          key={dot}
                          aria-hidden
                          className={
                            dot < area.level
                              ? "size-2.5 bg-gold-bright"
                              : "size-2.5 bg-gold/20"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <ul
                    aria-label={`${area.title} tools`}
                    className="mt-4 flex flex-wrap gap-2.5"
                  >
                    {area.tools.map((tool) => (
                      <li
                        key={tool}
                        className="group relative overflow-hidden rounded-full border border-gold/25 bg-gold/[0.04] px-3.5 py-1.5 font-mono text-[12.5px] uppercase tracking-[0.1em] text-gold/90 transition-colors duration-300 hover:border-gold-bright hover:text-maroon"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-0 translate-y-[calc(100%+2px)] bg-gold-bright transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                        />
                        <span className="relative z-10">{tool}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
