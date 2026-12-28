/*
  The parts of Assessment history: one run as a row that opens, and what a run recalculated, changed and failed at.
  A failure's reason shows on the closed row, so nobody has to open it to find out what went wrong.
*/
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, CaretDownIcon, CircleNotchIcon, ClockIcon, LightningIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { findKpi, kpiPath } from "@/config/kpis";
import { changesFor, isFailure, measureAnchor, metricName, type AssessmentRun, type RunFailure, type RunStatus } from "@/data/assessment-runs";
import type { Change } from "@/data/mock/kpi-api";
import { ChangeIndicator } from "@/components/datags/kpi/change";
import { Pill } from "@/components/datags/primitives";

/** The columns every row and the header above them share, from the lg breakpoint. Below it a row is two lines beside its
    icon: what started it with what it recalculated, and the result with its status (on a phone, under them). */
export const RUN_COLUMNS = "lg:grid-cols-[36px_minmax(0,1.35fr)_minmax(0,1fr)_152px_136px_20px]";

export const timeOf = (iso: string) => iso.slice(11, 16);
export const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const KIND = { event: "Event-driven", scheduled: "Scheduled" } as const;

/** Points up or down against the previous run. Null when there was no earlier run. */
export function pointsChange(before: number | null, after: number): Change | null {
  if (before === null) return null;
  const by = after - before;
  return {
    direction: by > 0 ? "up" : by < 0 ? "down" : "flat",
    isPositive: by === 0 ? null : by > 0,
    display: by === 0 ? "No change" : `${by > 0 ? "+" : "−"}${Math.abs(by)} ${Math.abs(by) === 1 ? "pt" : "pts"}`,
    comparedTo: "previous run",
  };
}

function Points({ before, after }: { before: number | null; after: number }) {
  const change = pointsChange(before, after);
  if (!change) return <span className="text-sm text-ink-3">First score</span>;
  return change.direction === "flat" ? <span className="text-sm text-ink-3">No change</span> : <ChangeIndicator change={change} showComparison={false} />;
}

export function RunStatusLabel({ status }: { status: RunStatus }) {
  if (status === "running") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-action">
        <CircleNotchIcon aria-hidden className="size-3.5 animate-spin" />
        Running
      </span>
    );
  }
  if (status === "completed") return <Pill tone="healthy">Completed</Pill>;
  if (status === "partial") return <Pill tone="warn">Partly completed</Pill>;
  return <Pill tone="critical">Failed</Pill>;
}

function took(seconds: number) {
  if (seconds < 60) return `${seconds} sec`;
  const m = Math.floor(seconds / 60);
  return seconds % 60 ? `${m} min ${seconds % 60} sec` : `${m} min`;
}

