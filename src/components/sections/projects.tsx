"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { ProjectArt } from "@/components/art/project-art";
import { CtaButton } from "@/components/ui/cta-button";
import { Reveal } from "@/components/ui/reveal";
import { portfolio } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type Project = (typeof portfolio.projects)[number];

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const imageLeft = index % 2 === 0;

  return (
    <article className="grid gap-y-7 lg:grid-cols-12 lg:items-center lg:gap-x-6">
      {/* cover (custom in-palette illustration) */}
      <Reveal
        className={cn(
          "lg:row-start-1",
          imageLeft
            ? "lg:col-span-5 lg:col-start-1 xl:col-span-4"
            : "lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9",
        )}
      >
        <a
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} on GitHub (opens in a new tab)`}
          data-cursor="corners"
          className="group relative focus-visible:outline-chartreuse motion-safe:transition-[translate,border-color] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 block aspect-[4/5] w-full overflow-hidden rounded-[26px] bg-maroon-card"
        >
          <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] group-focus-visible:scale-[1.045]">
            <ProjectArt variant={project.art} />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-maroon-deep/0 transition-colors duration-500 group-hover:bg-maroon-deep/35 group-focus-visible:bg-maroon-deep/35"
          />
        </a>
      </Reveal>

      {/* copy */}
      <Reveal
        delay={0.1}
        className={cn(
          "flex flex-col items-start lg:row-start-1",
          imageLeft
            ? "lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-7"
            : "lg:col-span-6 lg:col-start-1 xl:col-span-5 xl:col-start-2",
        )}
      >
        <div className="flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.22em] text-gold/65">
          <span>({project.index})</span>
          <span aria-hidden className="h-px w-7 bg-gold/25" />
        </div>

        <h3 className="mt-4 font-editorial text-[clamp(2.1rem,3.6vw,3.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em] text-gold-bright">
          {project.title}
        </h3>

        <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold/65">
          {project.category.join(" • ")}
        </p>

        <p className="mt-5 max-w-[48ch] text-[15px] leading-[1.8] text-copy/90">
          {project.description}
        </p>
        {"detail" in project && (
          <p className="mt-3 max-w-[48ch] text-[15px] leading-[1.8] text-copy/90">
            {project.detail}
          </p>
        )}

        <ul aria-label={`${project.title} highlights`} className="mt-6 space-y-2.5">
          {project.metrics.map((metric) => (
            <li
              key={metric}
              className="flex items-start gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.13em] text-gold-bright"
            >
              <span aria-hidden className="mt-[6px] size-1.5 shrink-0 rotate-45 bg-ember-soft" />
              {metric}
            </li>
          ))}
        </ul>

        <ul aria-label={`${project.title} technologies`} className="mt-6 flex flex-wrap gap-2">
          {project.tech.map((tech) => (
            <li
              key={tech}
              className="rounded-full bg-gold/[0.07] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-copy/80"
            >
              {tech}
            </li>
          ))}
        </ul>

        <a
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="corners"
          className="group/link mt-8 inline-flex items-center gap-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-gold-bright"
        >
          <span>View on GitHub</span>
          <ArrowUpRight
            aria-hidden
            className="size-4 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
          />
          <span className="sr-only">— {project.title} (opens in a new tab)</span>
        </a>
      </Reveal>
    </article>
  );
}

export function Projects() {
  const reduceMotion = useReducedMotion();
  const [showAll, setShowAll] = useState(false);
  const spotlight = portfolio.projects.slice(0, 3);
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative overflow-clip bg-maroon text-gold"
    >
      <div className="section-pad pb-[clamp(4.5rem,8vw,8rem)] pt-[clamp(3.5rem,6vw,6rem)]">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold/60">
              <span aria-hidden className="h-px w-8 bg-gold/30" />
              03 — Featured Work
            </p>
            <h2
              id="projects-heading"
              className="display mt-5 text-[min(10vw,7rem)] text-gold-bright lg:text-[min(6.6vw,7rem)]"
            >
              <span className="block whitespace-nowrap">Selected Work</span>
              <span className="block text-transparent [-webkit-text-stroke:clamp(1px,0.15vw,2px)_var(--color-gold-bright)]">
                Collection
              </span>
            </h2>
          </Reveal>

          <div role="group" aria-label="Project selection" className="flex w-fit shrink-0 rounded-full border border-gold/30 p-1">
            {[false, true].map((all) => (
              <button
                key={String(all)}
                type="button"
                aria-pressed={showAll === all}
                aria-controls="project-list"
                onClick={() => setShowAll(all)}
                className="cursor-pointer rounded-full px-4 py-3 text-[11px] font-bold uppercase tracking-widest transition-colors hover:text-chartreuse focus-visible:outline-chartreuse aria-pressed:bg-gold aria-pressed:text-maroon sm:px-6"
              >
                <span className="relative">
                  {showAll === all && (
                    <motion.span
                      aria-hidden
                      layoutId="project-view-marker"
                      transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-full top-1/2 mr-1.5 -mt-0.75 size-1.5 rounded-full bg-chartreuse ring-1 ring-maroon/60"
                    />
                  )}
                  {all ? `See All (${portfolio.projects.length})` : "Spotlight"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div id="project-list" className="mt-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={showAll ? "all" : "spotlight"}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6, transition: { duration: reduceMotion ? 0 : 0.15 } }}
              transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {showAll ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {portfolio.projects.map((project) => (
                    <a
                      key={project.title}
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="corners"
                      className="group relative focus-visible:outline-chartreuse motion-safe:transition-[translate,border-color] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 flex flex-col overflow-hidden rounded-3xl border border-gold/20 bg-maroon-card p-6 hover:border-chartreuse focus-visible:border-chartreuse"
                    >
                      <div className="flex items-center justify-between gap-3 font-mono text-xs text-gold/70">
                        {project.category.join(" / ")}
                        <ArrowUpRight aria-hidden className="size-5 shrink-0 group-hover:text-chartreuse" />
                      </div>
                      <h3 className="mt-5 font-editorial text-2xl font-black uppercase leading-tight">{project.title}</h3>
                      <p className="mt-3 grow text-sm leading-relaxed text-copy/80">{project.description}</p>
                      <span className="mt-6 text-xs font-bold uppercase tracking-widest text-chartreuse">
                        View on GitHub
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="space-y-[clamp(4.5rem,7.5vw,7.5rem)]">
                  {spotlight.map((project, index) => (
                    <ProjectRow key={project.title} project={project} index={index} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-[clamp(3rem,5vw,4.5rem)] flex justify-end">
          <CtaButton
            href={portfolio.personal.github}
            label="View GitHub Profile"
            className="hover:bg-chartreuse focus-visible:bg-chartreuse"
            magnetic
            icon="up-right"
            external
          />
        </div>
      </div>
    </section>
  );
}




