/*
  7. Improve this read: what's missing → what it unlocks → the action that fixes it. Progress is written out
  ("0 of 4 data sources complete") and each row's status is icon + text. Things that don't need effort now sit in
  a collapsed "Not a priority right now" row.

  Investor variant: the same rows read as diligence questions, with no upload actions.
  TODO(copy): final wording for the investor's diligence questions.
*/
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { CaretDownIcon, CheckCircleIcon, CircleDashedIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { DataSourceRow, FinancialGap } from "@/data/report";
import { BlockTitle } from "./shared";

const linkButton =
  "inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full border border-line-2 bg-white px-4 text-[13px] font-medium text-ink transition hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data";

function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data"
      >
        <CaretDownIcon aria-hidden className={cn("size-3.5 transition-transform", open && "rotate-180")} />
        {label}
      </button>
      <div id={id} hidden={!open} className="mt-2.5">
        {children}
      </div>
    </div>
  );
}

function Row({ row, investor }: { row: DataSourceRow; investor: boolean }) {
  return (
    <li className="grid gap-3 border-t border-line py-4 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-start sm:gap-6">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-xs font-medium text-ink-2">
          {row.complete ? <CheckCircleIcon aria-hidden weight="fill" className="size-3.5 text-data" /> : <CircleDashedIcon aria-hidden className="size-3.5" />}
          {row.complete ? "Complete" : "Missing"}
          {row.dataAge ? <span className="font-normal text-ink-3">· {row.dataAge}</span> : null}
        </p>
        <p className="mt-1 text-sm font-medium text-ink">{investor ? `Ask for: ${row.missing.toLowerCase()}` : row.missing}</p>
        {row.details ? (
          <div className="mt-2">
            <Disclosure label="What to include">
              <ul className="flex max-w-[68ch] list-disc flex-col gap-1 pl-5 text-[13px] leading-[1.5] text-ink-2">
                {row.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Disclosure>
          </div>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-ink-3">Unlocks</p>
        <p className="mt-1 max-w-[68ch] text-[13px] leading-[1.5] text-ink-2">{row.unlocks}</p>
      </div>
      {investor || row.complete ? null : (
        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          <Link to={row.action.to} className={linkButton}>{row.action.label}</Link>
          {row.followUp ? (
            <Link to={row.followUp.to} className="text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink">
              Then: {row.followUp.label}
            </Link>
          ) : null}
        </div>
      )}
    </li>
  );
}

export function DataCompleteness({ gap, variant = "founder", index, anchorId }: { gap: FinancialGap; variant?: "founder" | "investor"; index?: number; anchorId?: string }) {
  const titleId = useId();
  const investor = variant === "investor";
  const complete = gap.dataSources.filter((r) => r.complete).length;
  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <BlockTitle id={titleId} index={index} sub={investor ? "What to ask the founder before relying on this read" : "What each missing source would add to this read"}>
          {investor ? "Diligence questions" : "Improve this read"}
        </BlockTitle>
        <div className="flex items-center gap-3">
          {/* One segment per source: filled when complete. The count is always written next to it. */}
          <span aria-hidden className="flex gap-1">
            {gap.dataSources.map((r) => (
              <span key={r.id} className={cn("h-2 w-6 rounded-full", r.complete ? "bg-data" : "border border-data-2-ink bg-white")} />
            ))}
          </span>
          <p className="tabular text-[13px] text-ink-2">
            {complete} of {gap.dataSources.length} data sources complete
          </p>
        </div>
      </div>
      <ul className="rounded-[16px] bg-sunk/70 p-5">
        {gap.dataSources.map((row) => (
          <Row key={row.id} row={row} investor={investor} />
        ))}
      </ul>
      {gap.notAPriority.length && !investor ? (
        <div className="rounded-[20px] border border-line bg-panel px-5 py-4">
          <Disclosure label="Not a priority right now">
            <ul className="flex flex-col gap-3">
              {gap.notAPriority.map((n) => (
                <li key={n.title}>
                  <p className="text-[13px] font-medium text-ink">{n.title}</p>
                  <p className="tabular mt-1 max-w-[68ch] text-[13px] leading-[1.5] text-ink-2">{n.body}</p>
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      ) : null}
    </section>
  );
}
