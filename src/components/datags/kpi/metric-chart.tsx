/*
  One chart per metric, chosen for what the metric measures (bklit charts):

    Adjusted revenue        → Bar chart          quarterly sales, growth as rising bars, against the pace the
                                                 yearly target needs
    Growth on track         → Line + Projection   actual run-rate, then the path needed to stay on track
    Margins                 → Line + Reference    % over time with the ≥60% target zone
    Safety margin           → Profit/Loss line    crosses zero, so segments are sign-coloured
    Burn                    → Bar chart           quarterly EBITDA, loss quarters below zero
    Cash conversion         → Area + Reference    days falling toward the ≤30-day target zone
    Customer concentration  → Ring chart          share of revenue from the biggest customers, the 40% limit
                                                 ticked on the ring

  Revenue & Financial Health keeps its targets on purpose (decided Dec 2026); the observation-only rule below
  is for Talent Pool.

  Talent Pool's metrics are observations: no target zones, target lines or good-or-bad colour. Where a peer
  comparison helps, the cohort median is a thin grey dashed line, a reference and nothing more. What the numbers
  suggest goes in text under the chart (metric notes) or in the KPI page's cards.

    Founder fit             → Skills list        every skill the company needs with the founders' years in it
                                                 together, most first and gaps last in grey; each row opens to each
                                                 founder's share and the roles behind it; then a summary card per
                                                 founder with their own score
    Role coverage           → Two boxes          "Needs someone" (dashed): each empty department, since when, and a
                                                 way to cover it if critical. "Covered": who is in each and how
                                                 many. No target headcount: one person covers a department
    Expert density          → Two boxes          "Not covered yet" (dashed) and "Covered": each critical skill with
                                                 the founder who has it and their years; no checkboxes
    Hiring velocity         → Bar chart + bars    hires each quarter (against the cohort median) beside the year's
                                                 hires by department as labelled horizontal bars
    Retention               → People chart       each quarter, one figure per person there at its start: violet
                                                 above the line if they stayed through it, coral below if they left

  Unknown metrics fall back to a line chart; metrics with no data keep the placeholder.

  Lines use a monotone curve: smooth, but never bending above or below the data between two quarters (the
  library's default natural curve overshoots, which drew dips and peaks that aren't in the numbers).

  Style: the report's soft-glow look (the chart utilities in index.css), so a KPI page and its report read as
  one product.
    - Every chart sits on the report's chart ground: a pale panel that warms toward violet at its base.
    - The number that matters (the latest quarter, the score, the headline share) is a glowing violet gradient.
      Context (earlier quarters, the parts of a score, a breakdown) is a pale ghost bar with a 1px violet edge.
    - Coral, the violet's complement, is the goal and the shortfall, as the colour tokens define it: a target
      (a pale coral zone with a dashed coral line at its edge, a dashed pace line, a tick on a ring), the
      on-track path and anything below zero (a loss, a person who left). Each chart has one coral mark, so it
      always means the same thing.
    - A cohort median is never coral: it's a reference, not a goal, so it's drawn in the ink's grey.
    - The key sits under the chart, with the report's swatches.
*/
import { useId, useMemo, useState } from "react";
import { curveMonotoneX } from "d3-shape";
import { cn } from "@/lib/utils";
import { ComplianceRecords } from "./compliance-records";
import type { BreakdownSlice, CriticalSkillDTO, DepartmentDTO, FounderFitDTO, MetricDTO, SeriesPoint, TeamFlowDTO } from "@/data/mock/kpi-api";
import { formatMonths, RELEVANT_MONTHS } from "@/lib/skill-fit";
import type { GroupAccent } from "@/config/group-accents";
import { AreaChart, Area } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { BarYAxis } from "@/components/charts/bar-y-axis";
import { Bar, type BarPaint } from "@/components/charts/bar";
import { LineChart } from "@/components/charts/line-chart";
import { Line } from "@/components/charts/line";
import { XAxis } from "@/components/charts/x-axis";
import { ReferenceArea } from "@/components/charts/reference-area";
import { ProjectionLine } from "@/components/charts/projection-line";
import { ProfitLossLine } from "@/components/charts/profit-loss-line";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { useRingStable } from "@/components/charts/ring-context";
import { useChartStable, useSettledYScale, useYScale } from "@/components/charts/chart-context";
import { CaretDownIcon, ChartLineIcon, UserIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { EASE, useDrawn } from "../report/financial-gap/motion";
import { EmptyState, ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";
import { ListPanel, PANEL, Tag } from "./chart-panels";
import { pop } from "./chart-utils";
import { chartTable, describeTrend, type ChartTable } from "./chart-a11y";
import { TableIcon } from "@phosphor-icons/react";
import { useNewLook } from "@/lib/new-look";
import { TrendRibbon } from "@/components/new-look/trend-ribbon";

export type ChartKind =
  | "bar"
  | "projection"
  | "line-target"
  | "profit-loss"
  | "area-target"
  | "ring"
  | "founder-fit"
  | "skills"
  | "coverage"
  | "flow"
  | "line";

interface ChartSpec {
  kind: ChartKind;
  /** Target zone in the series' unit, shaded behind the marks. `at` is the edge the target sits on. */
  band?: { y1: number; y2: number; at: number; label: string };
  /** A single target value: a dashed pace line across quarterly bars, or a tick on the headline ring. */
  target?: { value: number; label: string; display?: string };
  /** The cohort median in the series' unit, from the metric's peer reference: a neutral grey dashed line. */
  median?: (m: MetricDTO) => { value: number; label: string } | null;
}

const SPECS: Record<string, ChartSpec> = {
  // ₹15 L a year is ₹3.75 L a quarter.
  ar: { kind: "bar", target: { value: 3.75, label: "Target pace: ₹15 L a year" } },
  growth: { kind: "projection" },
  gm: { kind: "line-target", band: { y1: 60, y2: 100, at: 60, label: "Target: 60% or more" } },
  safe: { kind: "profit-loss" },
  burn: { kind: "bar" },
  ccc: { kind: "area-target", band: { y1: 0, y2: 30, at: 30, label: "Target: 30 days or fewer" } },
  conc: { kind: "ring", target: { value: 40, label: "Target", display: "Under 40%" } },
  // Talent Pool: no targets.
  ff: { kind: "founder-fit" },
  rc: { kind: "coverage" },
  ed: { kind: "skills" },
  // The median is hires a year; the bars are quarters.
  hv: { kind: "bar", median: (m) => (m.peer ? { value: m.peer.value / 4, label: `Cohort median: ${m.peer.display}` } : null) },
  ret: { kind: "flow" },
  // Compliance: no targets either.
};

const ASPECT = "4.2 / 1";
/** The plot's shape comes from the screen: close to square-ish on a phone, wide on a desktop. */
const ASPECT_V2 = "var(--plot-aspect)";
const PLOT_V2 = "[--plot-aspect:1.5/1] sm:[--plot-aspect:3.4/1]";

/** Report palette: violet carries the data, coral marks losses and projections, dark violet draws references. */
const P = "var(--color-data)";
const S = "var(--color-data-2)";
const EDGE = "var(--color-data-400)";
const EDGE_CORAL = "var(--color-data-2-ink)";
/** Coral: targets, the on-track path and anything below zero. */
const TARGET = S;
const LINE_GLOW = { blur: 5, opacity: 0.35 };

/** Quarter labels on the x-axis: three on a phone-width chart (they collided at six), six from 640px up. */
const AXIS_LABELS = { base: 3, sm: 6 };
const MARGIN = { top: 14, right: 10, bottom: 28, left: 10 };
/** Room for the value axis, and a gap so its lowest number clears the first quarter's label. */
const MARGIN_V2 = { ...MARGIN, left: 40, right: 24, bottom: 40 };

/** A breakdown slice's value: a percentage, or "2 of 2" when it counts out of something other than 100. */
const sliceValue = (b: BreakdownSlice) => (b.maxValue === 100 ? `${b.value}%` : `${b.value} of ${b.maxValue}`);

const toTimeRows = (series: SeriesPoint[]) => series.map((p) => ({ date: new Date(`${p.date}T00:00:00`), value: p.value }));

/** Sentence describing the series, for screen readers (the chart itself is decorative). */
function describe(metric: MetricDTO) {
  const s = metric.series;
  if (metric.founderFit) {
    const f = metric.founderFit;
    return `${metric.name}: ${f.founders.map((x) => `${x.name} ${x.score}`).join(", ")}, blended ${f.blended} out of 100.`;
  }
  if (metric.criticalSkills) {
    return `${metric.name}: ${metric.criticalSkills.map((c) => `${c.name}, ${c.covered && c.by ? `${c.by.name}` : "no founder"}`).join("; ")}.`;
  }
  if (metric.departments) {
    return `${metric.name}: ${metric.departments.map((d) => `${d.name} ${d.covered[d.covered.length - 1] ? "covered" : "not covered"}`).join(", ")}.`;
  }
  if (metric.flow) {
    return `${metric.name}, by quarter: ${metric.flow.filter((f) => f.stayed + f.left > 0).map((f) => `${f.period} ${f.stayed} stayed${f.left ? `, ${f.left} left` : ""}`).join("; ")}.`;
  }
  const slices = metric.breakdown?.map((b) => `${b.label} ${sliceValue(b)}`).join(", ");
  if (slices && !s.length) return `${metric.name}: ${slices}.`;
  if (!s.length) return `${metric.name}: no data yet.`;
  const first = s[0];
  const last = s[s.length - 1];
  return `${metric.name}, ${metric.seriesUnit}: ${first.period} ${first.value}, ${last.period} ${last.value}.`;
}

/* ---------- Paint: the report's glow and ghost fills as SVG gradients ---------- */

/** Gradient fills for one chart's SVG marks, as `url(#…)` paints. Ids are per chart, so charts never share defs. */
function usePaints() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return useMemo(() => {
    const url = (name: string) => `url(#${id}-${name})`;
    const glow = url("glow-v");
    const ghost = url("ghost");
    return {
      id,
      glow,
      glowX: url("glow-x"),
      ghost,
      /** Per-bar paints for `<Bar paintKey>`. */
      bar: {
        glow: { fill: glow } satisfies BarPaint,
        ghost: { fill: ghost, edge: EDGE } satisfies BarPaint,
        loss: { fill: url("ghost-coral"), edge: EDGE_CORAL, dashed: true } satisfies BarPaint,
      },
    };
  }, [id]);
}
type Paints = ReturnType<typeof usePaints>;

// Deep base to bright tip. The two ends are tokens of their own because the dark theme flips the 300/700 steps.
const GLOW_STOPS: [string, string][] = [["0%", "var(--color-glow-base)"], ["55%", P], ["100%", "var(--color-glow-tip)"]];
const GHOST_STOPS: [string, string][] = [
  ["0%", "color-mix(in oklab, var(--color-data) 32%, var(--color-surface))"],
  ["100%", "color-mix(in oklab, var(--color-data) 20%, var(--color-surface))"],
];
const GHOST_CORAL_STOPS: [string, string][] = [
  ["0%", "color-mix(in oklab, var(--color-data-2) 30%, var(--color-surface))"],
  ["100%", "color-mix(in oklab, var(--color-data-2) 18%, var(--color-surface))"],
];
const stops = (list: [string, string][]) => list.map(([offset, color]) => <stop key={offset} offset={offset} style={{ stopColor: color }} />);

/** The gradients behind usePaints: bar-glow / bar-glow-x / bar-ghost / bar-ghost-coral from index.css, in SVG.
    Any mark painted with a "-glow" gradient also gets the report's drop-shadow (see .chart-glow-marks). */
function PaintDefs({ id }: { id: string }) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id={`${id}-glow-v`} x1="0" y1="1" x2="0" y2="0">{stops(GLOW_STOPS)}</linearGradient>
        <linearGradient id={`${id}-glow-x`} x1="0" y1="0" x2="1" y2="0">{stops(GLOW_STOPS)}</linearGradient>
        <linearGradient id={`${id}-ghost`} x1="0" y1="0" x2="0" y2="1">{stops(GHOST_STOPS)}</linearGradient>
        <linearGradient id={`${id}-ghost-coral`} x1="0" y1="0" x2="0" y2="1">{stops(GHOST_CORAL_STOPS)}</linearGradient>
      </defs>
    </svg>
  );
}

