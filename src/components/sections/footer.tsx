import { CopyrightYear } from "@/components/ui/copyright-year";
import { SiInstagram } from "react-icons/si";

import { portfolio } from "@/data/portfolio";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.63 22.41c.57.1.78-.25.78-.55v-2.16c-3.19.7-3.86-1.36-3.86-1.36-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.25.73-1.53-2.55-.29-5.23-1.28-5.23-5.67 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.9 10.9 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.4-2.69 5.38-5.25 5.66.41.36.78 1.06.78 2.13v3.16c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.8 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function MarqueeStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={className}>
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <path d="M20 4v32" />
        <path d="M4 20h32" />
        <path d="M8.7 8.7l22.6 22.6" />
        <path d="M31.3 8.7 8.7 31.3" />
      </g>
    </svg>
  );
}

export function Footer() {
  const { footer, personal } = portfolio;

  const iconLinks = [
    { label: "GitHub", href: personal.github, external: true, icon: <GitHubIcon className="size-4" /> },
    { label: "LinkedIn", href: personal.linkedin, external: true, icon: <LinkedInIcon className="size-4" /> },
    { label: "Instagram", href: personal.instagram, external: true, icon: <SiInstagram aria-hidden className="size-4" /> },
  ];

  return (
    <footer className="bg-maroon text-gold">
      <div>
        <div className="px-[clamp(1.25rem,4vw,4.5rem)] py-[clamp(2.5rem,4.5vw,4.5rem)]">
          <div className="flex flex-col gap-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold/55 sm:flex-row sm:items-center sm:justify-between">
            <p>© <CopyrightYear initialYear={new Date().getFullYear()} /> {personal.name}. All rights reserved.</p>
            <div className="flex items-center gap-3">
              {iconLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  data-cursor="corners"
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="grid size-10 place-items-center rounded-full border border-gold/25 text-gold/80 transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-maroon"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* low-contrast marquee band, echoing the reference footer */}
      <div aria-hidden className="relative overflow-hidden bg-maroon py-4 sm:py-5">
        <div className="animate-marquee-slow flex w-max">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {footer.marquee.map((word) => (
                <span
                  key={word}
                  className="flex items-center gap-7 pr-7 sm:gap-11 sm:pr-11"
                >
                  <span className="whitespace-nowrap font-editorial text-[clamp(2.6rem,6.3vw,6rem)] font-black uppercase leading-none tracking-[-0.04em] text-gold/[0.13]">
                    {word}
                  </span>
                  <MarqueeStar className="size-[clamp(1.4rem,2.8vw,2.6rem)] shrink-0 text-gold/[0.13]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}

