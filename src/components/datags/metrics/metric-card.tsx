/*
  One metric on the Metrics page. The chart is open by default; the round button on the right minimises the card
  to its summary row (name, status, value, change) and opens it again. The parent remembers which cards are
  minimised, so the choice survives a reload.

    Summary row   icon · name (search match highlighted) · health · definition | sparkline | value · change | minimise
    Open body     target · score (with bar) · compared with | the metric's chart (same charts as the KPI page) | note
                  A metric with no target (Talent Pool's) is an observation: no health badge, and the cohort
                  median where the target would be. Its notes show under the chart, as on the KPI page.

  Every card has the same faint violet wash in its corner and a violet icon tile, like the KPI pages; groups
  are told apart by icon and name. Everything that shows data (sparkline, score bar, chart) is in the primary violet, the same as the KPI pages.
*/
import { useId } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRightIcon, CaretDownIcon, InfoIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { hasMetricPage, kpiPath, metricAnchor, metricPath, type Kpi } from "@/config/kpis";
import type { GroupAccent } from "@/config/group-accents";
import type { MetricDTO } from "@/data/mock/kpi-api";
import { ChangeIndicator, HealthBadge } from "../kpi/change";
import { MetricChart } from "../kpi/metric-chart";
import { SOURCE_MEANING, SourceLabel } from "../report/financial-gap/shared";
import { describeTrend } from "../kpi/chart-a11y";
import { MedianFact, MetricNotes } from "../kpi/metric-section";
import { HueTile, MiniBars, ScoreBar, Sparkline } from "./graphics";
import { metricIcon } from "./metric-icons";

const EASE = [0.16, 1, 0.3, 1] as const;