/* ---------- Frame and key ---------- */

/** "Sample data" in the report's white read-out pill. */
function SamplePill() {
  return (
    <span data-tag className="inline-flex h-6 items-center rounded-full bg-raise px-2.5 text-[11px] font-medium text-ink-3 shadow-[0_1px_2px_rgb(18_17_24/0.03),0_4px_12px_-4px_rgb(18_17_24/0.05)] ring-1 ring-ink/[0.04]">
      Sample data
    </span>
  );
}

function Frame({
  metric,
  paints,
  children,
  keys,
  range,
  caption,
  label,
  interactive,
  bare,
}: {
  metric: MetricDTO;
  paints?: Paints;
  children: React.ReactNode;
  /** The key, shown under the chart as in the report. */
  keys?: React.ReactNode;
  /** Overrides the period range shown in the caption. */
  range?: string;
  /** Replaces the whole caption (unit and range), for a second chart of the same metric. */
  caption?: string;
  /** Replaces the screen-reader description. */
  label?: string;
  /** The chart has controls or readable text of its own: leave it in the accessibility tree, not as one image. */
  interactive?: boolean;
  /** No caption line and no grey ground: a list chart that carries its own headings and boxes. */
  bare?: boolean;
}) {
  const [asTable, setAsTable] = useState(false);
  const tableId = useId();
  // A second chart of the same metric (its caption set, e.g. hires by department) tabulates its breakdown only.
  const table = chartTable(caption && metric.breakdown?.length && !metric.flow?.length ? { ...metric, series: [], forecast: [], flow: undefined } : metric);
  const spec = SPECS[metric.id] ?? { kind: "line" };
  const srLabel = label ?? ((describeTrend(metric, spec) ?? describe(metric)));
  const toggle = table ? (
    <button
      type="button"
      data-chart-button
      aria-pressed={asTable}
      aria-controls={tableId}
      onClick={() => setAsTable((v) => !v)}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-line-2 bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-ink/30"
    >
      {asTable ? <ChartLineIcon className="size-3.5" aria-hidden /> : <TableIcon className="size-3.5" aria-hidden />}
      {asTable ? "View as chart" : "View as table"}
    </button>
  ) : null;
  return (
    <figure className={cn("relative flex flex-col", !bare && "chart-ground chart-glow-marks rounded-[20px] p-4 sm:p-6")}>
      {/* The gradients are drawn once per chart, outside the chart/table toggle. A second chart of the same
          metric (it has a caption) shares the first one's paints, so it doesn't draw them again. */}
      {paints && !caption ? <PaintDefs id={paints.id} /> : null}
      {bare ? (
        toggle ? <div className="mb-3 flex justify-end">{toggle}</div> : null
      ) : (
      <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-3">
        <span>
          {caption ?? (
            <>
              {metric.seriesUnit}
              {range ? ` · ${range}` : metric.series.length ? ` · ${metric.series[0].period} – ${metric.series[metric.series.length - 1].period}` : ""}
            </>
          )}
        </span>
        <span className="flex items-center gap-2">
          {metric.isSample ? <SamplePill /> : null}
          {toggle}
        </span>
      </figcaption>
      )}
      {table && asTable ? (
        <div id={tableId}>
          <DataTable table={table} />
        </div>
      ) : interactive ? (
        <div id={table ? tableId : undefined}>{children}</div>
      ) : (
        <div id={table ? tableId : undefined} role="img" aria-label={srLabel}>
          
          <div aria-hidden>{children}</div>
        </div>
      )}
      {keys && !(table && asTable) ? <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-2">{keys}</div> : null}
    </figure>
  );
}

/** The chart's numbers as a real table ("View as table"). Scrolls sideways on its own when it's wider than the card. */
function DataTable({ table }: { table: ChartTable }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface" tabIndex={0} role="region" aria-label={table.caption}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{table.caption}</caption>
        <thead>
          <tr className="border-b border-line text-xs text-ink-3">
            {table.head.map((h, i) => (
              <th key={h + i} scope="col" className={cn("px-3 py-2.5 font-medium", table.numeric.includes(i) && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, ri) => (
            <tr key={ri} className="border-b border-line last:border-0">
              {r.map((c, ci) =>
                ci === 0 ? (
                  <th key={ci} scope="row" className="whitespace-nowrap px-3 py-2 font-normal text-ink">
                    {c}
                  </th>
                ) : (
                  <td key={ci} className={cn("tabular px-3 py-2 text-ink-2", table.numeric.includes(ci) && "text-right")}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Swatch = "glow" | "ghost" | "loss" | "line" | "line-coral" | "projection" | "target" | "median" | "zone-min" | "zone-max" | "seat" | "open" | "person" | "left" | "departure";

/** One entry in the key, with the report's swatches, or the chart's own mark when it draws something else. */
function Key({ swatch, mark, children }: { swatch?: Swatch; mark?: React.ReactNode; children: React.ReactNode }) {
  const marks: Record<Swatch, string> = {
    glow: "bar-glow size-2.5 rounded-[3px]",
    ghost: "bar-ghost size-2.5 rounded-[3px]",
    loss: "bar-ghost-coral size-2.5 rounded-[3px] border border-dashed border-data-2-ink",
    line: "h-0 w-3.5 border-t-2 border-data",
    "line-coral": "h-0 w-3.5 border-t-2 border-data-2",
    projection: "h-0 w-3.5 border-t-2 border-dashed border-data-2",
    target: "h-0 w-3.5 border-t-2 border-dashed border-data-2",
    median: "h-0 w-3.5 border-t-[1.5px] border-dashed border-ink-3",
    seat: "seat-glow size-2.5 rounded-[3px]",
    open: "size-2.5 rounded-[3px] border border-data-200 bg-surface",
    person: "bar-ghost size-2.5 rounded-[3px]",
    left: "bar-ghost-coral size-2.5 rounded-[3px] border border-dashed border-data-2-ink",
    departure: "size-2.5 rounded-full bg-data-2",
    // A zone's swatch puts its dashed line on the same edge as the chart: under a minimum, over a maximum.
    "zone-min": "h-2.5 w-3.5 border-b-2 border-dashed border-data-2 bg-data-2-soft",
    "zone-max": "h-2.5 w-3.5 border-t-2 border-dashed border-data-2 bg-data-2-soft",
  };
  return (
    <span className="inline-flex items-center gap-1.5">
      {mark ? <span aria-hidden className="inline-flex shrink-0">{mark}</span> : <span aria-hidden className={cn("inline-block shrink-0", swatch && marks[swatch])} />}
      {children}
    </span>
  );
}

type Band = NonNullable<ChartSpec["band"]>;

const zoneSwatch = (band: Band): Swatch => (band.at === band.y1 ? "zone-min" : "zone-max");

/**
 * The target as one dashed coral line across the plot. Works in any bklit cartesian chart (it reads the chart's
 * own y-scale). Placed among the children it draws in their order, so before the bars it sits behind them.
 */
function TargetRule({ value }: { value: number }) {
  const { innerWidth } = useChartStable();
  const y = useYScale()(value);
  if (!Number.isFinite(y)) return null;
  return (
    <line
      aria-hidden
      x1={0}
      x2={innerWidth}
      y1={y}
      y2={y}
      stroke={TARGET}
      strokeWidth={1.5}
      strokeDasharray="5 4"
    />
  );
}
/** The same line drawn above every series (bklit lifts children marked as post-overlays), so a bar or line reads against it. */
function TargetLine(props: { value: number }) {
  return <TargetRule {...props} />;
}
TargetLine.__isPostOverlay = true;

/**
 * A light value axis. Three or four round values with a hairline each, and a firmer line at zero when the
 * chart goes below it. The unit is in the chart's caption, so the ticks are bare numbers.
 */
function ValueGrid() {
  const { innerWidth } = useChartStable();
  const y = useSettledYScale();
  const [lo, hi] = y.domain();
  return (
    <g aria-hidden>
      {y.ticks(4).map((t) => (
        <line key={t} x1={0} x2={innerWidth} y1={y(t)} y2={y(t)} stroke={t === 0 && lo < 0 && hi > 0 ? "var(--color-ink-3)" : "var(--color-line)"} strokeWidth={1} />
      ))}
    </g>
  );
}
/** The axis numbers. Drawn after the series, because bklit clips what it draws with them to the plot. */
function ValueTicks() {
  const y = useSettledYScale();
  return (
    <g aria-hidden className="tabular" fontSize={12} textAnchor="end" fill="var(--color-ink-3)">
      {y.ticks(4).map((t) => (
        <text key={t} x={-8} y={y(t)} dy="0.32em">
          {t.toLocaleString("en-IN").replace("-", "−")}
        </text>
      ))}
    </g>
  );
}
ValueTicks.__isPostOverlay = true;
const VALUE_AXIS = [<ValueGrid key="value-grid" />, <ValueTicks key="value-ticks" />];

/** The cohort median: a thin grey dashed line, drawn above the bars like the target line but never in coral. */
function MedianLine({ value }: { value: number }) {
  const { innerWidth } = useChartStable();
  const y = useYScale()(value);
  if (!Number.isFinite(y)) return null;
  return <line aria-hidden x1={0} x2={innerWidth} y1={y} y2={y} stroke="var(--color-ink-3)" strokeWidth={1.25} strokeDasharray="3 4" />;
}
MedianLine.__isPostOverlay = true;

/**
 * Target zone: a pale coral wash, with the dashed coral line only on the edge the target sits on (the far edge is
 * just the end of the axis). Returned as direct chart children so bklit sees the ReferenceArea itself.
 *   - `wash: false` for an area chart, whose own violet fill would turn the coral muddy.
 *   - `behind: true` when the marks carry value labels the line would strike through (the waterfall).
 */
function targetZone(band: Band, { wash = true, behind = false }: { wash?: boolean; behind?: boolean } = {}) {
  return [
    wash ? <ReferenceArea key="zone" y1={band.y1} y2={band.y2} pattern="none" fill="var(--color-data-2-soft)" fillOpacity={0.85} strokeWidth={0} /> : null,
    behind ? <TargetRule key="line" value={band.at} /> : <TargetLine key="line" value={band.at} />,
  ];
}

/** The target on the headline (outer) ring: a coral tick across the ring at the target share, haloed in white. */
function RingTarget({ value, max = 100 }: { value: number; max?: number }) {
  const { data, getRingRadii, startAngle, endAngle } = useRingStable();
  const { innerRadius, outerRadius } = getRingRadii(data.length - 1);
  const angle = startAngle + (endAngle - startAngle) * (value / max);
  // bklit's arcs are d3 arcs: 0 is twelve o'clock and angles run clockwise.
  const at = (r: number) => ({ x: r * Math.sin(angle), y: -r * Math.cos(angle) });
  const a = at(innerRadius - 3);
  const b = at(outerRadius + 3);
  return (
    <g aria-hidden>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--color-surface)" strokeWidth={5.5} strokeLinecap="round" />
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={TARGET} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

/* ---------- Loading, empty and error ---------- */

/** Charts whose height comes from their rows, not the aspect ratio. */
const FIXED_HEIGHT = new Set<ChartKind>(["ring", "coverage", "founder-fit", "skills"]);

/** Skeleton in the chart's own shape, so the layout doesn't jump when data arrives. */
function ChartSkeleton({ kind }: { kind: ChartKind }) {
  if (kind === "ring") {
    return (
      <div className="flex h-full items-center gap-6 py-1">
        <Skeleton className="size-[136px] shrink-0 rounded-full bg-transparent ring-[10px] ring-inset ring-ink/[0.07]" />
        <div className="flex flex-col gap-3">
          {[112, 96, 104].map((w) => <Skeleton key={w} className="h-3" style={{ width: w }} />)}
        </div>
      </div>
    );
  }
  if (kind === "coverage" || kind === "founder-fit" || kind === "skills") {
    return (
      <div className="flex h-full flex-col justify-center gap-3">
        {[0, 1, 2, 3, 4].map((r) => (
          <div key={r} className="flex items-center gap-4">
            <Skeleton className="h-2.5 w-24 shrink-0" />
            <div className="flex flex-1 gap-1.5">{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-3.5 flex-1 rounded-[4px]" />)}</div>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "bar" || kind === "flow") {
    const heights = [22, 30, 26, 38, 44, 40, 52, 58, 54, 66, 72, 80];
    return (
      <div className="flex h-full items-end gap-[3%] px-1 pb-7 pt-3">
        {heights.map((h, i) => <Skeleton key={i} className="flex-1 rounded-t-[4px] rounded-b-none" style={{ height: `${h}%` }} />)}
      </div>
    );
  }
  return (
    <div className="relative h-full pb-7 pt-3">
      <svg aria-hidden viewBox="0 0 400 100" preserveAspectRatio="none" className="h-full w-full animate-pulse motion-reduce:animate-none">
        <path d="M0,78 C40,74 70,60 110,62 S180,40 220,44 S300,22 340,26 S380,14 400,12" fill="none" stroke="currentColor" strokeWidth="3" className="text-ink/[0.09]" vectorEffect="non-scaling-stroke" />
        {kind === "area-target" ? <path d="M0,78 C40,74 70,60 110,62 S180,40 220,44 S300,22 340,26 S380,14 400,12 V100 H0 Z" className="fill-ink/[0.04]" /> : null}
      </svg>
      <div className="absolute inset-x-1 bottom-1 flex justify-between">
        {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-2 w-8" />)}
      </div>
    </div>
  );
}

function ChartStatus({
  metric,
  kind,
  state,
  onRetry,
}: {
  metric: MetricDTO;
  kind: ChartKind;
  state: Exclude<DataState, "ready">;
  onRetry?: () => void;
}) {
  return (
    <figure
      aria-busy={state === "loading" || undefined}
      className={cn("relative rounded-[20px] p-4 sm:p-6", state === "error" ? "border border-neg/20 bg-neg-soft/60" : "chart-ground")}
    >
      <figcaption className="mb-3 flex items-center justify-between gap-2 text-xs text-ink-3">
        <span>{metric.seriesUnit}</span>
        {state === "loading" ? <Skeleton className="h-2.5 w-20" /> : null}
      </figcaption>
      <div className={cn("relative w-full overflow-hidden", FIXED_HEIGHT.has(kind) ? "h-[168px]" : "min-h-[132px]")} style={FIXED_HEIGHT.has(kind) ? undefined : { aspectRatio: ASPECT }}>
        {state === "loading" ? (
          <>
            <LoadingLabel>Loading {metric.name} chart</LoadingLabel>
            <ChartSkeleton kind={kind} />
          </>
        ) : state === "empty" ? (
          <EmptyState
            compact
            className="h-full"
            icon={<ChartLineIcon />}
            title="No data for this period yet"
            body={metric.unavailableReason ?? "The chart fills in once your next filing is processed."}
          />
        ) : (
          <ErrorState
            compact
            className="h-full"
            title="Couldn’t load this chart"
            body="Your numbers are fine; the chart didn’t load."
            onRetry={onRetry}
          />
        )}
      </div>
    </figure>
  );
}

export function MetricChart({
  metric,
  state = "ready",
  onRetry,
}: {
  metric: MetricDTO;
  /** Group styling. Optional: chart colours come from the shared palette above. */
  accent?: GroupAccent;
  /** Data state. "ready" with no series or breakdown falls back to "empty". */
  state?: DataState;
  onRetry?: () => void;
}) {
  const spec = SPECS[metric.id] ?? { kind: "line" };
  const rows = useMemo(() => toTimeRows(metric.series), [metric.series]);
  const labels = useMemo(() => metric.series.map((p) => p.period), [metric.series]);
  const paints = usePaints();
  const newLook = useNewLook();
  const aspect = ASPECT_V2;
  const plot = PLOT_V2;
  const margin = MARGIN_V2;
  const glow = LINE_GLOW;
  const axis = VALUE_AXIS;

  const hasData =
    metric.series.length > 0 || (metric.breakdown?.length ?? 0) > 0 || !!metric.founderFit || !!metric.criticalSkills?.length || !!metric.departments?.length || !!metric.flow?.length;
  // Compliance lists its filings and meetings instead of drawing a chart. With no value, the card says why.
  if (state === "ready" && metric.records) {
    return (
      <div role="region" aria-label={`${metric.name}: records`} tabIndex={0} className="h-[360px] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-4 sm:p-5">
        <ComplianceRecords records={metric.records} />
      </div>
    );
  }
  if (state !== "ready" || !hasData) {
    return <ChartStatus metric={metric} kind={spec.kind} state={state === "ready" ? "empty" : state} onRetry={onRetry} />;
  }

  if (spec.kind === "founder-fit" && metric.founderFit) return <FounderFitChart metric={metric} fit={metric.founderFit} />;
  if (spec.kind === "skills" && metric.criticalSkills) return <SkillsChart metric={metric} skills={metric.criticalSkills} />;
  if (spec.kind === "coverage" && metric.departments) return <CoverageChart metric={metric} departments={metric.departments} />;
  if (spec.kind === "flow" && metric.flow) return <FlowChart metric={metric} flow={metric.flow} />;

  if (spec.kind === "ring" && metric.breakdown?.length) {
    // The headline share (the last slice, written in the centre) glows; the others are ghosts. A ring has no edge
    // to carry a ghost's outline, so its ghost is the edge colour itself, which reads against the grey track.
    const last = metric.breakdown.length - 1;
    const data = metric.breakdown.map((b, i) => ({ ...b, color: i === last ? paints.glowX : "var(--color-data-300)", swatch: (i === last ? "glow" : "ghost") as Swatch }));
    return (
      <Frame metric={metric} paints={paints}>
        {/* Side by side from 640px; on a phone the list goes under the ring, where its values have room. */}
        <div className="flex flex-col items-start gap-4 py-1 sm:flex-row sm:items-center sm:gap-6">
          <div className="relative w-[136px] shrink-0">
            <RingChart data={data} size={136} strokeWidth={9} ringGap={6}>
              {data.map((d, i) => (
                <Ring key={d.label} index={i} color={d.color} />
              ))}
              {spec.target ? <RingTarget value={spec.target.value} /> : null}
            </RingChart>
            {/* The slices are cumulative (Top 3 includes the largest customer), so the centre shows
                the widest share rather than bklit's default sum of all rings. */}
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="tabular text-xl leading-none tracking-[-0.03em] text-ink">{data[last].value}%</p>
                <p className="mt-1 text-[11px] text-ink-3">{data[last].label}</p>
              </div>
            </div>
          </div>
          <ul className="flex w-full flex-col divide-y divide-dashed divide-line-2 text-xs text-ink-2 sm:w-auto">
            {data.map((d) => (
              <li key={d.label} className="flex items-center gap-2 py-1.5">
                <span aria-hidden className={cn("size-2.5 rounded-[3px]", d.swatch === "glow" ? "bar-glow" : "bar-ghost")} />
                <span className="w-28">{d.label}</span>
                <span className="tabular font-medium text-ink">{sliceValue(d)}</span>
              </li>
            ))}
            {spec.target ? (
              <li className="flex items-center gap-2 py-1.5">
                {/* The tick on the ring, at swatch width. */}
                <span aria-hidden className="mx-[3.5px] h-2.5 w-[3px] rounded-full bg-data-2" />
                <span className="w-28">{spec.target.label}</span>
                <span className="tabular font-medium text-data-2-ink">{spec.target.display ?? `${spec.target.value}%`}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </Frame>
    );
  }

  if (spec.kind === "bar") {
    // Pillars, as in the report: earlier quarters are ghosts, the latest quarter glows, and a loss quarter is a
    // pale coral bar with a dashed edge, hanging below zero.
    const last = metric.series.length - 1;
    const hasLoss = metric.series.some((p) => p.value < 0);
    const barRows = metric.series.map((p, i) => ({
      name: p.period,
      value: p.value,
      paint: p.value < 0 ? paints.bar.loss : i === last ? paints.bar.glow : paints.bar.ghost,
    }));
    const byCategory = metric.breakdown ?? [];
    const median = spec.median?.(metric) ?? null;
    const quarterly = (
      <Frame
        metric={metric}
        paints={paints}
        keys={
          <>
            <Key swatch="ghost">Earlier quarters</Key>
            <Key swatch="glow">Latest quarter</Key>
            {hasLoss ? <Key swatch="loss">Loss</Key> : null}
            {spec.target ? <Key swatch="target">{spec.target.label}</Key> : null}
            {median ? <Key swatch="median">{median.label}</Key> : null}
          </>
        }
      >
        {/* Beside the category chart (lg up) it's narrower, so it gets taller to read at the same height. On a
            phone it gets taller too: at the usual 4.2 : 1 the bars flattened to a few pixels. */}
        <BarChart
          data={barRows}
          xDataKey="name"
          aspectRatio={byCategory.length ? "var(--plot-aspect)" : aspect}
          className={byCategory.length ? "[--plot-aspect:1.5/1] sm:[--plot-aspect:3.4/1] lg:[--plot-aspect:2.2/1]" : plot}
          margin={margin}
          barGap={0.4}
          valueDomainInclude={spec.target?.value ?? median?.value}
        >
          {axis}
          <Bar dataKey="value" paintKey="paint" lineCap={4} minBarHeight={2} fadedOpacity={0.5} />
          {spec.target ? <TargetLine value={spec.target.value} /> : null}
          {median ? <MedianLine value={median.value} /> : null}
          <BarXAxis maxLabels={AXIS_LABELS} />
        </BarChart>
      </Frame>
    );
    if (!byCategory.length) return quarterly;

    // The latest year by category (hires by department): ghost bars, biggest first, each row named on the axis
    // and its count written at the bar's end.
    // Zero rows stay in: a department nobody joined is part of the picture.
    const categoryRows = [...byCategory].sort((x, y) => y.value - x.value).map((b) => ({ name: b.label, value: b.value }));
    const title = metric.breakdownTitle ?? "By category";
    return (
      <div className={"grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}>
        {quarterly}
        <Frame
          metric={metric}
          paints={paints}
          caption={title}
          label={`${metric.name}, ${title}: ${byCategory.map((b) => `${b.label} ${sliceValue(b)}`).join(", ")}.`}
        >
          <BarChart
            data={categoryRows}
            xDataKey="name"
            orientation="horizontal"
            aspectRatio="auto"
            className="h-[220px]"
            margin={{ top: 6, right: 8, bottom: 6, left: 136 }}
            barGap={0.36}
          >
            <Bar dataKey="value" fill={paints.ghost} edge={EDGE} lineCap={5} showValue valueLabelPosition="top" valueLabelColor="var(--color-data-800)" valueLabelClassName="text-[11px] font-medium" />
            <BarYAxis labelWidth={128} />
          </BarChart>
        </Frame>
      </div>
    );
  }

  // The new look draws every single-line trend as one ribbon, with the same target, expected path and key.
  if (newLook && metric.series.length && spec.kind !== "ring") {
    const forecast = metric.forecast ?? [];
    const last = forecast[forecast.length - 1] ?? metric.series[metric.series.length - 1];
    const loss = metric.series.some((p) => p.value < 0);
    return (
      <Frame
        metric={metric}
        interactive
        range={`${metric.series[0].period} – ${last.period}`}
        keys={
          spec.kind === "projection" ? (
            <>
              <Key swatch="line">Actual</Key>
              <Key swatch="projection">On-track path</Key>
            </>
          ) : loss ? (
            <>
              <Key swatch="line">Above zero</Key>
              <Key swatch="line-coral">Below zero</Key>
            </>
          ) : spec.band ? (
            <Key swatch="target">{spec.band.label}</Key>
          ) : undefined
        }
      >
        <TrendRibbon
          name={metric.name}
          series={metric.series}
          forecast={spec.kind === "projection" ? forecast : undefined}
          unit={metric.seriesUnit}
          target={spec.band?.at}
          description={describeTrend(metric, spec) ?? describe(metric)}
        />
      </Frame>
    );
  }

  if (spec.kind === "projection") {
    const ahead = (metric.forecast ?? []).map((p) => ({ date: new Date(`${p.date}T00:00:00`), value: p.value }));
    // Start the forecast at the last actual point so the two lines join.
    const forecast = ahead.length ? [rows[rows.length - 1], ...ahead] : [];
    const lastForecast = metric.forecast?.[metric.forecast.length - 1];
    // Extend the x domain so the forecast has room to the right of the actuals.
    const xDomain: [Date, Date] = [rows[0].date, forecast.length ? forecast[forecast.length - 1].date : rows[rows.length - 1].date];
    return (
      <Frame
        metric={metric}
        range={`${metric.series[0].period} – ${lastForecast?.period ?? metric.series[metric.series.length - 1].period}`}
        keys={
          <>
            <Key swatch="line">Actual</Key>
            <Key swatch="projection">On-track path</Key>
          </>
        }
      >
        <LineChart data={rows} aspectRatio={aspect} className={plot} margin={{ ...margin, bottom: 10 }} xDomain={xDomain} xDomainSlotCount={rows.length + ahead.length}>
          {axis}
          <Line dataKey="value" stroke={P} strokeWidth={2.5} curve={curveMonotoneX} glow={glow} />
          {forecast.length ? (
            <ProjectionLine data={forecast} stroke={S} strokeDasharray="4 5" areaFill="gradient" areaColor={S} areaOpacity={0.12} showEndMarker />
          ) : null}
        </LineChart>
      </Frame>
    );
  }

  if (spec.kind === "profit-loss") {
    return (
      <Frame
        metric={metric}
        keys={
          <>
            <Key swatch="line">Above zero</Key>
            <Key swatch="line-coral">Below zero</Key>
          </>
        }
      >
        <LineChart data={rows} aspectRatio={aspect} className={plot} margin={margin}>
        {axis}
          {/* ProfitLossLine doesn't register a series, so the y-scale would default to 0–100 and
              clip the negative quarters. An invisible Line on the same key sizes the scale. */}
          <Line dataKey="value" stroke="transparent" strokeWidth={0} showHighlight={false} animate={false} />
          <ProfitLossLine dataKey="value" strokeWidth={2.5} positiveColor={P} negativeColor={S} />
          <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
        </LineChart>
      </Frame>
    );
  }

  const band = spec.band ? targetZone(spec.band) : null;

  if (spec.kind === "area-target" && spec.band) {
    return (
      <Frame
        metric={metric}
        keys={<Key swatch="target">{spec.band.label}</Key>}
      >
        <AreaChart data={rows} aspectRatio={aspect} className={plot} margin={margin}>
          {axis}
          {targetZone(spec.band, { wash: false })}
          <Area dataKey="value" fill={P} fillOpacity={0.2} fadeBottom={100} stroke={P} strokeWidth={2.5} showHighlight={false} />
          <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
        </AreaChart>
      </Frame>
    );
  }

  // line-target and the generic line fallback
  return (
    <Frame
      metric={metric}
      keys={spec.band ? <Key swatch={zoneSwatch(spec.band)}>{spec.band.label}</Key> : undefined}
    >
      <LineChart data={rows} aspectRatio={aspect} className={plot} margin={margin}>
        {axis}
        {band}
        <Line dataKey="value" stroke={P} strokeWidth={2.5} curve={curveMonotoneX} glow={glow} />
        <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
      </LineChart>
    </Frame>
  );
}

/* ---------- Shared pieces for the Talent Pool charts ---------- */

/** Under a quarterly grid: Q1 to Q4 from 640px, and the fiscal year under each group of four. */
function FiscalAxis({ periods, className }: { periods: string[]; className?: string }) {
  const years: { fy: string; span: number }[] = [];
  for (const p of periods) {
    const fy = p.split(" ")[1] ?? p;
    const prev = years[years.length - 1];
    if (prev?.fy === fy) prev.span += 1;
    else years.push({ fy, span: 1 });
  }
  return (
    <div aria-hidden className={cn("grid gap-x-[3px] text-[11px] leading-none text-ink-3 sm:gap-x-1", className)} style={{ gridTemplateColumns: `repeat(${periods.length}, minmax(0, 1fr))` }}>
      {periods.map((p) => (
        <span key={p} className="tabular pt-2 text-center max-sm:hidden">{p.split(" ")[0]}</span>
      ))}
      {years.map((y) => (
        <span key={y.fy} className="tabular mt-1.5 border-t border-line-2 pt-1.5 text-center" style={{ gridColumn: `span ${y.span}` }}>
          {y.fy}
        </span>
      ))}
    </div>
  );
}

/* ---------- Founder fit: the founders, then the skills ---------- */

/**
 * A founder's mark: the person figure, white in a small round badge, wherever a founder is named. Their name always
 * sits beside it, so the mark itself is hidden from screen readers.
 */
function FounderMark({ size = "sm", drawn = true, instant = true, delay = 0 }: { size?: "sm" | "md"; drawn?: boolean; instant?: boolean; delay?: number }) {
  return (
    <motion.span aria-hidden {...pop(drawn, instant, delay)} className={cn("seat-glow grid shrink-0 place-items-center rounded-full text-white", size === "md" ? "size-8" : "size-5")}>
      <UserIcon weight="fill" className={size === "md" ? "size-4" : "size-3"} />
    </motion.span>
  );
}
const firstName = (name: string) => name.split(" ")[0];

/** "Edtech" → "edtech" mid-sentence; names like "CSR funding" or "SaaS" keep their capitals. */
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const joinList = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

const FILL = "bg-[linear-gradient(90deg,var(--color-data-300),var(--color-data))]";

/** Months as a thin bar, full at `full`. */
function MonthsBar({ months, full, drawn, instant, delay, className }: { months: number; full: number; drawn: boolean; instant: boolean; delay: number; className?: string }) {
  return (
    <span className={cn("block h-1.5 overflow-hidden rounded-full bg-ink/[0.06]", className)}>
      <motion.span
        className={cn("block h-full rounded-full", FILL)}
        initial={{ width: 0 }}
        animate={{ width: drawn ? `${Math.min(1, months / full) * 100}%` : 0 }}
        transition={instant ? { duration: 0 } : { duration: 0.6, ease: EASE, delay }}
      />
    </span>
  );
}

/** One founder: their experience in what the company needs, most first, and their own score. */
function FounderCard({ fit, index, drawn, instant }: { fit: FounderFitDTO; index: number; drawn: boolean; instant: boolean }) {
  const f = fit.founders[index];
  const rows = [
    ...fit.skills.map((s) => ({ name: s.name, months: s.months[index] })),
    { name: "Business experience", months: fit.business.months[index] },
  ]
    .filter((r) => r.months > 0)
    .sort((a, b) => b.months - a.months);
  return (
    <div className={cn(PANEL, "p-4")}>
      <div className="flex items-center gap-2.5">
        <FounderMark size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-ink">{f.name}</p>
          <p className="text-[11px] text-ink-3">
            {f.role}
            {f.foundedBefore ? " · Founded before" : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="tabular text-[17px] leading-none text-ink">{f.score}</p>
          <p className="mt-1 text-[11px] text-ink-3">on their own</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-col gap-2 border-t border-line-2 pt-3">
        {rows.map((r, i) => (
          <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_56px_40px] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_44px]">
            <span className="text-xs leading-tight text-ink">{r.name}</span>
            <MonthsBar months={r.months} full={fit.fullMonths} drawn={drawn} instant={instant} delay={index * 0.1 + i * 0.04} />
            <span className="tabular text-right text-[11px] text-ink-2">{formatMonths(r.months)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A needed part of the score, as the skills list shows it. */
interface SkillPart {
  id: string;
  name: string;
  /** Why it's needed: the sector and products that call for it, or what it means. */
  why: string;
  /** The role tag that marks a role as counting towards it. */
  tag: string;
  /** Per founder, in the order of `fit.founders`. */
  months: number[];
  /** All the founders' months together. */
  total: number;
  /** Points it can add to the score, to order skills with the same months. */
  max: number;
}

/** Desktop columns shared by the column header and every skill row: skill, one column per founder, years, caret. */
const SKILL_COLS = "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_60px_16px]";
/** The founders' columns inside the middle column from 640px, one each, equal widths. On a phone they stack, one
    founder a line, so ten dots never run into the next founder's. Pair the class with `founderCount`. */
const FOUNDER_COLS = "sm:grid-cols-[repeat(var(--founders),minmax(0,1fr))]";
const founderCount = (n: number) => ({ "--founders": n }) as React.CSSProperties;

/** Ten dots at most in a cell; past that a plus says there's more. */
const MAX_DOTS = 10;
const DOT = "size-2 shrink-0 rounded-full sm:size-2.5";
const DOT_FULL = "bg-data";
/** Half a year: the left half filled, the right in the palest violet so the dot keeps its round shape. */
const DOT_HALF = "bg-[linear-gradient(90deg,var(--color-data)_50%,var(--color-data-100)_50%)]";

/**
 * One founder's years in one skill, counted out: a dot per year and a half-filled dot for six months, in fives so
 * eight reads as five and three at a glance. No experience is a short grey dash, not an empty row of dots, so
 * nothing suggests a target to fill.
 */
function YearDots({ months, drawn, instant, delay }: { months: number; drawn: boolean; instant: boolean; delay: number }) {
  if (months <= 0) return <span aria-hidden className="block h-0.5 w-3 rounded-full bg-ink/15" />;
  // Half-years, rounded the way formatMonths rounds; anything at all shows at least a half dot.
  const halves = Math.max(1, Math.round(months / 6));
  const shown = Math.min(halves, MAX_DOTS * 2);
  const dots = Array.from({ length: Math.ceil(shown / 2) }, (_, i) => (i * 2 + 1 < shown ? DOT_FULL : DOT_HALF));
  return (
    <span aria-hidden className="flex items-center gap-[3px] sm:gap-1">
      {dots.map((fill, i) => (
        <motion.span key={i} {...pop(drawn, instant, delay + i * 0.03)} className={cn(DOT, fill, i === 5 && "ml-1 sm:ml-1.5")} />
      ))}
      {halves > shown ? <span className="pl-0.5 text-[11px] leading-none text-ink-3">+</span> : null}
    </span>
  );
}

/**
 * Above the skill rows: what a dot means on the left, then each founder's name over their column on a wider screen
 * (on a phone the names sit in the rows), and what the years column adds up.
 */
function SkillColumns({ fit }: { fit: FounderFitDTO }) {
  return (
    <div aria-hidden className={cn("grid grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-3 px-2 pb-1 pt-3 sm:gap-x-4", SKILL_COLS)}>
      <span className="flex items-center gap-3 text-[11px] text-ink-3">
        <span className="flex items-center gap-1.5">
          <span className={cn(DOT, DOT_FULL)} />1 year
        </span>
        <span className="flex items-center gap-1.5">
          <span className={cn(DOT, DOT_HALF)} />6 months
        </span>
      </span>
      <span className="text-right text-[11px] text-ink-3 sm:order-3">{fit.founders.length > 1 ? "Together" : "Total"}</span>
      <span className="sm:order-4" />
      <span className={cn("hidden gap-x-4 sm:order-2 sm:grid", FOUNDER_COLS)} style={founderCount(fit.founders.length)}>
        {fit.founders.map((f) => (
          <span key={f.id} className="flex min-w-0 items-center gap-1.5 text-xs text-ink-2">
            <FounderMark />
            <span className="truncate">{firstName(f.name)}</span>
          </span>
        ))}
      </span>
    </div>
  );
}

/**
 * One skill the company needs: its name, each founder's years in it as dots in their own column, and the years added
 * together. Opens to the sum written out (Aditiya 3 yrs + Raghav 5 yrs = 8 yrs), then each founder's roles. A skill
 * no founder has stays in the list, in grey.
 */
function SkillRow({ part, fit, open, onToggle, drawn, instant, delay }: { part: SkillPart; fit: FounderFitDTO; open: boolean; onToggle: () => void; drawn: boolean; instant: boolean; delay: number }) {
  const panelId = useId();
  const holders = fit.founders.map((f, i) => ({ f, months: part.months[i] })).filter((h) => h.months > 0);
  const none = holders.length === 0;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-3 gap-y-2 rounded-[10px] px-2 py-3 text-left outline-none transition-colors hover:bg-ink/[0.025] focus-visible:ring-2 focus-visible:ring-action/40 sm:gap-x-4",
          SKILL_COLS,
        )}
      >
        <span className={cn("min-w-0 text-[13px] leading-tight", none ? "text-ink-3" : "text-ink")}>{part.name}</span>
        <span className={cn("tabular text-right text-xs sm:order-3", none ? "text-ink-3" : "font-medium text-ink")}>{formatMonths(part.total)}</span>
        <CaretDownIcon aria-hidden className={cn("size-3.5 text-ink-3 transition-transform duration-300 sm:order-4", open && "rotate-180")} />
        {/* On a phone only the founders with experience get a line; a skill nobody has shows just its "None". */}
        <span className={cn("col-span-3 grid gap-x-4 gap-y-1.5 sm:order-2 sm:col-span-1", FOUNDER_COLS, none && "max-sm:hidden")} style={founderCount(fit.founders.length)}>
          {fit.founders.map((f, i) => (
            <span key={f.id} className={cn("flex min-w-0 items-center gap-2", part.months[i] <= 0 && "max-sm:hidden")}>
              <span aria-hidden className="w-12 shrink-0 truncate text-[11px] text-ink-3 sm:hidden">{firstName(f.name)}</span>
              <YearDots months={part.months[i]} drawn={drawn} instant={instant} delay={delay + i * 0.08} />
              <span className="sr-only">{`, ${firstName(f.name)} ${formatMonths(part.months[i])}`}</span>
            </span>
          ))}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="more"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={instant ? { duration: 0 } : { duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mb-3 flex flex-col gap-4 rounded-[10px] bg-ink/[0.03] px-2 py-3.5">
              {none ? (
                <p className="text-[11px] text-ink-3">No founder has worked in it yet.</p>
              ) : (
                <>
                  {/* The sum: each founder's exact years, which the dots above round to half years. The right padding
                      (caret column plus its gap) puts the total under the row's years. */}
                  <div className="flex items-baseline justify-between gap-x-3 pr-7 sm:pr-8">
                    <p className="tabular min-w-0 text-xs leading-[1.5] text-ink-2">
                      {holders.map((h, i) => (
                        <span key={h.f.id}>
                          {i ? <span className="px-1 text-ink-3">+</span> : null}
                          {firstName(h.f.name)} <span className="font-medium text-ink">{formatMonths(h.months)}</span>
                        </span>
                      ))}
                    </p>
                    <p className="tabular shrink-0 text-right text-xs font-medium text-ink">
                      {holders.length > 1 ? <span className="pr-1 font-normal text-ink-3">=</span> : null}
                      {formatMonths(part.total)}
                    </p>
                  </div>
                  {/* Where each founder's years come from. */}
                  <div className={cn("grid gap-3", holders.length > 1 && "sm:grid-cols-2")}>
                    {holders.map((h) => (
                      <div key={h.f.id} className="rounded-[10px] bg-surface px-3 py-2.5 ring-1 ring-ink/[0.04]">
                        <p className="flex items-center justify-between gap-3 text-xs">
                          <span className="flex min-w-0 items-center gap-2">
                            <FounderMark />
                            <span className="truncate text-ink">{h.f.name}</span>
                          </span>
                          <span className="tabular shrink-0 font-medium text-ink">{formatMonths(h.months)}</span>
                        </p>
                        <ul className="mt-1.5 flex flex-col gap-1 pl-7">
                          {h.f.career
                            .filter((r) => r.counts.includes(part.tag))
                            .map((r) => (
                              <li key={r.title + r.org} className="flex items-baseline justify-between gap-3 text-[11px] leading-snug">
                                <span className="min-w-0 text-ink-2">
                                  {r.title}
                                  <span className="text-ink-3"> · {r.org}</span>
                                </span>
                                <span className="tabular shrink-0 text-ink-3">{formatMonths(r.months)}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <p className="text-[11px] text-ink-3">{part.why}</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

/**
 * Founder fit. On top, every skill the company needs with each founder's years in it as dots in their own column and
 * the years together, most first and the ones no founder has last in grey; a row opens to each founder's share and the roles behind it. Then a card
 * per founder summing up their experience and their own score.
 */
function FounderFitChart({ metric, fit }: { metric: MetricDTO; fit: FounderFitDTO }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
  const parts: SkillPart[] = [
    ...fit.skills.map((s) => ({ id: s.id, name: s.name, why: `Needed for ${joinList(s.from.map(lowerFirst))}`, tag: s.name, months: s.months, total: sum(s.months), max: s.maxPoints })),
    { id: "business", name: "Business experience", why: "Running a team, a budget or a P&L", tag: "Business experience", months: fit.business.months, total: sum(fit.business.months), max: fit.business.maxPoints },
  ].sort((a, b) => b.total - a.total || b.max - a.max);
  const skillsHeld = fit.skills.filter((s) => s.best > 0).length;

  return (
    <Frame metric={metric} interactive bare>
      <div ref={ref}>
        <div className={cn(PANEL, "px-2 pb-1 pt-4 sm:px-3")}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line-2 px-2 pb-3">
            <h4 className="text-[16px] font-medium text-ink">Skills the company needs</h4>
            <p className="text-xs text-ink-2">
              Founders have{" "}
              <span className="tabular font-medium text-ink">
                {skillsHeld} of {fit.skills.length}
              </span>
            </p>
          </div>
          <SkillColumns fit={fit} />
          <ul className="divide-y divide-dashed divide-line-2">
            {parts.map((p, i) => (
              <SkillRow key={p.id} part={p} fit={fit} open={openIds.has(p.id)} onToggle={() => toggle(p.id)} drawn={drawn} instant={instant} delay={i * 0.04} />
            ))}
          </ul>
        </div>

        <div className="nest-gap mt-3 grid gap-3 sm:grid-cols-2">
          {fit.founders.map((f, i) => (
            <FounderCard key={f.id} fit={fit} index={i} drawn={drawn} instant={instant} />
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- Expert density: the critical skills, covered or not yet ---------- */

/**
 * Expert density. The critical skills in two boxes: the ones no founder has two years in yet, then the ones a
 * founder does, each with who and how long. Core skills first in each box.
 */
function SkillsChart({ metric, skills }: { metric: MetricDTO; skills: CriticalSkillDTO[] }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const enough = formatMonths(RELEVANT_MONTHS);
  const order = (a: CriticalSkillDTO, b: CriticalSkillDTO) => Number(b.core) - Number(a.core) || (b.by?.months ?? 0) - (a.by?.months ?? 0);
  const open = skills.filter((c) => !c.covered).sort(order);
  const covered = skills.filter((c) => c.covered).sort(order);
  const row = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-2 py-3 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)_72px]";
  const name = (c: CriticalSkillDTO) => (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
      <span className="text-[13px] leading-tight text-ink">{c.name}</span>
      {c.core ? <Tag>Core</Tag> : null}
    </span>
  );
  return (
    <Frame metric={metric} interactive bare>
      <div ref={ref} className="flex flex-col gap-4">
        {open.length ? (
          <ListPanel title="Not covered yet" count={`${open.length} of ${skills.length}`} note={`No founder has ${enough} in these`} open>
            {open.map((c) => (
              <li key={c.id} className={row}>
                {name(c)}
                <span className="tabular text-right text-xs text-ink-3 sm:order-3">{formatMonths(c.by?.months ?? 0)}</span>
                <span className="col-span-2 text-xs text-ink-2 sm:order-2 sm:col-span-1">{c.by ? `${c.by.name} has the most, under ${enough}` : "No founder has worked in it"}</span>
              </li>
            ))}
          </ListPanel>
        ) : null}
        {covered.length ? (
          <ListPanel title="Covered" count={`${covered.length} of ${skills.length}`} note={`A founder has ${enough} or more in each`}>
            {covered.map((c, i) => (
              <li key={c.id} className={row}>
                {name(c)}
                <span className="tabular text-right text-xs font-medium text-ink sm:order-3">{formatMonths(c.by?.months ?? 0)}</span>
                <span className="col-span-2 flex min-w-0 items-center gap-2 text-xs text-ink-2 sm:order-2 sm:col-span-1">
                  {c.by ? <FounderMark drawn={drawn} instant={instant} delay={i * 0.05} /> : null}
                  <span className="truncate">{c.by?.name}</span>
                </span>
              </li>
            ))}
          </ListPanel>
        ) : null}
      </div>
    </Frame>
  );
}

/* ---------- Role coverage: the departments the company needs, empty or covered ---------- */

/** The hires in a department now, by role: "8 teachers", "1 sales executive". */
function hiresByRole(people: DepartmentDTO["people"]) {
  const counts = new Map<string, number>();
  for (const p of people) if (p.left === null) counts.set(p.role, (counts.get(p.role) ?? 0) + 1);
  return [...counts].map(([role, n]) => `${n} ${lowerFirst(role)}${n === 1 ? "" : "s"}`);
}

/**
 * Role coverage. The departments this company needs in two boxes. Empty ones first (critical before the rest),
 * each with since when and who left, and for a critical one a way to cover it. Then the covered ones, each with who
 * is in it and how many people: only what's there, since one person covers a department.
 */
function CoverageChart({ metric, departments }: { metric: MetricDTO; departments: DepartmentDTO[] }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const now = metric.series.length - 1;
  const total = departments.length;
  const headcount = (d: DepartmentDTO) => d.founders.length + d.people.filter((p) => p.left === null).length;
  const empty = departments.filter((d) => !d.covered[now]).sort((a, b) => Number(b.critical) - Number(a.critical));
  const covered = departments.filter((d) => d.covered[now]).sort((a, b) => headcount(b) - headcount(a));
  const name = (d: DepartmentDTO, tag: boolean) => (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
      <span className="text-[13px] leading-tight text-ink">{d.name}</span>
      {tag && d.critical ? <Tag>Critical</Tag> : null}
    </span>
  );
  return (
    <Frame metric={metric} interactive bare>
      <div ref={ref} className="flex flex-col gap-4">
        {empty.length ? (
          <div>
            <ListPanel title="Needs someone" count={`${empty.length} of ${total}`} open>
              {empty.map((d) => (
                <li key={d.id} className="grid items-baseline gap-x-4 gap-y-1.5 px-2 py-3 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
                  {name(d, true)}
                  <div className="min-w-0">
                    <p className="text-xs leading-[1.5] text-ink-2">
                      {d.since ? `No one since ${d.since}` : "No one yet"}
                      {d.lastChange?.kind === "left" ? `, when the ${d.lastChange.role.toLowerCase()} left` : ""}
                    </p>
                    {d.critical ? <p className="mt-1 text-[11px] leading-[1.5] text-ink-3">{d.cover}</p> : null}
                  </div>
                </li>
              ))}
            </ListPanel>
          </div>
        ) : null}
        {covered.length ? (
          <ListPanel title="Covered" count={`${covered.length} of ${total}`}>
            {covered.map((d, i) => {
              const count = headcount(d);
              return (
                <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-2 py-3 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)_88px]">
                  {name(d, false)}
                  <span className="tabular text-right text-xs text-ink-2 sm:order-3">
                    {count} {count === 1 ? "person" : "people"}
                  </span>
                  <span className="col-span-2 flex min-w-0 items-center gap-2 text-xs text-ink-2 sm:order-2 sm:col-span-1">
                    {d.founders.map((f, j) => (
                      <FounderMark key={f} drawn={drawn} instant={instant} delay={i * 0.06 + j * 0.04} />
                    ))}
                    <span className="min-w-0">{[...d.founders, ...hiresByRole(d.people)].join(" · ")}</span>
                  </span>
                </li>
              );
            })}
          </ListPanel>
        ) : null}
      </div>
    </Frame>
  );
}

/* ---------- Retention: who stayed and who left, each quarter ---------- */

/** One person in the Retention chart: a filled figure, so the stacks read as people, not boxes to tick. */
function Person({ className }: { className: string }) {
  return <UserIcon weight="fill" className={cn("size-[11px] sm:size-[15px]", className)} />;
}

/**
 * One figure per person on the team at the start of each quarter: above the line if they stayed through it, below
 * it in coral if they left during it. The latest quarter's figures are darker. Counts sit at the ends of each stack.
 */
function FlowChart({ metric, flow }: { metric: MetricDTO; flow: TeamFlowDTO[] }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const last = flow.length - 1;
  const grid = { gridTemplateColumns: `repeat(${flow.length}, minmax(0, 1fr))` };
  const anyLeft = flow.some((f) => f.left > 0);
  return (
    <Frame
      metric={metric}
      caption={`${metric.seriesUnit} · ${flow[0].period} – ${flow[last].period} · founders not counted`}
      keys={
        <>
          <Key mark={<Person className="text-data-300 sm:size-3" />}>Stayed through the quarter</Key>
          <Key mark={<Person className="text-data sm:size-3" />}>Stayed, latest quarter</Key>
          {anyLeft ? <Key mark={<Person className="text-data-2 sm:size-3" />}>Left during the quarter</Key> : null}
          <span className="text-ink-3">One figure per person</span>
        </>
      }
    >
      <div ref={ref} className="pt-1">
        <div className="grid items-end gap-x-[3px] border-b border-ink/20 pb-[3px] sm:gap-x-1" style={grid}>
          {flow.map((f, qi) => (
            <div key={f.period} className="flex flex-col-reverse items-center gap-[2px]">
              {Array.from({ length: f.stayed }, (_, i) => (
                <motion.span key={i} {...pop(drawn, instant, qi * 0.04 + i * 0.015)} className="grid place-items-center">
                  <Person className={qi === last ? "text-data" : "text-data-300"} />
                </motion.span>
              ))}
              <span className={cn("tabular pb-1 text-[11px] leading-none", qi === last ? "font-medium text-ink" : "text-ink-3")}>{f.stayed}</span>
            </div>
          ))}
        </div>
        {anyLeft ? (
          <div className="grid items-start gap-x-[3px] pt-[3px] sm:gap-x-1" style={grid}>
            {flow.map((f, qi) => (
              <div key={f.period} className="flex min-h-[26px] flex-col items-center gap-[2px]">
                {Array.from({ length: f.left }, (_, i) => (
                  <motion.span key={i} {...pop(drawn, instant, qi * 0.04 + 0.2)} className="grid place-items-center">
                    <Person className="text-data-2" />
                  </motion.span>
                ))}
                {f.left ? <span className="tabular pt-0.5 text-[11px] font-medium leading-none text-data-2-ink">{f.left}</span> : null}
              </div>
            ))}
          </div>
        ) : null}
        <FiscalAxis periods={flow.map((f) => f.period)} />
      </div>
    </Frame>
  );
}
