"use client";

import { useMemo, useState } from "react";

type DayPoint = {
  date: string;
  count: number;
};

type PlotPoint = DayPoint & {
  x: number;
  y: number;
  dayLabel: string;
};

const SVG_WIDTH = 920;
const SVG_HEIGHT = 290;
const PAD_LEFT = 58;
const PAD_RIGHT = 24;
const PAD_TOP = 26;
const PAD_BOTTOM = 54;

const PLOT_W = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

function formatShortDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Generates a monotone cubic Hermite spline SVG path so the curve stays smooth
 * and never overshoots below zero between daily contribution counts.
 */
function buildMonotonePath(points: PlotPoint[]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x} ${points[0].y}`;

  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(points[i + 1].x - points[i].x);
    dy.push(points[i + 1].y - points[i].y);
    slopes.push(dx[i] !== 0 ? dy[i] / dx[i] : 0);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  // Fritsch-Carlson limiting to prevent overshoot
  for (let i = 0; i < n - 1; i += 1) {
    if (slopes[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slopes[i];
      const b = tangents[i + 1] / slopes[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        tangents[i] = t * a * slopes[i];
        tangents[i + 1] = t * b * slopes[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const h = dx[i] / 3;
    const cp1x = points[i].x + h;
    const cp1y = points[i].y + tangents[i] * h;
    const cp2x = points[i + 1].x - h;
    const cp2y = points[i + 1].y - tangents[i + 1] * h;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }

  return d;
}

function computeYTicks(maxValue: number): { max: number; ticks: number[] } {
  const safeMax = Math.max(maxValue, 4);
  const rawStep = safeMax / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  const niceStep =
    normalized <= 1 ? magnitude : normalized <= 2 ? 2 * magnitude : normalized <= 5 ? 5 * magnitude : 10 * magnitude;
  const step = Math.max(1, Math.round(niceStep));
  const top = Math.ceil(safeMax / step) * step;

  const ticks: number[] = [];
  for (let v = 0; v <= top; v += step) {
    ticks.push(v);
  }
  return { max: top, ticks };
}

export function GitHubContributionChart({ days }: { days: DayPoint[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { points, linePath, areaPath, yTicks, last30Total } = useMemo(() => {
    const total = days.reduce((sum, day) => sum + day.count, 0);
    const maxCount = Math.max(...days.map((day) => day.count), 0);
    const { max, ticks } = computeYTicks(maxCount);

    const stepX = days.length > 1 ? PLOT_W / (days.length - 1) : 0;
    const mapped: PlotPoint[] = days.map((day, index) => {
      const x = PAD_LEFT + index * stepX;
      const y = PAD_TOP + PLOT_H - (day.count / max) * PLOT_H;
      const dayLabel = String(Number(day.date.slice(8, 10)));
      return { ...day, x, y, dayLabel };
    });

    const line = buildMonotonePath(mapped);
    const baseY = (PAD_TOP + PLOT_H).toFixed(2);
    const area =
      mapped.length > 1
        ? `${line} L ${mapped[mapped.length - 1].x.toFixed(2)} ${baseY} L ${mapped[0].x.toFixed(2)} ${baseY} Z`
        : "";

    return {
      points: mapped,
      linePath: line,
      areaPath: area,
      yTicks: { max, ticks },
      last30Total: total,
    };
  }, [days]);

  if (days.length === 0) return null;

  const activePoint = activeIndex !== null ? points[activeIndex] : null;
  const baselineY = PAD_TOP + PLOT_H;

  return (
    <div className="mt-8">
      {/* subtle active point readout bar (prevents layout jump) */}
      <div className="mb-3 flex min-h-6 items-center justify-end">
        {activePoint ? (
          <p className="rounded-full border border-gold/30 bg-gold/[0.08] px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.06em] text-gold-bright">
            {activePoint.count} {activePoint.count === 1 ? "contribution" : "contributions"} on{" "}
            {formatShortDate(activePoint.date)}
          </p>
        ) : (
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold/45">
            Hover a point to inspect daily activity
          </p>
        )}
      </div>

      <div className="-mx-1 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
        <div className="min-w-[640px]">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            role="img"
            aria-label={`GitHub daily contributions over the last ${days.length} days: ${last30Total} total contributions.`}
            className="h-auto w-full select-none overflow-visible"
            onMouseLeave={() => setActiveIndex(null)}
          >
            {/* Horizontal dashed gridlines & Y ticks */}
            {yTicks.ticks.map((tick) => {
              const y = PAD_TOP + PLOT_H - (tick / yTicks.max) * PLOT_H;
              return (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={SVG_WIDTH - PAD_RIGHT}
                    y2={y}
                    stroke="rgba(231, 236, 235, 0.16)"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : "3 4"}
                  />
                  <text
                    x={PAD_LEFT - 12}
                    y={y + 4}
                    textAnchor="end"
                    fill="rgba(231, 236, 235, 0.6)"
                    className="font-mono text-[10.5px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Y-axis label */}
            <text
              x={16}
              y={PAD_TOP + PLOT_H / 2}
              textAnchor="middle"
              transform={`rotate(-90 16 ${PAD_TOP + PLOT_H / 2})`}
              fill="rgba(231, 236, 235, 0.65)"
              className="font-mono text-[10.5px] uppercase tracking-[0.16em]"
            >
              Contributions
            </text>

            {/* Area fill under curve */}
            {areaPath ? <path d={areaPath} fill="rgba(231, 236, 235, 0.10)" /> : null}

            {/* Curve line */}
            <path
              d={linePath}
              fill="none"
              stroke="#E7ECEB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Vertical hover guide */}
            {activePoint ? (
              <line
                x1={activePoint.x}
                y1={PAD_TOP}
                x2={activePoint.x}
                y2={baselineY}
                stroke="rgba(231, 236, 235, 0.35)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
            ) : null}

            {/* Data points & X-axis day labels */}
            {points.map((point, index) => {
              const isActive = index === activeIndex;
              return (
                <g
                  key={point.date}
                  tabIndex={0}
                  role="button"
                  aria-label={`${point.count} ${point.count === 1 ? "contribution" : "contributions"} on ${formatShortDate(point.date)}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  className="cursor-pointer outline-none"
                >
                  {/* Generous hover target */}
                  <rect
                    x={point.x - 14}
                    y={PAD_TOP}
                    width="28"
                    height={PLOT_H + 28}
                    fill="transparent"
                  />

                  {isActive ? (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="10"
                      fill="rgba(231, 236, 235, 0.18)"
                      stroke="rgba(231, 236, 235, 0.55)"
                      strokeWidth="1"
                    />
                  ) : null}

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isActive ? 5 : 3.5}
                    fill="#E7ECEB"
                    stroke="#103D32"
                    strokeWidth="1.25"
                    className="transition-all duration-150"
                  />

                  <text
                    x={point.x}
                    y={baselineY + 20}
                    textAnchor="middle"
                    fill={isActive ? "#E7ECEB" : "rgba(231, 236, 235, 0.58)"}
                    className="font-mono text-[10px] transition-colors duration-150"
                  >
                    {point.dayLabel}
                  </text>
                </g>
              );
            })}

            {/* X-axis label */}
            <text
              x={PAD_LEFT + PLOT_W / 2}
              y={SVG_HEIGHT - 8}
              textAnchor="middle"
              fill="rgba(231, 236, 235, 0.65)"
              className="font-mono text-[10.5px] uppercase tracking-[0.16em]"
            >
              Days
            </text>
          </svg>
        </div>
      </div>

      <p className="mt-2 text-right font-mono text-[10.5px] font-medium tracking-[0.06em] text-gold/75">
        {last30Total.toLocaleString("en-US")} contributions in the last {days.length} days
      </p>
    </div>
  );
}
