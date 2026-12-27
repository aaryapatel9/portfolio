"use client";

import { ArrowUpRight, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { portfolio } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { GitHubContributionChart } from "./github-contribution-chart";

/* ------------------------------------------------------------------ */
/* Types — mirror the JSON returned by /api/github and /api/leetcode  */
/* ------------------------------------------------------------------ */

type GithubCell = { date: string; count: number; level: number };
type GithubRow = { cells: GithubCell[] };
type GithubData = {
  username: string;
  totalContributions: number;
  rows: GithubRow[];
  publicRepos?: number;
  followers?: number;
  following?: number;
  stars?: number;
};

type LeetCodeBreakdown = { difficulty: string; count: number; submissions: number };
type LeetCodeData = {
  username: string;
  totalSolved: number;
  totalSubmissions: number;
  submissionsPastYear: number;
  activeDays: number;
  maxStreak: number;
  breakdown: LeetCodeBreakdown[];
  submissionCalendar: Record<string, number>;
};

type HeatCell = { date: string; count: number; level: number };

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const CELL_LEVELS = ["bg-gold/10", "bg-gold/30", "bg-gold/50", "bg-gold/75", "bg-gold"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function levelClass(level: number) {
  return CELL_LEVELS[Math.max(0, Math.min(4, Math.round(level)))];
}

function formatLongDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Groups a LeetCode submission calendar into Sunday-first week columns. */
function buildLeetcodeWeeks(calendar: Record<string, number>): (HeatCell | null)[][] {
  const stamps = Object.keys(calendar)
    .map(Number)
    .filter((value) => Number.isFinite(value));
  const latest = stamps.length ? new Date(Math.max(...stamps) * 1000) : new Date();
  const end = new Date(Date.UTC(latest.getUTCFullYear(), latest.getUTCMonth(), latest.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const counts = new Map<string, number>();
  for (const [timestamp, count] of Object.entries(calendar)) {
    const date = new Date(Number(timestamp) * 1000);
    if (Number.isNaN(date.getTime())) continue;
    counts.set(date.toISOString().slice(0, 10), count);
  }

  const days: { date: string; count: number }[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    days.push({ date: iso, count: counts.get(iso) ?? 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const weekCount = Math.ceil(days.length / 7);
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const entry = days[week * 7 + day];
      if (!entry) return null;
      const level = entry.count === 0 ? 0 : entry.count <= 2 ? 1 : entry.count <= 5 ? 2 : entry.count <= 9 ? 3 : 4;
      return { ...entry, level };
    }),
  );
}

function useActivity<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        return (await response.json()) as T;
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setData(null);
    setError(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);
  return { data, loading, error, retry };
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                      */
/* ------------------------------------------------------------------ */

function Panel({
  children,
  labelledBy,
}: {
  children: React.ReactNode;
  labelledBy: string;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className="rounded-[28px] bg-maroon p-6 text-gold shadow-[0_30px_60px_-38px_rgba(74,10,16,0.55)] sm:p-8 lg:p-10"
    >
      {children}
    </section>
  );
}

function PanelHeader({
  id,
  badge,
  kicker,
  title,
  href,
  linkLabel,
}: {
  id: string;
  badge: React.ReactNode;
  kicker: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold text-maroon">{badge}</span>
        <div>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-gold/55">
            {kicker}
          </p>
          <h3
            id={id}
            className="mt-1 font-display text-[clamp(1.25rem,2vw,1.6rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-gold-bright"
          >
            {title}
          </h3>
        </div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="corners"
        className="group inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse"
      >
        {linkLabel}
        <ArrowUpRight
          aria-hidden
          className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </a>
    </div>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-gold/[0.07] px-5 py-4">
      <p className="font-display text-[clamp(1.8rem,2.8vw,2.5rem)] font-black leading-none tracking-[-0.03em] text-gold-bright">
        {value}
      </p>
      <p className="mt-2 font-mono text-[9.5px] font-medium uppercase leading-[1.5] tracking-[0.17em] text-gold/60">
        {label}
      </p>
    </div>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <div aria-busy="true" className="mt-8 space-y-4">
      <span className="sr-only">Loading {label} activity…</span>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[92px] animate-pulse rounded-2xl bg-gold/[0.07]" />
        ))}
      </div>
      <div className="h-[150px] animate-pulse rounded-2xl bg-gold/[0.05]" />
    </div>
  );
}

function ErrorBlock({
  message,
  profileUrl,
  profileLabel,
  onRetry,
}: {
  message: string;
  profileUrl: string;
  profileLabel: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-ember/40 bg-ember/10 p-6"
    >
      <p className="text-sm leading-relaxed text-gold/85">{message}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-maroon transition-colors hover:bg-gold-bright"
        >
          <RefreshCw aria-hidden className="size-3.5" />
          Try again
        </button>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-gold underline decoration-gold/40 underline-offset-4 transition-colors hover:text-gold-bright"
        >
          {profileLabel}
          <ArrowUpRight aria-hidden className="size-3.5" />
        </a>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-gold/45 lg:hidden">
        Swipe the graph sideways to explore →
      </p>
      <div className="ml-auto flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-gold/55">
        <span className="mr-1">Less</span>
        {CELL_LEVELS.map((tone) => (
          <span key={tone} aria-hidden className={cn("size-[10px] rounded-[2px]", tone)} />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}

function Heatmap({
  weeks,
  unit,
  summary,
}: {
  weeks: (HeatCell | null)[][];
  unit: string;
  summary: string;
}) {
  const weeksCount = weeks.length;
  const labels = useMemo(() => {
    const placed: { week: number; label: string }[] = [];
    let lastMonth = -1;
    let lastPlacedWeek = -10;
    weeks.forEach((week, weekIndex) => {
      const first = week.find((cell): cell is HeatCell => Boolean(cell));
      if (!first) return;
      const month = Number(first.date.slice(5, 7)) - 1;
      if (month !== lastMonth) {
        if (weekIndex - lastPlacedWeek >= 3) {
          placed.push({ week: weekIndex, label: MONTHS[month] });
          lastPlacedWeek = weekIndex;
        }
        lastMonth = month;
      }
    });
    return placed;
  }, [weeks]);

  if (!weeksCount) return null;

  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
      <div className="relative min-w-[680px]" role="img" aria-label={summary}>
        <div className="relative mb-2 h-4" aria-hidden>
          {labels.map((label) => (
            <span
              key={`${label.label}-${label.week}`}
              className="absolute left-0 top-0 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-gold/50"
              style={{ left: `${(label.week / weeksCount) * 100}%` }}
            >
              {label.label}
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="grid gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${weeksCount}, minmax(0, 1fr))`,
            gridTemplateRows: "repeat(7, minmax(0, 1fr))",
            gridAutoFlow: "column",
          }}
        >
          {weeks.map((week, weekIndex) =>
            week.map((cell, dayIndex) =>
              cell ? (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  title={`${cell.count} ${unit} on ${formatLongDate(cell.date)}`}
                  className={cn("aspect-square w-full rounded-[3px]", levelClass(cell.level))}
                />
              ) : (
                <div key={`${weekIndex}-${dayIndex}`} className="aspect-square w-full" />
              ),
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GitHub panel                                                       */
/* ------------------------------------------------------------------ */

function GitHubPanel() {
  const { personal } = portfolio;
  const { data, loading, error, retry } = useActivity<GithubData>("/api/github");

  const last30Days = useMemo(() => {
    if (!data?.rows?.length) return [];
    const byDate = new Map<string, number>();
    for (const row of data.rows) {
      for (const cell of row.cells) {
        if (cell?.date) {
          byDate.set(cell.date, cell.count);
        }
      }
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([date, count]) => ({ date, count }));
  }, [data]);

  const number = (value: number | undefined) =>
    typeof value === "number" ? value.toLocaleString("en-US") : "—";

  return (
    <Panel labelledBy="github-panel-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/60">
            GitHub
          </p>
          <h3
            id="github-panel-title"
            className="mt-1 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-gold-bright"
          >
            Contribution Graph
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {data ? (
            <span className="rounded-full border border-gold/25 bg-gold/[0.06] px-4 py-2 font-mono text-[10.5px] font-medium tracking-[0.06em] text-gold/85">
              {data.totalContributions.toLocaleString("en-US")} contributions in the last year
            </span>
          ) : null}
          <a
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="corners"
            className="group inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse"
          >
            View GitHub
            <ArrowUpRight
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>

      {loading && !data ? <LoadingBlock label="GitHub" /> : null}

      {error && !data ? (
        <ErrorBlock
          message="Live GitHub data couldn’t be loaded right now. The graph is fetched straight from GitHub, so it may be temporarily unavailable."
          profileUrl={personal.github}
          profileLabel="Open GitHub profile"
          onRetry={retry}
        />
      ) : null}

      {data ? (
        <>
          <GitHubContributionChart days={last30Days} />

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile value={number(data.publicRepos)} label="Repos" />
            <StatTile value={number(data.stars)} label="Stars" />
            <StatTile value={number(data.followers)} label="Followers" />
            <StatTile value={number(data.following)} label="Following" />
          </div>
        </>
      ) : null}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* LeetCode panel                                                     */
/* ------------------------------------------------------------------ */

function LeetCodeBadge() {
  return (
    <span aria-hidden className="font-display text-[13px] font-black uppercase leading-none tracking-[-0.04em]">
      LC
    </span>
  );
}

function LeetCodePanel() {
  const { personal } = portfolio;
  const { data, loading, error, retry } = useActivity<LeetCodeData>("/api/leetcode");

  const weeks = useMemo(
    () => (data ? buildLeetcodeWeeks(data.submissionCalendar ?? {}) : []),
    [data],
  );

  const breakdown = useMemo(() => {
    const find = (difficulty: string) =>
      data?.breakdown.find((entry) => entry.difficulty === difficulty)?.count ?? 0;
    return [
      { label: "Easy", value: find("Easy"), bar: "bg-gold/45" },
      { label: "Medium", value: find("Medium"), bar: "bg-gold/80" },
      { label: "Hard", value: find("Hard"), bar: "bg-ember" },
    ];
  }, [data]);

  const format = (value: number | undefined) =>
    typeof value === "number" ? value.toLocaleString("en-US") : "—";

  return (
    <Panel labelledBy="leetcode-panel-title">
      <PanelHeader
        id="leetcode-panel-title"
        badge={<LeetCodeBadge />}
        kicker="LeetCode Practice"
        title={`@${personal.leetcodeUsername}`}
        href={personal.leetcodeUrl}
        linkLabel="View LeetCode"
      />

      {loading && !data ? <LoadingBlock label="LeetCode" /> : null}

      {error && !data ? (
        <ErrorBlock
          message="Live LeetCode stats couldn’t be loaded right now. The numbers are fetched directly from LeetCode, so it may be temporarily unavailable."
          profileUrl={personal.leetcodeUrl}
          profileLabel="Open LeetCode profile"
          onRetry={retry}
        />
      ) : null}

      {data ? (
        <>
          <div className="mt-8 grid gap-6 xl:grid-cols-12 xl:gap-8">
            <div className="xl:col-span-5">
              <div className="h-full rounded-2xl bg-gold/[0.07] p-6">
                <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-gold/60">
                  Problems solved
                </p>
                <p className="mt-3 font-display text-[clamp(3.4rem,6vw,5.25rem)] font-black leading-[0.82] tracking-[-0.04em] text-gold-bright">
                  {format(data.totalSolved)}
                  <span className="ml-2 align-baseline text-[0.24em] font-extrabold tracking-[0.08em] text-gold/55">
                    TOTAL
                  </span>
                </p>
                <div className="mt-6 space-y-4">
                  {breakdown.map((item) => {
                    const width = data.totalSolved
                      ? Math.max((item.value / data.totalSolved) * 100, 2)
                      : 0;
                    return (
                      <div key={item.label}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-gold/70">
                            {item.label}
                          </span>
                          <span className="font-mono text-[12px] font-medium text-gold-bright">
                            {format(item.value)}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gold/10">
                          <div
                            aria-hidden
                            className={cn("h-full rounded-full", item.bar)}
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="xl:col-span-7">
              <div className="grid h-full grid-cols-2 gap-3">
                <StatTile value={format(data.submissionsPastYear)} label="Submissions · 12 mo" />
                <StatTile value={format(data.activeDays)} label="Active days · 12 mo" />
                <StatTile
                  value={typeof data.maxStreak === "number" ? `${data.maxStreak}` : "—"}
                  label="Longest streak · days"
                />
                <StatTile value={format(data.totalSubmissions)} label="Total submissions" />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-gold/60">
                Submission activity · last 12 months
              </p>
              <p className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-gold/60 sm:block">
                {format(data.submissionsPastYear)} submissions
              </p>
            </div>
            <Heatmap
              weeks={weeks}
              unit="submissions"
              summary={`LeetCode submission heatmap for ${personal.leetcodeUsername}: ${data.submissionsPastYear} submissions across ${data.activeDays} active days in the last 12 months.`}
            />
            <Legend />
          </div>
        </>
      ) : null}
    </Panel>
  );
}

export function ActivityPanels() {
  return (
    <div className="mt-[clamp(2.75rem,4.5vw,4rem)] space-y-5 lg:space-y-6">
      <GitHubPanel />
      <LeetCodePanel />
    </div>
  );
}
