import { Link } from "react-router-dom";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { hasMetricPage, metricAnchor, metricPath, type Kpi } from "@/config/kpis";
import type { MetricDTO, MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "../primitives";
import { cn } from "@/lib/utils";
import { groupAccent, groupHue, type GroupAccent, type Hue } from "@/config/group-accents";
import { ChangeIndicator, HealthBadge } from "./change";
import { splitFigure } from "@/lib/figure";
import { useNewLook } from "@/lib/new-look";
import { MeasureCard } from "./compliance-records";
import { MetricChart } from "./metric-chart";
import { SourceTag } from "../report/financial-gap/shared";
import { ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";

/** The cohort median, as a fact beside the value: a reference, so it's never coloured as met or missed. */
export function MedianFact({ metric }: { metric: MetricDTO }) {
  if (!metric.peer) return <span className="text-sm font-medium text-ink">—</span>;
  return (
    <>
      <span className="text-sm font-medium text-ink">
        {metric.peer.display}
        {metric.peer.note ? <span className="font-normal text-ink-2"> {metric.peer.note}</span> : null}
      </span>
      <span className="block text-[11px] text-ink-3">Median of {metric.peer.groupSize} similar startups</span>
    </>
  );
}

/** Notes under a chart: what the numbers point to, in words, with a suggestion where one helps. */
export function MetricNotes({ notes, className }: { notes: NonNullable<MetricDTO["notes"]>; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {notes.map((n) => (
        <li key={n.title} className="nest nest-flush rounded-xl bg-sunk px-4 py-3 text-[13px] leading-[1.55] text-ink-2">
          <p className="font-medium text-ink">{n.title}</p>
          <p className="mt-0.5 max-w-[80ch]">{n.body}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * A figure with its unit set smaller and grey. "lead" is the metric's current value, the one figure to read first;
 * "plain" is a comparison beside it.
 */
function Figure({ display, size }: { display: string; size: "lead" | "plain" }) {
  const [figure, unit] = splitFigure(display);
  return size === "lead" ? (
    <span className="tabular inline-flex flex-wrap items-baseline gap-x-1.5 text-ink">
      <span className="text-[32px] leading-none tracking-[-0.035em]">{figure}</span>
      {unit ? <span className="text-[15px] leading-none text-ink-3">{unit}</span> : null}
    </span>
  ) : (
    // Inline text, so a long unit ("of needed departments") wraps after the figure instead of dropping below it.
    <span className="tabular block text-base leading-snug text-ink">
      <span className="font-medium">{figure}</span>
      {unit ? <span className="text-[13px] text-ink-3"> {unit}</span> : null}
    </span>
  );
}

/**
 * One fact in a metric's header: a label, the figure and a note. From the small breakpoint each fact is a subgrid
 * over three shared rows, so the labels, the figures (on one baseline) and the notes line up across the facts.
 */
function Fact({ label, value, note, className }: { label: string; value: React.ReactNode; note?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 sm:row-span-3 sm:grid sm:grid-rows-subgrid", className)}>
      <dt className="text-xs leading-4 text-ink-3">{label}</dt>
      <dd className="mt-2 sm:self-baseline">{value}</dd>
      {note ? <dd className="mt-1.5 text-xs leading-4 text-ink-3">{note}</dd> : null}
    </div>
  );
}

export function MetricSection({
  kpi,
  metric,
  accent,
  state = "ready",
  onRetry,
  index,
  hue,
}: {
  kpi: Kpi;
  metric: MetricDTO;
  accent: GroupAccent;
  /** Position on the page, shown as the report's two-digit block index. */
  index?: number;
  /** Talent Pool: the group's colour, washed faintly into the card's top corner. */
  hue?: Hue;
  /** loading: skeleton facts + chart · error: card-level error with Retry · empty: no value yet. */
  state?: DataState;
  onRetry?: () => void;
}) {
  // Empty = nothing to show at all. A metric with no value but sample chart data (e.g. Growth on track) is not empty.
  const hasChartData = !!metric.records || metric.series.length > 0 || (metric.breakdown?.length ?? 0) > 0;
  const empty = state === "empty" || (state === "ready" && metric.value.raw === null && !hasChartData);
  // A metric with no target is read as an observation: no Strong or Weak badge, and the cohort median where the
  // target would be.
  const observed = !metric.target;
  const compact = metric.layout === "compact";
  const id = metricAnchor(metric);
  const titleId = `${id}-title`;
  // Current, change (when there is one) and the target or cohort median: under the title, or beside it when compact.
  const loading = state === "loading";
  const facts = (
    <>
      {/* The current value leads: the largest figure, on its own line on a phone. */}
      <Fact
        label="Current"
        className="col-span-2 sm:col-span-1"
        value={loading ? <Skeleton className="h-8 w-24" /> : empty ? <span className="text-[32px] leading-none text-ink-3">—</span> : <Figure display={metric.value.display} size="lead" />}
        note={
          empty || loading ? undefined : metric.source ? (
            // Where the figure comes from, right under it.
            <>
              {metric.value.note ? `${metric.value.note} · ` : null}
              <SourceTag source={metric.source} />
            </>
          ) : (
            metric.value.note
          )
        }
      />
      {/* No change to report (no earlier figure yet): leave the fact out rather than show a dash. */}
      {loading || empty || metric.change ? (
        <Fact
          label="Change"
          value={loading ? <Skeleton className="h-4 w-20" /> : <ChangeIndicator change={empty ? null : metric.change} size="lg" showComparison={false} quietUnit />}
          note={!empty && !loading && metric.change ? `vs ${metric.change.comparedTo}` : undefined}
        />
      ) : null}
      {/* No cohort to compare with (a market size, say): leave the fact out too. */}
      {observed && !loading && !metric.peer ? null : observed ? (
        <Fact
          label="Cohort median"
          value={loading ? <Skeleton className="h-4 w-16" /> : metric.peer ? <Figure display={[metric.peer.display, metric.peer.note].filter(Boolean).join(" ")} size="plain" /> : <span className="text-ink-3">—</span>}
          note={!loading && metric.peer ? `Across ${metric.peer.groupSize} similar startups` : undefined}
        />
      ) : (
        <Fact
          label="Target"
          value={loading ? <Skeleton className="h-4 w-16" /> : metric.target ? <Figure display={metric.target.display} size="plain" /> : <span className="text-ink-3">—</span>}
          note={
            !loading && !empty && metric.target && metric.target.met !== null ? (
              <span className={metric.target.met ? "text-pos" : "text-data-2-ink"}>{metric.target.met ? "Met" : "Not yet"}</span>
            ) : undefined
          }
        />
      )}
    </>
  );
  return (
    <Card
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
      aria-busy={state === "loading" || undefined}
      className={cn("scroll-mt-[156px] p-6 outline-none focus-visible:ring-2 focus-visible:ring-action/40 sm:p-8 xl:scroll-mt-[104px]", hue && "corner-wash")}
      style={hue ? ({ "--wash": hue.aura } as React.CSSProperties) : undefined}
    >
      <div className={cn("flex flex-wrap items-start justify-between", compact ? "gap-x-10 gap-y-5" : "gap-3")}>
        {/* The report's block heading: a two-digit index, a display title and the coral asterisk. */}
        <div className={cn("grid min-w-0 flex-1 gap-x-3 gap-y-1", compact && "min-w-[220px]", index !== undefined && "sm:grid-cols-[36px_minmax(0,1fr)]")}>
          {index !== undefined ? (
            <span aria-hidden className="tabular text-[13px] font-medium text-ink-3 sm:pt-[5px]">
              {String(index).padStart(2, "0")}
            </span>
          ) : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 id={titleId} className="text-balance text-[19px] font-medium leading-[1.2] text-ink sm:text-[21px]">
                {metric.name}
                <span aria-hidden className="dg-asterisk ml-1 align-top text-[0.8em] text-data-2">*</span>
              </h3>
              {state === "loading" ? <Skeleton className="h-5 w-16 rounded-full" /> : state === "error" || (observed && !empty) ? null : <HealthBadge tone={empty ? "not_scored" : metric.status.tone} label={empty ? "Not scored" : metric.status.label} />}
            </div>
            {compact ? null : <p className="mt-1.5 max-w-[68ch] text-sm leading-[1.55] text-ink-2">{metric.definition}</p>}
          </div>
        </div>
        {/* Facts side by side with the same space either side of each divider: 32px on desktop. On a phone the current
            value takes the first row and the comparisons share the next. */}
        {compact && state !== "error" ? (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-flow-col sm:auto-cols-max sm:grid-cols-none sm:grid-rows-[auto_auto_auto] sm:gap-0 sm:divide-x sm:divide-line sm:[&>div]:px-8 sm:[&>div:first-child]:pl-0 sm:[&>div:last-child]:pr-0">{facts}</dl>
        ) : null}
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
          className="mt-5 rounded-2xl border border-neg/20 bg-neg-soft/60"
          title={`Couldn’t load ${metric.name.toLowerCase()}`}
          body="We couldn’t reach the scoring service. Your filings and scores are safe."
          onRetry={onRetry}
        />
      ) : (
      <div className="mt-6 flex flex-col gap-6">
        {compact ? null : <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 sm:gap-y-0 sm:divide-x sm:divide-line [&>div:not(:first-child)]:sm:pl-5">{facts}</dl>}
        <MetricChart metric={empty ? { ...metric, series: [], breakdown: undefined, unavailableReason: undefined } : metric} accent={accent} state={state === "loading" ? "loading" : "ready"} />
        {!empty && state !== "loading" && metric.notes?.length ? <MetricNotes notes={metric.notes} /> : null}
      </div>
      )}
      {state === "loading" ? <LoadingLabel>Loading {metric.name}</LoadingLabel> : null}
      {state !== "loading" && state !== "error" && metric.unavailableReason ? (
        <p className="nest nest-flush mt-4 rounded-xl bg-sunk px-3.5 py-2.5 text-[13px] text-ink-2">{metric.unavailableReason}</p>
      ) : null}
    </Card>
  );
}

export function MetricGroupSection({ kpi, group, startIndex }: { kpi: Kpi; group: MetricGroupDTO; startIndex?: number }) {
  const id = `group-${group.id}`;
  const accent = groupAccent(group.id);
  const Icon = accent.icon;
  // In the new look Talent Pool is as plain as the other KPIs: colour only in its charts.
  const newLook = useNewLook();
  const hue = newLook ? undefined : groupHue(kpi.id, group.id);
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <div id={id} tabIndex={-1} className="flex scroll-mt-[156px] items-center gap-3.5 pt-2 outline-none xl:scroll-mt-[104px]">
        <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-2xl border border-raise shadow-[inset_0_1px_0_var(--color-raise),0_6px_16px_-8px_rgb(18_17_24/0.21)]", hue?.tint ?? accent.tint, hue?.tone ?? accent.tone)}>
          <Icon className="size-5" />
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-[22px] font-medium tracking-[-0.02em] text-ink">{group.name}</h2>
        </div>
      </div>
      {/* A group scored as one measure is one card: its metrics are tiles in it, and their records open in a dialog. */}
      {group.measure ? <MeasureCard name={group.name} measure={group.measure} metrics={group.metrics} wash={hue?.aura} /> : group.metrics.map((m, i) => (
        <MetricSection key={m.id} kpi={kpi} metric={m} accent={accent} hue={hue} index={startIndex !== undefined ? startIndex + i : undefined} />
      ))}
    </section>
  );
}
