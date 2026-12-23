/*
  7. Improve this read: what's missing → what it unlocks → the action that fixes it. Progress is written out
  ("0 of 4 data sources complete") and each row's status is icon + text. Things that don't need effort now sit in
  a collapsed "Not a priority right now" row.

  Investor variant: the same rows read as diligence questions, with no upload actions.
  TODO(copy): final wording for the investor's diligence questions.
*/
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { CaretDownIcon, CheckCircleIcon, CircleDashedIcon, LockOpenIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { DataSourceRow, FinancialGap } from "@/data/report";
import { useV2 } from "@/lib/v2";
import { checkFilings } from "@/lib/filing-check";
import { BlockTitle } from "./shared";

const linkButton =
  "inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full border border-line-2 bg-surface px-4 text-[13px] font-medium text-ink transition hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action";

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
        className="inline-flex items-center gap-1.5 rounded-full text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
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

/*
  Every row shares one column template, so status, "Unlocks" and the action line up from row to row:
    icon (40px) | what's missing | what it unlocks | action (176px, right-aligned)
  Phones: one column, icon beside the title, action full width at the bottom.
*/
const COLS = "sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_176px]";

function Row({ row, investor }: { row: DataSourceRow; investor: boolean }) {
  const hasAction = !investor && !row.complete;
  const v2 = useV2();
  return (
    <li className={cn("grid grid-cols-[40px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-[14px] bg-surface p-4 ring-1 ring-ink/[0.05] sm:gap-x-5 sm:p-5", COLS)}>
      <span
        aria-hidden
        className={cn(
          "grid size-10 place-items-center rounded-[12px]",
          row.complete ? "bg-data-50 text-data" : "bg-data-2-soft text-data-2-ink",
        )}
      >
        {row.complete ? <CheckCircleIcon weight="fill" className="size-5" /> : <CircleDashedIcon weight="bold" className="size-5" />}
      </span>

      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs">
          <span className={cn("font-medium", row.complete ? "text-data" : "text-data-2-ink")}>{row.complete ? "Complete" : "Missing"}</span>
          {row.dataAge ? <span className="text-ink-3">· {row.dataAge}</span> : null}
        </p>
        <p className="mt-1 text-[15px] font-medium leading-[1.5] text-ink">{investor ? `Ask for: ${row.missing.toLowerCase()}` : row.missing}</p>
        {row.details ? (
          <div className="mt-2.5">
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

      <div className="col-start-2 min-w-0 sm:col-start-auto">
        <p className="flex items-center gap-1.5 text-xs text-ink-3">
          <LockOpenIcon aria-hidden className="size-3.5" />
          Unlocks
        </p>
        <p className="mt-1 max-w-[52ch] text-sm leading-[1.6] text-ink-2">{row.unlocks}</p>
      </div>

      {hasAction ? (
        <div className="col-span-2 flex flex-col gap-2 sm:col-span-1 sm:items-end">
          <Link
            to={row.action.to}
            // An outside site (MCA) opens in a new tab so the report stays open.
            {...(/^https?:/.test(row.action.to) ? { target: "_blank", rel: "noreferrer" } : {})}
            className={cn(linkButton, "w-full")}
          >
            {row.action.label}
            {/^https?:/.test(row.action.to) ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </Link>
          {row.followUp && v2 ? (
            // v2 (4.9): checks here; the result opens in the top bar. The link only led to Ask me.
            <button
              type="button"
              onClick={() => void checkFilings()}
              className="inline-flex min-h-6 items-center self-center text-xs font-medium text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink hover:decoration-ink sm:self-end"
            >
              Then: {row.followUp.label}
            </button>
          ) : row.followUp ? (
            <Link
              to={row.followUp.to}
              className="inline-flex items-center gap-1 self-center text-xs font-medium text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink hover:decoration-ink sm:self-end"
            >
              Then: {row.followUp.label}
            </Link>
          ) : null}
        </div>
      ) : (
        <span className="hidden sm:block" />
      )}
    </li>
  );
}

export function DataCompleteness({ gap, variant = "founder", index, anchorId }: { gap: FinancialGap; variant?: "founder" | "investor"; index?: number; anchorId?: string }) {
  const titleId = useId();
  const investor = variant === "investor";
  const complete = gap.dataSources.filter((r) => r.complete).length;
  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <BlockTitle id={titleId} index={index} sub={investor ? "What to ask the founder before relying on this read" : "What each missing source would add to this read"}>
          {investor ? "Diligence questions" : "Improve this read"}
        </BlockTitle>
        <div className="flex items-center gap-3">
          {/* One segment per source: filled when complete. The count is always written next to it. */}
          <span aria-hidden className="flex gap-1">
            {gap.dataSources.map((r) => (
              <span key={r.id} className={cn("h-1.5 w-6 rounded-full", r.complete ? "bg-data" : "bg-data-2-soft ring-1 ring-inset ring-data-2-ink")} />
            ))}
          </span>
          <p className="tabular text-[13px] text-ink-2">
            {complete} of {gap.dataSources.length} data sources complete
          </p>
        </div>
      </div>
      <ul className="chart-ground flex flex-col gap-2 rounded-[20px] p-2 sm:p-3">
        {gap.dataSources.map((row) => (
          <Row key={row.id} row={row} investor={investor} />
        ))}
      </ul>
      {gap.notAPriority.length && !investor ? (
        <div className="rounded-[20px] bg-surface p-4 ring-1 ring-inset ring-line sm:px-5">
          <Disclosure label="Not a priority right now">
            <ul className="flex flex-col gap-3">
              {gap.notAPriority.map((n) => (
                <li key={n.title}>
                  <p className="text-[13px] font-medium text-ink">{n.title}</p>
                  <p className="tabular mt-1 max-w-[68ch] text-sm leading-[1.6] text-ink-2">{n.body}</p>
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      ) : null}
    </section>
  );
}
