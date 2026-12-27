import { FaAws } from "react-icons/fa6";
import {
  SiDocker, SiFastapi, SiHuggingface, SiKeras, SiLangchain, SiNextdotjs,
  SiPostgresql, SiPython, SiPytorch, SiReact, SiRedis, SiScikitlearn,
  SiStreamlit, SiTensorflow, SiTypescript,
} from "react-icons/si";
import { portfolio } from "@/data/portfolio";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";

const logos = {
  Python: SiPython,
  PyTorch: SiPytorch,
  TensorFlow: SiTensorflow,
  Keras: SiKeras,
  "Scikit-learn": SiScikitlearn,
  "Hugging Face": SiHuggingface,
  LangChain: SiLangchain,
  FastAPI: SiFastapi,
  PostgreSQL: SiPostgresql,
  Docker: SiDocker,
  AWS: FaAws,
  React: SiReact,
  "Next.js": SiNextdotjs,
  TypeScript: SiTypescript,
  Redis: SiRedis,
  Streamlit: SiStreamlit,
};

function TickerGroup({ ariaHidden = false }: { ariaHidden?: boolean }) {
  const { ticker } = portfolio.about;
  return (
    <ul
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-9 pr-9 sm:gap-12 sm:pr-12"
    >
      {ticker.map((name) => {
        const Logo = logos[name];
        return (
          <li key={name} className="flex items-center gap-2.5 whitespace-nowrap">
            <Logo aria-hidden className="size-6 shrink-0 text-panel-ink" />
            <span className="font-editorial text-[clamp(1rem,1.35vw,1.3rem)] font-bold tracking-[-0.01em] text-panel-ink/85">
              {name}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * About section built on the original portfolio's architecture: a profile
 * card (name, title, story) on one side and a 2×2 grid of count-up stat cards
 * on the other, followed by the toolkit marquee band.
 */
export function About() {
  const { heading } = portfolio.about;
  const { personal, stats } = portfolio;

  return (
    <section id="about" aria-labelledby="about-heading" className="relative overflow-clip bg-panel text-panel-ink">
      <div className="section-pad pb-[clamp(2.75rem,4.5vw,4.5rem)] pt-[clamp(4rem,7.2vw,7.5rem)]">
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3 text-panel-ink/65">
            <span aria-hidden className="h-px w-8 bg-panel-ink/40" />
            01 — About
          </p>
          <h2
            id="about-heading"
            className="display text-[clamp(3.3rem,8.6vw,8.75rem)] text-panel-ink"
          >
            {heading}
          </h2>
        </Reveal>

        {/* profile card + stat cards, same split as the old portfolio */}
        <div className="mt-[clamp(2.5rem,4vw,4rem)] grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:gap-6">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-[28px] bg-maroon p-7 text-gold shadow-[0_36px_80px_-48px_rgba(74,10,16,0.75)] sm:p-9 lg:p-10">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-gold/60">
                Profile
              </p>
              <h3 className="mt-5 font-display text-[clamp(2rem,2.8vw,2.6rem)] font-black uppercase leading-none tracking-[-0.02em] text-gold-bright">
                {personal.name}
              </h3>
              <p className="mt-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-chartreuse">
                {personal.title}
              </p>
              <p className="mt-6 text-[15px] leading-[1.85] text-copy/90 sm:text-base">
                {personal.story}
              </p>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
            {stats.map((stat, index) => {
              const num = parseInt(stat.value, 10);
              const suffix = stat.value.replace(/[\d]/g, "");
              return (
                <Reveal key={stat.label} delay={0.05 + index * 0.07} className="h-full">
                  <div className="flex h-full flex-col rounded-[24px] bg-maroon p-6 text-gold sm:p-7">
                    <p className="font-display text-[clamp(2.6rem,3.8vw,3.5rem)] font-black leading-none tracking-[-0.03em] text-gold-bright">
                      <CountUp value={num} suffix={suffix} />
                    </p>
                    <h3 className="mt-4 font-display text-[clamp(1.05rem,1.3vw,1.2rem)] font-extrabold uppercase leading-tight tracking-[-0.01em] text-gold">
                      {stat.label}
                    </h3>
                    <p className="mt-2 text-[12px] font-medium leading-[1.7] text-gold/60">
                      {stat.detail}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* toolkit marquee, replacing the client-logo row from the reference */}
      <div className="relative overflow-hidden border-y border-panel-ink/15 py-5 sm:py-6">
        <div className="mask-fade-x flex overflow-hidden">
          <div className="animate-marquee-slow flex w-max hover:[animation-play-state:paused]">
            <TickerGroup />
            <TickerGroup ariaHidden />
          </div>
        </div>
      </div>
    </section>
  );
}



