/*
  One chart per metric, chosen for what the metric measures (bklit charts):

    Adjusted revenue        → Bar chart          quarterly sales, growth as rising bars
    Growth on track         → Line + Projection   actual run-rate, then the path needed to stay on track
    Margins                 → Line + Reference    % over time with the ≥60% target band shaded
    Safety margin           → Profit/Loss line    crosses zero, so segments are sign-coloured
    Burn                    → Bar chart           quarterly EBITDA, loss quarters below zero
    Cash conversion         → Area + Reference    days falling toward the ≤30-day target zone
    Customer concentration  → Ring chart          share of revenue from the biggest customers

  Unknown metrics fall back to a line chart; metrics with no data keep the placeholder.
*/
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { MetricDTO, SeriesPoint } from "@/data/mock/kpi-api";
import type { GroupAccent } from "@/config/group-accents";
import { AreaChart, Area } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { Bar } from "@/components/charts/bar";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { LineChart } from "@/components/charts/line-chart";
import { Line } from "@/components/charts/line";
import { XAxis } from "@/components/charts/x-axis";
import { ReferenceArea } from "@/components/charts/reference-area";
import { ProjectionLine } from "@/components/charts/projection-line";
import { ProfitLossLine } from "@/components/charts/profit-loss-line";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";

type ChartKind = "bar" | "projection" | "line-target" | "profit-loss" | "area-target" | "ring" | "line";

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
};

const ASPECT = "4.2 / 1";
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
  accent,
  children,
  legend,
  range,
}: {
  metric: MetricDTO;
  accent: GroupAccent;
  children: React.ReactNode;
  legend?: React.ReactNode;
  /** Overrides the period range shown in the caption. */
  range?: string;
}) {
  return (
    <figure className={cn("relative rounded-2xl border border-line px-3 pb-2 pt-3 sm:px-4", accent.tint)}>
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

function BandSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="inline-block size-2.5 rounded-[3px]" style={{ background: color, opacity: 0.25 }} />
      {label}
    </span>
  );
}

export function MetricChart({ metric, accent }: { metric: MetricDTO; accent: GroupAccent }) {
  const spec = SPECS[metric.id] ?? { kind: "line" };
  const color = accent.color;
  const rows = useMemo(() => toTimeRows(metric.series), [metric.series]);
  const labels = useMemo(() => metric.series.map((p) => p.period), [metric.series]);

  if (spec.kind === "ring" && metric.breakdown?.length) {
    const ringColors = [color, `color-mix(in oklab, ${color} 65%, white)`, `color-mix(in oklab, ${color} 40%, white)`];
    const data = metric.breakdown.map((b, i) => ({ ...b, color: ringColors[i % ringColors.length] }));
    return (
      <Frame metric={metric} accent={accent}>
        <div className="flex items-center gap-6 py-1">
          <div className="relative w-[136px] shrink-0">
            <RingChart data={data} size={136} strokeWidth={10} ringGap={5}>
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
          <ul className="flex flex-col gap-2 text-xs text-ink-2">
            {data.map((d) => (
              <li key={d.label} className="flex items-center gap-2">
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

  if (!metric.series.length) return null;

  if (spec.kind === "bar") {
    const barRows = metric.series.map((p) => ({ name: p.period, value: p.value }));
    return (
      <Frame metric={metric} accent={accent}>
        <BarChart data={barRows} xDataKey="name" aspectRatio={ASPECT} margin={MARGIN} barGap={0.35}>
          <Bar dataKey="value" fill={color} lineCap={4} />
          <BarXAxis maxLabels={6} />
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
        accent={accent}
        range={`${metric.series[0].period} – ${lastForecast?.period ?? metric.series[metric.series.length - 1].period}`}
        legend={
          <>
            <LegendSwatch color={color} label="Actual" />
            <LegendSwatch color={color} label="On-track path" dashed />
          </>
        }
      >
        <LineChart data={rows} aspectRatio={ASPECT} margin={{ ...MARGIN, bottom: 10 }} xDomain={xDomain} xDomainSlotCount={rows.length + ahead.length}>
          <Line dataKey="value" stroke={color} strokeWidth={2} />
          {forecast.length ? (
            <ProjectionLine data={forecast} stroke={color} strokeDasharray="5 5" areaFill="gradient" areaColor={color} areaOpacity={0.14} showEndMarker />
          ) : null}
        </LineChart>
      </Frame>
    );
  }

  if (spec.kind === "profit-loss") {
    return (
      <Frame
        metric={metric}
        accent={accent}
        legend={
          <>
            <LegendSwatch color="var(--color-pos)" label="Above zero" />
            <LegendSwatch color="var(--color-neg)" label="Below zero" />
          </>
        }
      >
        <LineChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
          {/* ProfitLossLine doesn't register a series, so the y-scale would default to 0–100 and
              clip the negative quarters. An invisible Line on the same key sizes the scale. */}
          <Line dataKey="value" stroke="transparent" strokeWidth={0} showHighlight={false} animate={false} />
          <ProfitLossLine dataKey="value" strokeWidth={2.25} positiveColor="var(--color-pos)" negativeColor="var(--color-neg)" />
          <XAxis numTicks={6} tickMode="data" labels={labels} hoverEffect="none" />
        </LineChart>
      </Frame>
    );
  }

  if (spec.kind === "area-target" && spec.band) {
    return (
      <Frame metric={metric} accent={accent} legend={<BandSwatch color={color} label={spec.band.label} />}>
        <AreaChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
          <ReferenceArea y1={spec.band.y1} y2={spec.band.y2} fill={color} fillOpacity={0.1} stroke={color} strokeStyle="dashed" />
          <Area dataKey="value" fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2} showHighlight={false} />
          <XAxis numTicks={6} tickMode="data" labels={labels} hoverEffect="none" />
        </AreaChart>
      </Frame>
    );
  }

  // line-target and the generic line fallback
  return (
    <Frame metric={metric} accent={accent} legend={spec.band ? <BandSwatch color={color} label={spec.band.label} /> : undefined}>
      <LineChart data={rows} aspectRatio={ASPECT} margin={MARGIN}>
        {spec.band ? (
          <ReferenceArea y1={spec.band.y1} y2={spec.band.y2} fill={color} fillOpacity={0.1} stroke={color} strokeStyle="dashed" />
        ) : null}
        <Line dataKey="value" stroke={color} strokeWidth={2} />
        <XAxis numTicks={6} tickMode="data" labels={labels} hoverEffect="none" />
      </LineChart>
    </Frame>
  );
}
