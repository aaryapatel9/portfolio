"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitMerge,
  GitPullRequest,
  RotateCw,
} from "lucide-react";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.63 22.41c.57.1.78-.25.78-.55v-2.16c-3.19.7-3.86-1.36-3.86-1.36-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.25.73-1.53-2.55-.29-5.23-1.28-5.23-5.67 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.9 10.9 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.4-2.69 5.38-5.25 5.66.41.36.78 1.06.78 2.13v3.16c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

import { CtaButton } from "@/components/ui/cta-button";
import { portfolio } from "@/data/portfolio";
import type { OpenSourcePr, OpenSourceResponse } from "@/lib/open-source";
import { formatIsoDate } from "@/lib/utils";

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: OpenSourceResponse }
  | { status: "error"; message: string };

const EASE = [0.22, 1, 0.36, 1] as const;

function StatusBadge({ status }: { status: OpenSourcePr["status"] }) {
  const isMerged = status === "merged";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white ${isMerged ? "bg-[#8250df]" : "bg-[#1a7f37]"}`}
    >
      {isMerged ? (
        <GitMerge aria-hidden className="size-3 shrink-0" strokeWidth={2.2} />
      ) : (
        <GitPullRequest aria-hidden className="size-3 shrink-0" strokeWidth={2.2} />
      )}
      {isMerged ? "Merged" : "Open"}
    </span>
  );
}

function PrRow({ item }: { item: OpenSourcePr }) {
  const [owner, repo] = item.repo.split("/");
  const displayDate = item.mergedAt ?? item.createdAt;
  const dateLabel = item.mergedAt ? "Merged" : "Opened";

  return (
    <a
      href={item.url}
      data-cursor="corners"
      target="_blank"
      rel="noopener noreferrer"
      className="group -mx-4 grid grid-cols-1 gap-x-6 gap-y-4 rounded-[22px] px-4 py-7 text-panel-ink transition-colors duration-300 hover:bg-maroon hover:text-gold focus-visible:bg-maroon focus-visible:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-gold lg:-mx-6 lg:grid-cols-12 lg:items-start lg:px-6 lg:py-8"
    >
      {/* repo */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:col-span-3 lg:flex-col lg:gap-y-2">
        <span className="inline-flex items-center gap-2 font-editorial text-[1.3rem] font-extrabold uppercase leading-none tracking-[-0.015em]">
          <GitHubIcon className="size-4 shrink-0 opacity-75" />
          {repo}
        </span>
        <span className="font-editorial text-[10px] font-medium uppercase tracking-[0.14em] opacity-65">
          #{item.number} · {owner}
        </span>
      </div>

      {/* title + summary */}
      <div className="lg:col-span-7">
        <h3 className="font-editorial text-[clamp(1.1rem,1.55vw,1.5rem)] font-extrabold uppercase leading-[1.15] tracking-[-0.015em] text-panel-ink transition-colors duration-300 group-hover:text-gold-bright group-focus-visible:text-gold-bright">
          {item.title}
        </h3>
        <p className="mt-2.5 max-w-[68ch] text-[13px] leading-[1.75] text-panel-ink/75 transition-colors duration-300 group-hover:text-gold/75 group-focus-visible:text-gold/75">
          {item.summary}
        </p>
      </div>

      {/* meta */}
      <div className="flex flex-wrap items-center gap-2.5 lg:col-span-2 lg:flex-col lg:items-end lg:gap-3 lg:text-right">
        <time
          dateTime={displayDate}
          title={`${dateLabel} ${formatIsoDate(displayDate)}`}
          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] opacity-70"
        >
          {formatIsoDate(displayDate)}
        </time>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <StatusBadge status={item.status} />
          {item.language ? (
            <span className="rounded-full border border-panel-ink/30 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 group-hover:border-gold/40 group-hover:text-gold group-focus-visible:border-gold/40 group-focus-visible:text-gold">
              {item.language}
            </span>
          ) : null}
        </div>
        <span
          aria-hidden
          className="hidden size-10 items-center justify-center rounded-full border border-panel-ink/35 transition-all duration-300 group-hover:border-gold/40 group-hover:bg-maroon group-hover:text-gold lg:flex"
        >
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>

      <span className="sr-only">
        ({item.status} pull request, opens in a new tab)
      </span>
    </a>
  );
}

function PrSkeletonRow() {
  return (
    <div
      aria-hidden
      className="grid animate-pulse grid-cols-1 gap-x-6 gap-y-4 border-b border-panel-ink/20 py-7 lg:grid-cols-12 lg:items-start lg:py-8"
    >
      <div className="space-y-2.5 lg:col-span-3">
        <div className="h-5 w-36 rounded bg-panel-ink/15" />
        <div className="h-3 w-28 rounded bg-panel-ink/10" />
      </div>
      <div className="space-y-2.5 lg:col-span-7">
        <div className="h-5 w-4/5 rounded bg-panel-ink/15" />
        <div className="h-3.5 w-full rounded bg-panel-ink/10" />
        <div className="h-3.5 w-2/3 rounded bg-panel-ink/10" />
      </div>
      <div className="flex items-center gap-2 lg:col-span-2 lg:flex-col lg:items-end lg:gap-3">
        <div className="h-3 w-20 rounded bg-panel-ink/10" />
        <div className="h-6 w-20 rounded-full bg-panel-ink/15" />
      </div>
    </div>
  );
}

export function OpenSourcePrs() {
  const { openSource, personal } = portfolio;
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [expanded, setExpanded] = useState(false);
  const reduceMotion = useReducedMotion();
  const additionalListId = useId();

  const [retryCount, setRetryCount] = useState(0);

  const handleRetry = useCallback(() => {
    setState({ status: "loading" });
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPrs() {
      try {
        const res = await fetch("/api/open-source", { signal: controller.signal });
        const payload = (await res.json()) as OpenSourceResponse & { error?: string };

        if (!res.ok) {
          throw new Error(payload.error || "Unable to load pull requests right now.");
        }

        setState({ status: "success", data: payload });
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unable to load pull requests from GitHub right now.",
        });
      }
    }

    void fetchPrs();
    return () => controller.abort();
  }, [retryCount]);

  // Deduplicate defensively on the client as well, preserving featured order.
  const { initialPrs, additionalPrs, totalEligible, stats } = useMemo(() => {
    if (state.status !== "success") {
      return {
        initialPrs: [] as OpenSourcePr[],
        additionalPrs: [] as OpenSourcePr[],
        totalEligible: 0,
        stats: [
          { value: "—", label: "Merged PRs" },
          { value: "—", label: "Open PRs" },
          { value: "—", label: "Repositories" },
        ],
      };
    }

    const seen = new Set<string>();
    const unique = (items: OpenSourcePr[]) =>
      items.filter((item) => {
        const key = `${item.repo.toLowerCase()}#${item.number}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    const featured = unique(state.data.featured);
    const additionalPool = unique(state.data.additional);

    // If featured PRs are available, show them first (up to 4). Otherwise fall back to the newest 4.
    const initial = featured.length > 0 ? featured : additionalPool.slice(0, 4);
    const rest =
      featured.length > 0
        ? additionalPool.slice(0, Math.max(0, 10 - initial.length))
        : additionalPool.slice(4, 10);

    return {
      initialPrs: initial,
      additionalPrs: rest,
      totalEligible: state.data.totalEligible,
      stats: [
        { value: String(state.data.mergedCount).padStart(2, "0"), label: "Merged PRs" },
        { value: String(state.data.openCount).padStart(2, "0"), label: "Open PRs" },
        { value: String(state.data.repoCount).padStart(2, "0"), label: "Repositories" },
      ],
    };
  }, [state]);

  const hasMore = additionalPrs.length > 0;
  const showGithubSearchButton = expanded && totalEligible > 10;

  return (
    <>
      {/* header right-side stats & summary */}
      <div className="grid grid-cols-1 gap-y-9 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-panel-ink/65">
            <span aria-hidden className="h-px w-8 bg-panel-ink/40" />
            04 — Open Source
          </p>
          <h2
            id="open-source-heading"
            className="display mt-5 text-[min(10vw,2.45rem)] sm:text-[clamp(2.45rem,5.9vw,6.1rem)] text-panel-ink"
          >
            Open Source
            <br />
            <span className="heading-green-outline">Contributions</span>
          </h2>
        </div>

        <div className="lg:col-span-4">
          <p className="text-[12px] font-semibold uppercase leading-[1.9] tracking-[0.08em] text-panel-ink/80">
            {openSource.summary}
          </p>
          <dl className="mt-7 grid grid-cols-3 gap-2 sm:gap-4 border-t border-panel-ink/20 pt-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-[clamp(2rem,3.1vw,3rem)] font-black leading-none tracking-[-0.03em] text-panel-ink">
                  {state.status === "loading" ? (
                    <span
                      aria-hidden
                      className="inline-block h-[0.85em] w-12 animate-pulse rounded bg-panel-ink/15"
                    />
                  ) : (
                    stat.value
                  )}
                </dd>
                <dd className="mt-2 font-mono text-[9.5px] font-medium uppercase leading-[1.5] tracking-[0.06em] sm:tracking-[0.18em] text-panel-ink/65">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* PR list */}
      <div
        className="mt-[clamp(2.75rem,4.5vw,4rem)] border-t border-panel-ink/20"
        aria-busy={state.status === "loading"}
      >
        {state.status === "loading" ? (
          <div role="status" aria-label="Loading pull requests from GitHub">
            {Array.from({ length: 4 }, (_, index) => (
              <PrSkeletonRow key={index} />
            ))}
          </div>
        ) : state.status === "error" ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-6 border-b border-panel-ink/20 py-10 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-display text-xl font-extrabold uppercase tracking-[-0.015em] text-panel-ink">
                Could not load pull requests
              </p>
              <p className="mt-2 max-w-[58ch] text-[13px] leading-[1.7] text-panel-ink/75">
                {state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-maroon px-6 py-3 font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-gold"
            >
              <RotateCw aria-hidden className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />
              Try Again
            </button>
          </div>
        ) : initialPrs.length === 0 ? (
          <div className="border-b border-panel-ink/20 py-10">
            <p className="font-display text-xl font-extrabold uppercase tracking-[-0.015em] text-panel-ink">
              No pull requests to display yet
            </p>
            <p className="mt-2 max-w-[58ch] text-[13px] leading-[1.7] text-panel-ink/75">
              There are currently no open or merged pull requests matching the configured filters.
            </p>
          </div>
        ) : (
          <>
            {initialPrs.map((item) => (
              <div key={item.id} className="border-b border-panel-ink/20">
                <PrRow item={item} />
              </div>
            ))}

            <AnimatePresence initial={false}>
              {expanded && hasMore ? (
                <motion.div
                  id={additionalListId}
                  key="additional-prs"
                  initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE }}
                  className="-mx-4 overflow-hidden px-4 lg:-mx-6 lg:px-6"
                >
                  {additionalPrs.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.35,
                        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.2),
                        ease: EASE,
                      }}
                      className="border-b border-panel-ink/20"
                    >
                      <PrRow item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* actions */}
      <div className="mt-10 flex flex-wrap items-center justify-end gap-3">
        {state.status === "success" && hasMore ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={additionalListId}
            onClick={() => setExpanded((prev) => !prev)}
            className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-panel-ink/35 bg-transparent px-6 py-3 font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-panel-ink transition-colors duration-300 hover:bg-maroon hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-gold"
          >
            <span>{expanded ? "Show Less" : "See More"}</span>
            {expanded ? (
              <ChevronUp aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            ) : (
              <ChevronDown aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            )}
          </button>
        ) : null}

        {showGithubSearchButton ? (
          <CtaButton
            href={openSource.githubSearchUrl}
            label="See More on GitHub"
            tone="maroon"
            icon="up-right"
            external
          />
        ) : state.status === "error" || (state.status === "success" && initialPrs.length === 0) ? (
          <CtaButton
            href={personal.github}
            label="View GitHub"
            tone="maroon"
            icon="up-right"
            external
          />
        ) : null}
      </div>
    </>
  );
}