/** `text` with every case-insensitive match of `query` marked. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded-[3px] bg-data-100 px-0.5 text-inherit">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[11px] text-ink-3">{label}</dt>
      <dd className="text-[13px] font-medium text-ink">{children}</dd>
    </div>
  );
}

export function MetricCard({
  kpi,
  metric,
  accent,
  open,
  onToggle,
  query,
}: {
  kpi: Kpi;
  metric: MetricDTO;
  accent: GroupAccent;
  open: boolean;
  onToggle: () => void;
  query: string;
}) {
  const reduce = useReducedMotion();
  const bodyId = useId();
  const titleId = `${metricAnchor(metric)}-title`;
  const scored = metric.value.raw !== null;
  const observed = !metric.target;
  const hue = accent.hue;
  const s = metric.series;
  const span = s.length > 1 ? `${s[0].period} – ${s[s.length - 1].period}` : metric.breakdown?.length ? "Breakdown" : "";
  const graphic =
    s.length > 1 ? (
      <Sparkline series={s} dashed={metric.isSample} />
    ) : metric.breakdown?.length ? (
      <MiniBars slices={metric.breakdown} />
    ) : null;
  // The mini chart says its trend to screen readers; the full chart and its table open with the card.
  const trendText = graphic ? describeTrend(metric, {}) : null;
  const trend = graphic ? (
    <span className="flex flex-col items-end gap-1" title={metric.isSample ? `${span} · sample data` : span}>
      {trendText ? <span className="sr-only">{trendText}</span> : null}
      <span aria-hidden={trendText ? true : undefined} className="contents">{graphic}</span>
      <span className="tabular whitespace-nowrap text-[11px] leading-none text-ink-3">
        {span}
        {metric.isSample ? " · sample" : ""}
      </span>
    </span>
  ) : null;

  return (
    <section
      id={metricAnchor(metric)}
      aria-labelledby={titleId}
      className={cn(
        "card relative isolate scroll-mt-[176px] overflow-hidden transition-shadow",
        !open && "shadow-none",
        "corner-wash",
      )}
      style={({ "--wash": hue.aura } as React.CSSProperties)}
    >
      {/* Summary row: always visible */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_minmax(120px,auto)_auto] sm:gap-x-6 sm:px-6 sm:py-5">
        <span className="self-start">
          <HueTile hue={hue} icon={metricIcon(metric.id, accent.icon)} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={titleId} className="text-[16px] font-medium text-ink">
              <Highlight text={metric.name} query={query} />
            </h3>
            {observed && scored ? null : <HealthBadge tone={scored ? metric.status.tone : "not_scored"} label={scored ? metric.status.label : "Not scored"} />}
            {metric.source ? <SourceLabel source={metric.source} /> : null}
          </div>
          <p className="mt-1 max-w-[64ch] text-sm leading-[1.6] text-ink-2">
            <Highlight text={metric.definition} query={query} />
          </p>
        </div>

        <div className="max-sm:hidden">{trend}</div>

        <div className="col-span-3 col-start-1 row-start-2 flex min-w-0 items-center justify-between gap-3 nest rounded-[14px] bg-surface/70 px-3 py-2 ring-1 ring-ink/[0.05] sm:col-span-1 sm:rounded-none sm:bg-transparent sm:p-0 sm:ring-0 sm:col-start-auto sm:row-start-auto sm:flex-col sm:items-end sm:justify-center sm:gap-1">
          <span className={"flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 sm:flex-col sm:items-end sm:gap-1"}>
          <span className="tabular whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.03em] text-ink">{metric.value.display}</span>
          {metric.change ? <ChangeIndicator change={metric.change} showComparison={false} /> : null}
          </span>
          <span className="shrink-0 pr-1 sm:hidden">{trend}</span>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="col-start-3 row-start-1 grid size-9 shrink-0 place-items-center self-start rounded-full border border-line-2 bg-surface text-ink-2 transition hover:border-ink/25 hover:text-ink sm:col-start-auto sm:row-start-auto sm:self-center"
        >
          <span className="sr-only">{open ? `Minimise ${metric.name}` : `Show ${metric.name} chart`}</span>
          <CaretDownIcon aria-hidden weight="bold" className={cn("size-4 transition-transform duration-300", !open && "-rotate-90")} />
        </button>
      </div>

      {/* Open body: facts, chart, note */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            id={bodyId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 border-t border-line/70 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
              <dl className="flex flex-wrap gap-x-8 gap-y-3">
                {metric.partOf ? null : observed ? (
                  <Fact label="Cohort median">
                    <MedianFact metric={metric} />
                  </Fact>
                ) : (
                  <Fact label="Target">
                    {metric.target?.display ?? "None set"}
                    {metric.target && metric.target.met !== null ? (
                      <span className={cn("ml-1.5 font-normal", metric.target.met ? "text-pos" : "text-ink-3")}>
                        · {metric.target.met ? "Met" : "Not yet"}
                      </span>
                    ) : null}
                  </Fact>
                )}
                {metric.partOf ? <Fact label="Explains">{metric.partOf}</Fact> : (
                <Fact label="Score">
                  {metric.score !== null ? (
                    <span className="flex items-center gap-2.5">
                      <span className="tabular">{metric.score}/100</span>
                      <span className="w-20">
                        <ScoreBar score={metric.score} />
                      </span>
                    </span>
                  ) : (
                    "Not scored"
                  )}
                </Fact>
                )}
                {metric.change ? <Fact label="Compared with">{metric.change.comparedTo}</Fact> : null}
                {metric.source ? <Fact label="Source">{SOURCE_MEANING[metric.source]}</Fact> : null}
              </dl>

              <MetricChart metric={metric} />

              {metric.notes?.length ? <MetricNotes notes={metric.notes} /> : null}

              {metric.unavailableReason ? (
                <p className="flex items-start gap-2 nest nest-flush rounded-xl bg-plot px-3.5 py-2.5 text-sm leading-[1.6] text-ink-2">
                  <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" />
                  {metric.unavailableReason}
                </p>
              ) : null}

              {kpi.enabled ? (
                <Link
                  to={hasMetricPage(kpi, metric) ? metricPath(kpi, metric) : `${kpiPath(kpi)}#${metricAnchor(metric)}`}
                  className={cn(skiperUnderline, "w-fit gap-1 text-[13px] font-medium text-ink")}
                >
                  View details
                  <ArrowUpRightIcon aria-hidden className="size-3.5" />
                  <span className="sr-only"> for {metric.name}</span>
                </Link>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