/** Why something failed, what happens next and where to fix it. */
export function FailureNote({ title, failure }: { title: string; failure: RunFailure }) {
  return (
    <div className="flex gap-3">
      <WarningCircleIcon aria-hidden className={cn("mt-0.5 size-[18px] shrink-0", failure.fix ? "text-warn" : "text-ink-3")} />
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-0.5 max-w-[68ch] text-sm leading-[1.55] text-ink-2">
          {failure.reason} {failure.next}
        </p>
        {failure.fix ? (
          <Link to={failure.fix.to} className="mt-2 inline-flex min-h-6 items-center gap-1 text-sm font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink">
            {failure.fix.label}
            <ArrowRightIcon aria-hidden className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/** One run. Closed: what started it, what it recalculated, the result and its status. Open: measure by measure. */
export function RunRow({ run, runs, defaultOpen = false }: { run: AssessmentRun; runs?: AssessmentRun[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const kpi = findKpi(run.kpiId);
  const { scoreBefore, measures } = changesFor(run, runs);
  const failed = run.results.filter(isFailure);
  const scored = run.results.length - failed.length;
  const Icon = run.kind === "event" ? LightningIcon : ClockIcon;
  const names = run.results.map((r) => metricName(run.kpiId, r.metricId));
  const what = run.scope === "measures" ? names.join(", ") : "Whole KPI";
  const reason = run.failure
    ? run.failure.reason
    : failed.length
      ? `${failed.map((f) => metricName(run.kpiId, f.metricId)).join(", ")} not scored: ${failed[0]!.failure.reason}`
      : null;

  return (
    <li data-run={run.status}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "grid w-full grid-cols-[36px_minmax(0,1fr)_auto_20px] items-start gap-x-4 gap-y-2 px-4 py-4 text-left transition-colors duration-150 hover:bg-ink/[0.025] focus-visible:-outline-offset-2 sm:grid-cols-[36px_minmax(0,1fr)_112px_128px_20px] sm:px-6 lg:gap-y-3",
          RUN_COLUMNS,
        )}
      >
        <span aria-hidden className={cn("grid size-9 place-items-center rounded-[10px]", run.kind === "event" ? "bg-action-50 text-action" : "bg-ink/[0.05] text-ink-2")}>
          <Icon className="size-[18px]" />
        </span>

        <span className="col-[2/4] min-w-0 sm:col-[2/3]">
          <span className="block text-[15px] font-medium leading-5 text-ink">{run.trigger}</span>
          <span className="tabular mt-1 block text-sm leading-5 text-ink-2">
            {KIND[run.kind]} · {timeOf(run.startedAt)}
          </span>
        </span>

        <span className="col-[2/4] row-start-2 min-w-0 text-sm leading-5 sm:col-[2/3] lg:col-[3/4] lg:row-start-1">
          <span className="sr-only">Recalculated: </span>
          <span className="text-ink lg:block">{kpi?.name}</span>
          <span aria-hidden className="text-ink-3 lg:hidden"> · </span>
          <span className="text-ink-2 lg:mt-1 lg:block">{what}</span>
        </span>

        <span className="col-[2/3] row-start-3 flex min-w-0 flex-wrap items-baseline gap-x-3 sm:col-[3/4] sm:row-[1/3] sm:block lg:col-[4/5] lg:row-[1/2]">
          {run.score !== null ? (
            <>
              <span className="sr-only">Result: </span>
              <span className="tabular block text-[20px] leading-5 tracking-[-0.02em] text-ink">
                {run.score}
                <span className="text-xs tracking-normal text-ink-3"> /100</span>
              </span>
              <span className="block leading-5 sm:mt-1">
                <Points before={scoreBefore} after={run.score} />
              </span>
            </>
          ) : run.status === "running" ? (
            <span className="block text-sm leading-5 text-ink-2">Working on it</span>
          ) : (
            <>
              <span className="block text-sm leading-5 text-ink">Score kept</span>
              {scoreBefore !== null ? <span className="tabular block text-sm leading-5 text-ink-2 sm:mt-1">Still {scoreBefore}</span> : null}
            </>
          )}
        </span>

        <span className="col-[3/5] row-start-3 justify-self-end leading-5 sm:col-[4/5] sm:row-start-1 sm:justify-self-start lg:col-[5/6]">
          <span className="sr-only">Status: </span>
          <RunStatusLabel status={run.status} />
        </span>

        <CaretDownIcon
          aria-hidden
          className={cn("col-[4/5] row-start-1 mt-0.5 size-4 justify-self-end text-ink-3 transition-transform duration-150 sm:col-[5/6] lg:col-[6/7]", open && "rotate-180")}
        />

        {reason && !open ? (
          <span className={cn("col-[2/-1] text-sm leading-5 lg:col-[2/6]", run.failure ? "text-ink-2" : "text-warn")}>{reason}</span>
        ) : null}
      </button>

      <div id={panelId} hidden={!open} className="px-4 pb-6 sm:px-6 lg:pl-[76px]">
        <div className="flex flex-col gap-6 border-t border-line pt-5">
          {run.failure ? <FailureNote title="The run stopped" failure={run.failure} /> : null}
          {failed.map((f) => (
            <FailureNote key={f.metricId} title={`${metricName(run.kpiId, f.metricId)} couldn’t be scored`} failure={f.failure} />
          ))}

          {measures.length ? (
            <table className="w-full text-left text-sm">
              <caption className="mb-2 text-left text-sm font-medium text-ink">Results by measure</caption>
              <thead className="text-xs text-ink-3">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 pr-3 font-normal">Measure</th>
                  <th scope="col" className="hidden px-3 py-2 font-normal sm:table-cell">Figure</th>
                  <th scope="col" className="px-3 py-2 text-right font-normal">Score</th>
                  <th scope="col" className="py-2 pl-3 text-right font-normal">
                    <span className="sm:hidden">Change</span>
                    <span className="hidden sm:inline">Since previous run</span>
                  </th>
                </tr>
              </thead>
              <tbody className="tabular divide-y divide-line">
                {measures.map((m) => (
                  <tr key={m.metricId}>
                    <th scope="row" className="py-3 pr-3 font-normal">
                      <Link to={`${kpiPath({ id: run.kpiId })}#${measureAnchor(run.kpiId, m.metricId)}`} className="font-medium text-ink underline decoration-transparent underline-offset-4 hover:decoration-line-2">
                        {m.name}
                      </Link>
                      <span className="mt-0.5 block text-ink-2 sm:hidden">
                        <FromTo from={m.before?.figure} to={m.after.figure} />
                      </span>
                      {m.why ? <span className="mt-1 block max-w-[48ch] leading-5 text-ink-2">{m.why}</span> : null}
                    </th>
                    <td className="hidden px-3 py-3 text-ink-2 sm:table-cell">
                      <FromTo from={m.before?.figure} to={m.after.figure} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-ink-2">
                      <FromTo from={m.before?.score} to={m.after.score} />
                    </td>
                    <td className="whitespace-nowrap py-3 pl-3 text-right">
                      <Points before={m.before?.score ?? null} after={m.after.score} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}

          <dl className="flex flex-wrap gap-x-10 gap-y-4 text-sm">
            <Detail label="Based on filings up to">{run.basis}</Detail>
            {run.results.length ? (
              <Detail label="Measures scored">
                {scored} of {run.results.length}
              </Detail>
            ) : null}
            {run.seconds !== null ? <Detail label="Took">{took(run.seconds)}</Detail> : null}
            <Detail label="Run">{run.id.replace("run-", "#")}</Detail>
          </dl>
        </div>
      </div>
    </li>
  );
}

/** "42 → 77", read out as "from 42 to 77". Unchanged and first values show once. */
function FromTo({ from, to }: { from?: string | number; to: string | number }) {
  if (from === undefined || from === to) return <span className="text-ink">{to}</span>;
  return (
    <>
      <span className="sr-only">from </span>
      {from}
      <span aria-hidden className="mx-1.5 text-ink-3">→</span>
      <span className="sr-only"> to </span>
      <span className="text-ink">{to}</span>
    </>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="tabular mt-1 text-ink">{children}</dd>
    </div>
  );
}
