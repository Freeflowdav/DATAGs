import { Link } from "react-router-dom";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { hasMetricPage, metricAnchor, metricPath, type Kpi } from "@/config/kpis";
import type { MetricDTO, MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "../primitives";
import { cn } from "@/lib/utils";
import { groupAccent, type GroupAccent } from "@/config/group-accents";
import { ChangeIndicator, HealthBadge } from "./change";
import { MetricChart } from "./metric-chart";
import { ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

export function MetricSection({
  kpi,
  metric,
  accent,
  state = "ready",
  onRetry,
}: {
  kpi: Kpi;
  metric: MetricDTO;
  accent: GroupAccent;
  /** loading: skeleton facts + chart · error: card-level error with Retry · empty: no value yet. */
  state?: DataState;
  onRetry?: () => void;
}) {
  // Empty = nothing to show at all. A metric with no value but sample chart data (e.g. Growth on track) is not empty.
  const hasChartData = metric.series.length > 0 || (metric.breakdown?.length ?? 0) > 0;
  const empty = state === "empty" || (state === "ready" && metric.value.raw === null && !hasChartData);
  const id = metricAnchor(metric);
  const titleId = `${id}-title`;
  return (
    <Card
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
      aria-busy={state === "loading" || undefined}
      className="scroll-mt-[156px] p-6 outline-none focus-visible:ring-2 focus-visible:ring-data/40 xl:scroll-mt-[104px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 id={titleId} className="text-[17px] font-medium tracking-[-0.015em] text-ink">{metric.name}</h3>
            {state === "loading" ? <Skeleton className="h-5 w-16 rounded-full" /> : state === "error" ? null : <HealthBadge tone={empty ? "not_scored" : metric.status.tone} label={empty ? "Not scored" : metric.status.label} />}
          </div>
          <p className="mt-1 max-w-[62ch] text-[13px] leading-[1.5] text-ink-2">{metric.definition}</p>
        </div>
        {hasMetricPage(kpi, metric) ? (
          <Link
            to={metricPath(kpi, metric)}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink"
          >
            View details
            <ArrowUpRightIcon className="size-3.5" aria-hidden />
            <span className="sr-only"> for {metric.name}</span>
          </Link>
        ) : null}
      </div>

      {state === "error" ? (
        <ErrorState
          className="mt-5 rounded-2xl border border-neg/20 bg-[#fdeeec]/60"
          title={`Couldn’t load ${metric.name.toLowerCase()}`}
          body="We couldn’t reach the scoring service. Your filings and scores are safe."
          onRetry={onRetry}
        />
      ) : (
      <div className="mt-5 flex flex-col gap-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 sm:divide-x sm:divide-line [&>div:not(:first-child)]:sm:pl-5">
          <Fact label="Current">
            {state === "loading" ? <Skeleton className="mt-1 h-6 w-24" /> : <span className="tabular text-[22px] leading-tight tracking-[-0.03em] text-ink">{empty ? "—" : metric.value.display}</span>}
          </Fact>
          <Fact label="Change">
            {state === "loading" ? <Skeleton className="mt-1.5 h-4 w-20" /> : <ChangeIndicator change={empty ? null : metric.change} showComparison={false} />}
            {!empty && state !== "loading" && metric.change ? <span className="block text-[11px] text-ink-3">vs {metric.change.comparedTo}</span> : null}
          </Fact>
          <Fact label="Target">
            {state === "loading" ? <Skeleton className="mt-1.5 h-4 w-16" /> : <span className="text-sm font-medium text-ink">{metric.target?.display ?? "—"}</span>}
            {state !== "loading" && !empty && metric.target && metric.target.met !== null ? (
              <span className={metric.target.met ? "block text-[11px] text-pos" : "block text-[11px] text-ink-3"}>
                {metric.target.met ? "Met" : "Not yet"}
              </span>
            ) : null}
          </Fact>
        </dl>
        <MetricChart metric={empty ? { ...metric, series: [], breakdown: undefined, unavailableReason: undefined } : metric} accent={accent} state={state === "loading" ? "loading" : "ready"} />
      </div>
      )}
      {state === "loading" ? <LoadingLabel>Loading {metric.name}</LoadingLabel> : null}
      {state !== "loading" && state !== "error" && metric.unavailableReason ? (
        <p className="mt-4 rounded-xl bg-sunk px-3.5 py-2.5 text-[13px] text-ink-2">{metric.unavailableReason}</p>
      ) : null}
    </Card>
  );
}

export function MetricGroupSection({ kpi, group }: { kpi: Kpi; group: MetricGroupDTO }) {
  const id = `group-${group.id}`;
  const accent = groupAccent(group.id);
  const Icon = accent.icon;
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <div id={id} tabIndex={-1} className="flex scroll-mt-[156px] items-center gap-3.5 pt-2 outline-none xl:scroll-mt-[104px]">
        <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-2xl border border-white shadow-[inset_0_1px_0_#fff,0_6px_16px_-8px_rgb(60_40_140/0.35)]", accent.tint, accent.tone)}>
          <Icon className="size-5" />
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
