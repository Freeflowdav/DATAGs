/*
  One metric on the Metrics page. The chart is open by default; the round button on the right minimises the card
  to its summary row (name, status, value, change) and opens it again. The parent remembers which cards are
  minimised, so the choice survives a reload.

    Summary row   name (search match highlighted) · health · definition | value · change | minimise
    Open body     target · score · compared with | the metric's chart (same charts as the KPI page) | note
*/
import { useId } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRightIcon, CaretDownIcon, InfoIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { metricAnchor, metricPath, type Kpi } from "@/config/kpis";
import type { MetricDTO } from "@/data/mock/kpi-api";
import { ChangeIndicator, HealthBadge } from "../kpi/change";
import { MetricChart } from "../kpi/metric-chart";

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
  open,
  onToggle,
  query,
}: {
  kpi: Kpi;
  metric: MetricDTO;
  open: boolean;
  onToggle: () => void;
  query: string;
}) {
  const reduce = useReducedMotion();
  const bodyId = useId();
  const titleId = `${metricAnchor(metric)}-title`;
  const scored = metric.value.raw !== null;

  return (
    <section
      id={metricAnchor(metric)}
      aria-labelledby={titleId}
      className={cn(
        "card scroll-mt-[176px] overflow-hidden transition-shadow",
        !open && "shadow-none",
      )}
    >
      {/* Summary row: always visible */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(140px,auto)_auto] sm:gap-x-6 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={titleId} className="text-[16px] font-medium tracking-[-0.015em] text-ink">
              <Highlight text={metric.name} query={query} />
            </h3>
            <HealthBadge tone={scored ? metric.status.tone : "not_scored"} label={scored ? metric.status.label : "Not scored"} />
          </div>
          <p className="mt-1 max-w-[64ch] text-[13px] leading-[1.5] text-ink-2">
            <Highlight text={metric.definition} query={query} />
          </p>
        </div>

        <div className="col-start-1 row-start-2 flex items-baseline gap-3 sm:col-start-auto sm:row-start-auto sm:flex-col sm:items-end sm:gap-1">
          <span className="tabular whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.03em] text-ink">{metric.value.display}</span>
          <ChangeIndicator change={metric.change} showComparison={false} />
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="col-start-2 row-start-1 grid size-9 shrink-0 place-items-center self-start rounded-full border border-line-2 bg-white text-ink-2 transition hover:border-ink/25 hover:text-ink sm:col-start-auto sm:row-start-auto sm:self-center"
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
            <div className="flex flex-col gap-4 border-t border-line px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
              <dl className="flex flex-wrap gap-x-8 gap-y-3">
                <Fact label="Target">
                  {metric.target?.display ?? "None set"}
                  {metric.target && metric.target.met !== null ? (
                    <span className={cn("ml-1.5 font-normal", metric.target.met ? "text-pos" : "text-ink-3")}>
                      · {metric.target.met ? "Met" : "Not yet"}
                    </span>
                  ) : null}
                </Fact>
                <Fact label="Score">{metric.score !== null ? `${metric.score}/100` : "Not scored"}</Fact>
                <Fact label="Compared with">{metric.change?.comparedTo ?? "—"}</Fact>
              </dl>

              <MetricChart metric={metric} />

              {metric.unavailableReason ? (
                <p className="flex items-start gap-2 rounded-xl bg-plot px-3.5 py-2.5 text-[13px] leading-[1.5] text-ink-2">
                  <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" />
                  {metric.unavailableReason}
                </p>
              ) : null}

              {kpi.enabled ? (
                <Link
                  to={metricPath(kpi, metric)}
                  className="inline-flex w-fit items-center gap-1 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink"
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
