import type { Portfolio } from "@/data/portfolio";

type ArtVariant = Portfolio["projects"][number]["art"];

const GOLD = "#E7ECEB";
const GOLD_BRIGHT = "#E7ECEB";
const MAROON = "#103D32";
const MAROON_DEEP = "#092F27";
const EMBER = "#D97A45";

const PEACH = "#F5A66A";

function EmoSenseArt() {
  // Example response from EmoSense's API documentation, rounded for display.
  const scores = [
    { label: "Gratitude", value: 84.21, color: MAROON },
    { label: "Admiration", value: 12.34, color: EMBER },
  ];
  return (
    <svg viewBox="0 0 640 800" className="size-full" aria-hidden fill={MAROON} fontFamily="var(--font-mono)">
      <rect width="640" height="800" fill={GOLD} />
      <text x="48" y="70" fontSize="19" letterSpacing="3">EMOSENSE / SAMPLE OUTPUT</text>
      <path d="M48 98H592" stroke={MAROON} opacity=".35" />
      <text x="320" y="164" textAnchor="middle" fontFamily="var(--font-sans)" fontWeight="700" fontSize="32">
        “Thanks for helping me today.”
      </text>
      <g transform="translate(320 408)">
        {Array.from({ length: 28 }, (_, i) => (
          <path key={i} transform={`rotate(${(i * 360 / 28).toFixed(3)})`} d="M0 -185v16" stroke={MAROON} strokeWidth="3" />
        ))}
        {scores.map(({ label, value, color }, i) => (
          <g key={label} transform="rotate(-90)" fill="none" strokeWidth="17">
            <circle r={143 - i * 29} stroke={MAROON} opacity=".1" />
            <circle r={143 - i * 29} stroke={color} pathLength="100" strokeDasharray={`${value} 100`} />
          </g>
        ))}
        <text textAnchor="middle" y="-10" fontSize="19" letterSpacing="2">THRESHOLD</text>
        <text textAnchor="middle" y="43" fontFamily="var(--font-display)" fontWeight="900" fontSize="55">50%</text>
      </g>
      {scores.map(({ label, value, color }, i) => (
        <g key={label} transform={`translate(54 ${656 + i * 71})`}>
          <circle cx="12" cy="-9" r="11" fill={color} />
          <text x="42" fontSize="27">{label}</text>
          <text x="532" textAnchor="end" fontSize="28">{value}%</text>
          <path d="M0 22H532" stroke={MAROON} opacity=".24" />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* AutoML — Bayesian optimisation landscape on maroon                 */
/* ------------------------------------------------------------------ */

const AUTOML_POINTS: Array<{ x: number; y: number; r: number; o: number; hot?: boolean }> = [
  { x: 118, y: 188, r: 6, o: 0.55 },
  { x: 182, y: 332, r: 4.5, o: 0.6 },
  { x: 214, y: 134, r: 6.5, o: 0.7, hot: true },
  { x: 92, y: 438, r: 4, o: 0.45 },
  { x: 256, y: 482, r: 5.5, o: 0.55 },
  { x: 298, y: 212, r: 5, o: 0.65 },
  { x: 338, y: 578, r: 4.5, o: 0.5 },
  { x: 406, y: 662, r: 5, o: 0.5 },
  { x: 566, y: 176, r: 6, o: 0.65, hot: true },
  { x: 584, y: 434, r: 4.5, o: 0.5 },
  { x: 540, y: 560, r: 5, o: 0.55 },
  { x: 486, y: 98, r: 4.5, o: 0.6 },
  { x: 232, y: 246, r: 3.5, o: 0.55 },
  { x: 604, y: 306, r: 3.5, o: 0.45 },
  { x: 150, y: 590, r: 4.5, o: 0.45 },
  { x: 376, y: 78, r: 3.5, o: 0.55 },
  { x: 582, y: 662, r: 4.5, o: 0.5, hot: true },
];

function AutoMLArt() {
  return (
    <svg viewBox="0 0 640 800" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="automl-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B5143" />
          <stop offset="55%" stopColor={MAROON} />
          <stop offset="100%" stopColor={MAROON_DEEP} />
        </linearGradient>
        <radialGradient id="automl-glow" cx="62%" cy="37%" r="42%">
          <stop offset="0%" stopColor={GOLD_BRIGHT} stopOpacity="0.2" />
          <stop offset="100%" stopColor={GOLD_BRIGHT} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="800" fill="url(#automl-bg)" />
      <rect width="640" height="800" fill="url(#automl-glow)" />

      {/* faint engineering grid */}
      <g stroke={GOLD} strokeOpacity="0.07" strokeWidth="1">
        {Array.from({ length: 7 }, (_, index) => (
          <line key={`v-${index}`} x1={80 * (index + 1)} y1="0" x2={80 * (index + 1)} y2="800" />
        ))}
        {Array.from({ length: 9 }, (_, index) => (
          <line key={`h-${index}`} x1="0" y1={80 * (index + 1)} x2="640" y2={80 * (index + 1)} />
        ))}
      </g>

      {/* labels */}
      <text x="50" y="68" fill={GOLD} fillOpacity="0.82" fontFamily="var(--font-mono)" fontSize="11" fontWeight={600} letterSpacing="2.2">
        02 / AUTOML
      </text>
      <text x="50" y="90" fill={GOLD} fillOpacity="0.55" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.8">
        BAYESIAN OPTIMIZATION · TPE
      </text>

      {/* contour landscape */}
      <g transform="rotate(-18 398 306)" fill="none">
        <ellipse cx="398" cy="306" rx="310" ry="212" stroke={GOLD} strokeOpacity="0.1" strokeWidth="1.5" />
        <ellipse cx="398" cy="306" rx="252" ry="168" stroke={GOLD} strokeOpacity="0.15" strokeWidth="1.5" />
        <ellipse cx="398" cy="306" rx="194" ry="124" stroke={GOLD} strokeOpacity="0.2" strokeWidth="1.5" />
        <ellipse cx="398" cy="306" rx="138" ry="84" stroke={GOLD} strokeOpacity="0.3" strokeWidth="1.5" />
        <ellipse cx="398" cy="306" rx="84" ry="48" stroke={EMBER} strokeOpacity="0.75" strokeWidth="1.8" />
        <ellipse cx="398" cy="306" rx="38" ry="20" stroke={GOLD_BRIGHT} strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="3 6" />
      </g>

      {/* search path */}
      <path
        d="M 214 134 C 258 156, 286 186, 306 226 S 356 274, 392 300"
        fill="none"
        stroke={GOLD_BRIGHT}
        strokeOpacity="0.6"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 8"
      />

      {/* sampled trials */}
      {AUTOML_POINTS.map((point, index) => (
        <g key={index}>
          {point.hot ? (
            <circle cx={point.x} cy={point.y} r={point.r + 6} fill="none" stroke={EMBER} strokeOpacity="0.7" strokeWidth="1.4" />
          ) : null}
          <circle cx={point.x} cy={point.y} r={point.r} fill={point.hot ? EMBER : GOLD} fillOpacity={point.hot ? 0.95 : point.o} />
        </g>
      ))}

      {/* optimum marker */}
      <circle cx="398" cy="306" r="30" fill={EMBER} fillOpacity="0.2" />
      <circle cx="398" cy="306" r="17" fill="none" stroke={GOLD_BRIGHT} strokeWidth="1.6" />
      <rect x="390" y="298" width="16" height="16" rx="3" transform="rotate(45 398 306)" fill={GOLD_BRIGHT} />

      {/* headline stat */}
      <text x="46" y="602" fill={GOLD_BRIGHT} fontFamily="var(--font-display)" fontWeight={900} fontSize="168" letterSpacing="-6">
        97%
      </text>
      <text x="52" y="636" fill={GOLD} fillOpacity="0.78" fontFamily="var(--font-mono)" fontSize="11" fontWeight={600} letterSpacing="3">
        BEST F1-SCORE
      </text>

      {/* pill facts */}
      <g fontFamily="var(--font-mono)" fontSize="10" fontWeight={600} letterSpacing="1.7" fill={GOLD}>
        <rect x="50" y="698" width="222" height="42" rx="21" fill={GOLD} fillOpacity="0.06" stroke={GOLD} strokeOpacity="0.35" />
        <text x="161" y="724" textAnchor="middle">
          17 ML ALGORITHMS
        </text>
        <rect x="284" y="698" width="242" height="42" rx="21" fill={EMBER} fillOpacity="0.16" stroke={EMBER} strokeOpacity="0.7" />
        <text x="405" y="724" textAnchor="middle" fill={GOLD_BRIGHT}>
          ~75% FEWER TRIALS
        </text>
      </g>

      {/* register marks */}
      <g fill={GOLD} fillOpacity="0.5" fontFamily="var(--font-mono)" fontSize="18">
        <text x="588" y="96">+</text>
        <text x="58" y="500">+</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* CareerLens — job cards under a magnifying lens                      */
/* ------------------------------------------------------------------ */

function CareerlensArt() {
  const rows = [270, 344, 418];
  return (
    <svg viewBox="0 0 640 800" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id="cl-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill={MAROON} />
        </pattern>
      </defs>

      <rect width="640" height="800" fill={GOLD} />
      <rect x="24" y="470" width="200" height="160" fill="url(#cl-dots)" opacity="0.3" />
      <circle cx="640" cy="800" r="170" fill="none" stroke={MAROON} strokeOpacity="0.14" strokeWidth="1.5" />

      {/* labels */}
      <text x="50" y="68" fill={MAROON} fillOpacity="0.8" fontFamily="var(--font-mono)" fontSize="11" fontWeight={600} letterSpacing="2.2">
        03 / CAREERLENS
      </text>
      <text x="50" y="90" fill={MAROON} fillOpacity="0.55" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.8">
        RAG × JOB MARKET INTELLIGENCE
      </text>

      {/* jobs feed card */}
      <g transform="rotate(-7 265 356)">
        <rect x="108" y="174" width="316" height="372" rx="30" fill={MAROON_DEEP} fillOpacity="0.25" transform="translate(8 12)" />
        <rect x="108" y="174" width="316" height="372" rx="30" fill={MAROON} />
        <rect x="138" y="204" width="132" height="16" rx="8" fill={GOLD_BRIGHT} />
        <rect x="138" y="230" width="72" height="9" rx="4.5" fill={GOLD} fillOpacity="0.45" />
        <circle cx="386" cy="214" r="10" fill="none" stroke={GOLD} strokeOpacity="0.5" strokeWidth="1.5" />
        <circle cx="386" cy="214" r="3.5" fill={EMBER} />

        {rows.map((y, index) => (
          <g key={y}>
            <rect x="132" y={y} width="268" height="58" rx="16" fill={GOLD} fillOpacity="0.07" stroke={GOLD} strokeOpacity="0.18" />
            <rect x="148" y={y + 13} width={index === 1 ? 122 : 104} height="12" rx="6" fill={GOLD_BRIGHT} fillOpacity="0.92" />
            <rect x="148" y={y + 34} width={index === 2 ? 74 : 62} height="8" rx="4" fill={GOLD} fillOpacity="0.45" />
            <rect x="322" y={y + 18} width="58" height="22" rx="11" fill={index === 1 ? GOLD : EMBER} />
            <rect x="334" y={y + 26} width="34" height="6" rx="3" fill={index === 1 ? MAROON : MAROON_DEEP} fillOpacity="0.85" />
          </g>
        ))}

        <rect x="138" y="498" width="176" height="9" rx="4.5" fill={GOLD} fillOpacity="0.3" />
        <rect x="138" y="516" width="112" height="9" rx="4.5" fill={GOLD} fillOpacity="0.18" />
      </g>

      {/* magnifying lens with RAG chat bubble */}
      <line x1="556" y1="332" x2="618" y2="398" stroke={MAROON_DEEP} strokeWidth="20" strokeLinecap="round" />
      <line x1="556" y1="332" x2="618" y2="398" stroke={EMBER} strokeWidth="9" strokeLinecap="round" />
      <circle cx="470" cy="238" r="122" fill={MAROON} fillOpacity="0.22" transform="translate(8 12)" />
      <circle cx="470" cy="238" r="122" fill={EMBER} stroke={MAROON_DEEP} strokeWidth="11" />
      <circle cx="470" cy="238" r="100" fill="none" stroke={GOLD_BRIGHT} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="3 9" strokeLinecap="round" />
      <g>
        <path
          d="M428 206h84a20 20 0 0 1 20 20v32a20 20 0 0 1-20 20h-40l-24 22v-22h-20a20 20 0 0 1-20-20v-32a20 20 0 0 1 20-20Z"
          fill={MAROON}
        />
        <circle cx="448" cy="242" r="5" fill={GOLD_BRIGHT} />
        <circle cx="470" cy="242" r="5" fill={GOLD_BRIGHT} />
        <circle cx="492" cy="242" r="5" fill={GOLD_BRIGHT} />
      </g>

      {/* trend chart card */}
      <rect x="356" y="520" width="236" height="118" rx="20" fill={MAROON} />
      <text x="378" y="547" fill={GOLD} fillOpacity="0.62" fontFamily="var(--font-mono)" fontSize="8" fontWeight={600} letterSpacing="1.8">
        HIRING TREND
      </text>
      <polyline
        points="380,614 408,592 436,602 466,570 496,580 530,552 566,558"
        fill="none"
        stroke={GOLD_BRIGHT}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="566" cy="558" r="5" fill={EMBER} stroke={GOLD_BRIGHT} strokeWidth="2" />
      <circle cx="380" cy="614" r="3.5" fill={GOLD} fillOpacity="0.7" />

      {/* stat */}
      <text x="46" y="748" fill={MAROON} fontFamily="var(--font-display)" fontWeight={900} fontSize="136" letterSpacing="-6">
        10K+
      </text>
      <text x="52" y="778" fill={MAROON} fillOpacity="0.7" fontFamily="var(--font-mono)" fontSize="10" fontWeight={600} letterSpacing="2.4">
        JOB RECORDS ANALYSED
      </text>

      {/* register marks */}
      <g fill={MAROON} fillOpacity="0.5" fontFamily="var(--font-mono)" fontSize="18">
        <text x="604" y="150">+</text>
        <text x="56" y="470">+</text>
      </g>
    </svg>
  );
}

function EdgeSiftArt() {
  return (
    <svg viewBox="0 0 640 800" className="size-full" aria-hidden fontFamily="var(--font-mono)" fill={GOLD}>
      <rect width="640" height="800" fill={MAROON_DEEP} />
      <text x="48" y="70" fontSize="19" letterSpacing="3">EDGESIFT / FAILURE REDUCTION</text>
      <path d="M48 98H592" stroke={GOLD} opacity=".35" />
      <text x="48" y="156" fontSize="19" letterSpacing="3" opacity=".75">ORIGINAL PROMPT</text>
      <text x="48" y="207" fontSize="31">
        Please remove the word
        <tspan x="48" dy="41" fill="var(--color-chartreuse)">purple</tspan> from this example.
      </text>
      {[11, 9, 7, 5, 3, 1].map((count, row) => (
        <g key={count} transform={`translate(320 ${300 + row * 48})`}>
          {Array.from({ length: count }, (_, col) => {
            const offset = col - Math.floor(count / 2);
            return (
              <rect key={col} x={offset * 46 - 19} width="38" height="33" rx="5"
                fill={offset === 0 ? "var(--color-chartreuse)" : GOLD}
                opacity={offset === 0 ? 1 : 0.2 + row * 0.1} />
            );
          })}
        </g>
      ))}
      <path d="M320 578v31m-9-9 9 9 9-9" stroke={GOLD} strokeWidth="2" fill="none" />
      <text x="320" y="668" textAnchor="middle" fontSize="51" fill="var(--color-chartreuse)">purple</text>
      <text x="320" y="737" textAnchor="middle" fontSize="22" fill={PEACH}>Mock echo · Excludes “purple” fails</text>
    </svg>
  );
}

function DiffProofArt() {
  return (
    <svg viewBox="0 0 640 800" className="size-full" aria-hidden fill={MAROON} fontFamily="var(--font-mono)">
      <rect width="640" height="800" fill={GOLD} />
      <text x="48" y="70" fontSize="19" letterSpacing="3">DIFFPROOF / PR REVIEW</text>
      <path d="M48 98H592" stroke={MAROON} opacity=".35" />
      <rect x="46" y="144" width="548" height="334" rx="24" fill={MAROON} />
      <g fill={GOLD}>
        <text x="82" y="205" fontSize="19" letterSpacing="3">PULL REQUEST CLAIM</text>
        <text x="78" y="282" fontSize="46" fontFamily="var(--font-display)" fontWeight="900">“All CI checks</text>
        <text x="78" y="333" fontSize="46" fontFamily="var(--font-display)" fontWeight="900">passed”</text>
        <path d="M82 375H558" stroke={GOLD} opacity=".25" />
        <circle cx="98" cy="425" r="17" fill={PEACH} />
        <path d="M91 418l14 14m0-14-14 14" stroke={MAROON} strokeWidth="4" />
        <text x="135" y="433" fontSize="24">E004 · Failed CI check</text>
      </g>
      <path d="M97 478v80h37" stroke={EMBER} strokeWidth="3" fill="none" />
      <text x="155" y="565" fontSize="20" letterSpacing="4">VERDICT</text>
      <text x="47" y="654" fontFamily="var(--font-display)" fontSize="58" fontWeight="900" letterSpacing="-2">CONTRADICTED</text>
      <text x="50" y="721" fontSize="23">One failed check disproves “all”.</text>
    </svg>
  );
}

export function ProjectArt({ variant }: { variant: ArtVariant }) {
  if (variant === "edgesift") return <EdgeSiftArt />;
  if (variant === "diffproof") return <DiffProofArt />;
  if (variant === "emosense") return <EmoSenseArt />;
  if (variant === "automl") return <AutoMLArt />;
  if (variant === "careerlens") return <CareerlensArt />;
  return null;
}

