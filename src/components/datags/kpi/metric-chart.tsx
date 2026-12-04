/*
  One chart per metric, chosen for what the metric measures (bklit charts):

    Adjusted revenue        → Bar chart          quarterly sales, growth as rising bars
    Growth on track         → Line + Projection   actual run-rate, then the path needed to stay on track
    Margins                 → Line + Reference    % over time with the ≥60% target band shaded
    Safety margin           → Profit/Loss line    crosses zero, so segments are sign-coloured
    Burn                    → Bar chart           quarterly EBITDA, loss quarters below zero
    Cash conversion         → Area + Reference    days falling toward the ≤30-day target zone
    Customer concentration  → Ring chart          share of revenue from the biggest customers

  Talent pool (example KPI): headcount as bars, revenue per employee and offer acceptance as lines against
  their target bands, time to hire and attrition as areas falling toward their target zones, key-role
  coverage as rings.

  Unknown metrics fall back to a line chart; metrics with no data keep the placeholder.

  Lines use a monotone curve: smooth, but never bending above or below the data between two quarters (the
  library's default natural curve overshoots, which drew dips and peaks that aren't in the numbers).

  Colour: one primary (violet) for the data, one secondary (coral, its complement) for targets,
  forecasts and below-zero values, and neutrals for everything else. History is a pale step of the
  primary; the latest point is the full colour, so the eye lands on "now" first. Every plot sits on
  a dotted graph-paper texture.
*/
import { useMemo } from "react";
import { curveMonotoneX } from "d3-shape";
import { cn } from "@/lib/utils";
import type { MetricDTO, SeriesPoint } from "@/data/mock/kpi-api";
import type { GroupAccent } from "@/config/group-accents";
import { AreaChart, Area } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { BarLollipop } from "@/components/charts/bar-lollipop";
import { Background } from "@/components/charts/background";
import { LineChart } from "@/components/charts/line-chart";
import { Line } from "@/components/charts/line";
import { XAxis } from "@/components/charts/x-axis";
import { ReferenceArea } from "@/components/charts/reference-area";
import { ProjectionLine } from "@/components/charts/projection-line";
import { ProfitLossLine } from "@/components/charts/profit-loss-line";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { ChartLineIcon } from "@phosphor-icons/react";
import { EmptyState, ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";

export type ChartKind = "bar" | "projection" | "line-target" | "profit-loss" | "area-target" | "ring" | "line";

interface ChartSpec {
  kind: ChartKind;
  /** Target band in the series' unit, shaded behind the line/area. */
  band?: { y1: number; y2: number; label: string };
}

const SPECS: Record<string, ChartSpec> = {
  ar: { kind: "bar" },
  growth: { kind: "projection" },
  gm: { kind: "line-target", band: { y1: 60, y2: 100, label: "Target: 60% or more" } },
  safe: { kind: "profit-loss" },
  burn: { kind: "bar" },
  ccc: { kind: "area-target", band: { y1: 0, y2: 30, label: "Target: 30 days or fewer" } },
  conc: { kind: "ring" },
  // Talent pool (example KPI)
  hc: { kind: "bar" },
  rpe: { kind: "line-target", band: { y1: 1, y2: 1.2, label: "Target: ₹1 L or more" } },
  tth: { kind: "area-target", band: { y1: 0, y2: 30, label: "Target: 30 days or fewer" } },
  oar: { kind: "line-target", band: { y1: 70, y2: 100, label: "Target: 70% or more" } },
  attr: { kind: "area-target", band: { y1: 0, y2: 15, label: "Target: 15% or less" } },
  cover: { kind: "ring" },
};

const ASPECT = "4.2 / 1";

/** Chart palette. Primary carries the data; secondary marks targets, forecasts and losses. */
const P = "var(--color-data)";
const P_SOFT = "var(--color-data-300)";
const P_FAINT = "var(--color-data-200)";
const S = "var(--color-data-2)";
const S_SOFT = "color-mix(in oklab, var(--color-data-2) 50%, white)";
const STEM = "var(--color-ink-3)";

/** Graph-paper dots behind every plot. */
function PlotTexture() {
  return <Background pattern="dots" color="var(--color-plot-dot)" scale={1.5} fadeHorizontal={false} fadeVertical={false} />;
}
/** Quarter labels on the x-axis: three on a phone-width chart (they collided at six), six from 640px up. */
const AXIS_LABELS = { base: 3, sm: 6 };
const MARGIN = { top: 14, right: 10, bottom: 28, left: 10 };

const toTimeRows = (series: SeriesPoint[]) => series.map((p) => ({ date: new Date(`${p.date}T00:00:00`), value: p.value }));

/** Sentence describing the series, for screen readers (the chart itself is decorative). */
function describe(metric: MetricDTO) {
  const s = metric.series;
  if (metric.breakdown?.length) {
    return `${metric.name}: ${metric.breakdown.map((b) => `${b.label} ${b.value}%`).join(", ")}.`;
  }
  if (!s.length) return `${metric.name}: no data yet.`;
  const first = s[0];
  const last = s[s.length - 1];
  return `${metric.name}, ${metric.seriesUnit}: ${first.period} ${first.value}, ${last.period} ${last.value}.`;
}

function Frame({
  metric,
  children,
  legend,
  range,
}: {
  metric: MetricDTO;
  children: React.ReactNode;
  legend?: React.ReactNode;
  /** Overrides the period range shown in the caption. */
  range?: string;
}) {
  return (
    <figure className="relative rounded-2xl border border-line bg-plot px-3 pb-2 pt-3 sm:px-4">
      <figcaption className="mb-1 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-3">
        <span>
          {metric.seriesUnit}
          {range ? ` · ${range}` : metric.series.length ? ` · ${metric.series[0].period} – ${metric.series[metric.series.length - 1].period}` : ""}
        </span>
        <span className="flex items-center gap-3">
          {legend}
          {metric.isSample ? (
            <span className="rounded-full border border-dashed border-line-2 bg-white/70 px-2 py-px font-medium text-ink-3">Sample data</span>
          ) : null}
        </span>
      </figcaption>
      <div role="img" aria-label={describe(metric)}>
        <div aria-hidden>{children}</div>
      </div>
    </figure>
  );
}

function LegendSwatch({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className={cn("inline-block h-0 w-3.5 border-t-2", dashed && "border-dashed")}
        style={{ borderColor: color }}
      />
      {label}
    </span>
  );
}

/** Target band key: a hatched swatch edged with the dashed goal line, like the band in the plot. */
function BandSwatch({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className="inline-block h-2.5 w-3.5 rounded-[2px] border-t-[1.5px] border-dashed"
        style={{ borderColor: S, background: `repeating-linear-gradient(135deg, ${S_SOFT} 0 1px, transparent 1px 4px)` }}
      />
      {label}
    </span>
  );
}

function DotSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

/* ---------- Loading, empty and error ---------- */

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
  if (kind === "bar") {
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
      className={cn("relative rounded-2xl border px-3 pb-2 pt-3 sm:px-4", state === "error" ? "border-neg/20 bg-[#fdeeec]/60" : "border-line bg-plot")}
    >
      <figcaption className="mb-1 flex items-center justify-between gap-2 px-1 text-[11px] text-ink-3">
        <span>{metric.seriesUnit}</span>
        {state === "loading" ? <Skeleton className="h-2.5 w-20" /> : null}
      </figcaption>
      <div className={cn("relative w-full overflow-hidden", kind === "ring" ? "h-[146px]" : "min-h-[132px]")} style={kind === "ring" ? undefined : { aspectRatio: ASPECT }}>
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

  const hasData = metric.series.length > 0 || (metric.breakdown?.length ?? 0) > 0;
  if (state !== "ready" || !hasData) {
    return <ChartStatus metric={metric} kind={spec.kind} state={state === "ready" ? "empty" : state} onRetry={onRetry} />;
  }

  if (spec.kind === "ring" && metric.breakdown?.length) {
    // One hue in steps, darkest for the headline share: the last slice, the one written in the centre.
    const steps = [P, "var(--color-data-400)", P_FAINT];
    const last = metric.breakdown.length - 1;
    const data = metric.breakdown.map((b, i) => ({ ...b, color: steps[Math.min(last - i, steps.length - 1)] }));
    return (
      <Frame metric={metric}>
        <div className="flex items-center gap-6 py-1">
          <div className="relative w-[136px] shrink-0">
            <RingChart data={data} size={136} strokeWidth={9} ringGap={6}>
              {data.map((d, i) => (
                <Ring key={d.label} index={i} color={d.color} />
              ))}
            </RingChart>
            {/* The slices are cumulative (Top 3 includes the largest customer), so the centre shows
                the widest share rather than bklit's default sum of all rings. */}
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="tabular text-xl leading-none tracking-[-0.03em] text-ink">{data[data.length - 1].value}%</p>
                <p className="mt-1 text-[10px] text-ink-3">{data[data.length - 1].label}</p>
              </div>
            </div>
          </div>
          <ul className="flex flex-col divide-y divide-dashed divide-line-2 text-xs text-ink-2">
            {data.map((d) => (
              <li key={d.label} className="flex items-center gap-2 py-1.5">
                <span aria-hidden className="size-2 rounded-full" style={{ background: d.color }} />
                <span className="w-28">{d.label}</span>
                <span className="tabular font-medium text-ink">{d.value}%</span>
              </li>
            ))}
          </ul>
        </div>
      </Frame>
    );
  }

  if (spec.kind === "bar") {
    // Lollipops: thin neutral stems, pale primary heads for history, full primary for the latest
    // period. Loss periods hang below zero in the secondary.
    const last = metric.series.length - 1;
    const hasLoss = metric.series.some((p) => p.value < 0);
    const barRows = metric.series.map((p, i) => ({
      name: p.period,
      value: p.value,
      color: p.value < 0 ? (i === last ? S : S_SOFT) : i === last ? P : P_SOFT,
    }));
    return (
      <Frame
        metric={metric}
        legend={
          hasLoss ? (
            <>
              <DotSwatch color={P} label="Profit" />
              <DotSwatch color={S} label="Loss" />
            </>
          ) : (
            <>
              <DotSwatch color={P_SOFT} label="Earlier" />
              <DotSwatch color={P} label="Latest" />
            </>
          )
        }
      >
        <BarChart data={barRows} xDataKey="name" aspectRatio={ASPECT} margin={MARGIN} barGap={0.35}>
          <PlotTexture />
          <BarLollipop
            dataKey="value"
            fill={P}
            colorKey="color"
            radius={4.5}
            stemStroke={STEM}
            stemWidth={1.25}
            stemDasharray=""
            stemOpacity={0.55}
            stemGap={2}
            highlightOpacity={0.05}
          />
          <BarXAxis maxLabels={AXIS_LABELS} />
        </BarChart>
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
        legend={
          <>
            <LegendSwatch color={P} label="Actual" />
            <LegendSwatch color={S} label="On-track path" dashed />
          </>
        }
      >
        <LineChart data={rows} aspectRatio={ASPECT} margin={{ ...MARGIN, bottom: 10 }} xDomain={xDomain} xDomainSlotCount={rows.length + ahead.length}>
          <PlotTexture />
          <Line dataKey="value" stroke={P} strokeWidth={2.25} curve={curveMonotoneX} />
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
        legend={
          <>
            <LegendSwatch color={P} label="Above zero" />
            <LegendSwatch color={S} label="Below zero" />
          </>
        }
      >
        <LineChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
          <PlotTexture />
          {/* ProfitLossLine doesn't register a series, so the y-scale would default to 0–100 and
              clip the negative quarters. An invisible Line on the same key sizes the scale. */}
          <Line dataKey="value" stroke="transparent" strokeWidth={0} showHighlight={false} animate={false} />
          <ProfitLossLine dataKey="value" strokeWidth={2.25} positiveColor={P} negativeColor={S} />
          <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
        </LineChart>
      </Frame>
    );
  }

  // Target bands: hatched secondary with a dashed goal edge, so "where you should be" reads as a
  // texture, not a second data series.
  const band = spec.band ? (
    <ReferenceArea
      y1={spec.band.y1}
      y2={spec.band.y2}
      fillOpacity={1}
      pattern="diagonal-up-sparse"
      patternColor={S_SOFT}
      stroke={S}
      strokeWidth={1.25}
      strokeStyle="dashed"
    />
  ) : null;

  if (spec.kind === "area-target" && spec.band) {
    return (
      <Frame metric={metric} legend={<BandSwatch label={spec.band.label} />}>
        <AreaChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
          <PlotTexture />
          {band}
          <Area dataKey="value" fill={P} fillOpacity={0.2} fadeBottom={100} stroke={P} strokeWidth={2.25} showHighlight={false} />
          <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
        </AreaChart>
      </Frame>
    );
  }

  // line-target and the generic line fallback
  return (
    <Frame metric={metric} legend={spec.band ? <BandSwatch label={spec.band.label} /> : undefined}>
      <LineChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
        <PlotTexture />
        {band}
        <Line dataKey="value" stroke={P} strokeWidth={2.25} curve={curveMonotoneX} />
        <XAxis numTicks={AXIS_LABELS} tickMode="data" labels={labels} hoverEffect="none" />
      </LineChart>
    </Frame>
  );
}
