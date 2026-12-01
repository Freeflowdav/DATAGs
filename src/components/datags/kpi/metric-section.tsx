import { Link } from "react-router-dom";
import { ArrowUpRight, ChartSpline } from "lucide-react";
import { metricAnchor, metricPath, type Kpi } from "@/config/kpis";
import type { MetricDTO, MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "../primitives";
import { cn } from "@/lib/utils";
import { groupAccent, type GroupAccent } from "@/config/group-accents";
import { ChangeIndicator, HealthBadge } from "./change";
import { MetricChart } from "./metric-chart";

/** Stand-in for the trend chart until charts are wired to `metric.series`. */
function ChartPlaceholder({ metric, accent }: { metric: MetricDTO; accent: GroupAccent }) {
  const periods = metric.series.map((p) => p.period);
  return (
    <div
      role="img"
      aria-label={`Chart placeholder for ${metric.name}`}
      className={cn("relative grid h-32 place-items-center overflow-hidden rounded-2xl border border-dashed border-line-2", accent.tint)}
    >
      <div aria-hidden className={cn("hatch absolute inset-0", accent.hatch)} />
      <div className="relative flex flex-col items-center gap-1 text-center">
        <ChartSpline className={cn("size-5", accent.tone)} strokeWidth={1.6} aria-hidden />
        <p className="text-xs font-medium text-ink-2">Chart placeholder</p>
        <p className="text-[11px] text-ink-3">
          {periods.length ? `${periods[0]} – ${periods[periods.length - 1]}` : "No data yet"}
        </p>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

export function MetricSection({ kpi, metric, accent }: { kpi: Kpi; metric: MetricDTO; accent: GroupAccent }) {
  const id = metricAnchor(metric);
  const titleId = `${id}-title`;
  return (
    <Card
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
      className="scroll-mt-[156px] p-6 outline-none focus-visible:ring-2 focus-visible:ring-data/40 xl:scroll-mt-[104px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 id={titleId} className="text-[17px] font-medium tracking-[-0.015em] text-ink">{metric.name}</h3>
            <HealthBadge tone={metric.status.tone} label={metric.status.label} />
          </div>
          <p className="mt-1 max-w-[62ch] text-[13px] leading-[1.5] text-ink-2">{metric.definition}</p>
        </div>
        <Link
          to={metricPath(kpi, metric)}
          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink"
        >
          View details
          <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only"> for {metric.name}</span>
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 sm:divide-x sm:divide-line [&>div:not(:first-child)]:sm:pl-5">
          <Fact label="Current">
            <span className="tabular text-[22px] leading-tight tracking-[-0.03em] text-ink">{metric.value.display}</span>
          </Fact>
          <Fact label="Change">
            <ChangeIndicator change={metric.change} showComparison={false} />
            {metric.change ? <span className="block text-[11px] text-ink-3">vs {metric.change.comparedTo}</span> : null}
          </Fact>
          <Fact label="Target">
            <span className="text-sm font-medium text-ink">{metric.target?.display ?? "—"}</span>
            {metric.target && metric.target.met !== null ? (
              <span className={metric.target.met ? "block text-[11px] text-pos" : "block text-[11px] text-ink-3"}>
                {metric.target.met ? "Met" : "Not yet"}
              </span>
            ) : null}
          </Fact>
        </dl>
        {metric.series.length || metric.breakdown?.length ? (
          <MetricChart metric={metric} accent={accent} />
        ) : (
          <ChartPlaceholder metric={metric} accent={accent} />
        )}
      </div>

      {metric.unavailableReason ? (
        <p className="mt-4 rounded-xl bg-sunk px-3.5 py-2.5 text-[13px] text-ink-2">{metric.unavailableReason}</p>
      ) : null}
    </Card>
  );
}

export function MetricGroupSection({ kpi, group, index }: { kpi: Kpi; group: MetricGroupDTO; index: number }) {
  const id = `group-${group.id}`;
  const accent = groupAccent(group.id, index);
  const Icon = accent.icon;
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <div id={id} tabIndex={-1} className="flex scroll-mt-[156px] items-center gap-3.5 pt-2 outline-none xl:scroll-mt-[104px]">
        <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-2xl border border-white shadow-[inset_0_1px_0_#fff,0_6px_16px_-8px_rgb(60_40_140/0.35)]", accent.tint, accent.tone)}>
          <Icon className="size-5" strokeWidth={1.8} />
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-[22px] font-medium tracking-[-0.02em] text-ink">{group.name}</h2>
          <p className="mt-0.5 text-[13px] text-ink-3">{group.description}</p>
        </div>
      </div>
      {group.metrics.map((m) => (
        <MetricSection key={m.id} kpi={kpi} metric={m} accent={accent} />
      ))}
    </section>
  );
}
