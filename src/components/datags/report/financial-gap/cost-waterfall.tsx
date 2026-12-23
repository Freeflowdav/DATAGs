/*
  3. Cost waterfall: where FY25 revenue went. Totals are neutral solid bars from 0, costs are outline-only
  bars floating between their start and end, operating income is the accent bar. Values are right-aligned.

  Motion: rows draw in one after another the first time the chart scrolls into view, so the money visibly flows
  down. Totals draw from ₹0; costs draw from their right edge, because they are taken away from the bar above.
  Thin dashed connectors carry each bar's end to the next row.

  TODO(data): revenue 9.93 − total expenses 9.59 = 0.34, but the report states operating income 0.365.
  The rows come from the payload as given; don't hard-code a fix. Pending data engineering.
*/
import { useId } from "react";
import { useV2 } from "@/lib/v2";
import { cn } from "@/lib/utils";
import type { FinancialGap } from "@/data/report";
import { formatINR, formatLakhValue, lakhToRupees } from "@/lib/format-inr";
import { BlockTitle, ChartFrame, Caption, DrawBar, ProvenanceTags, SrTable } from "./shared";
import { STAGGER, useDrawn } from "./motion";
import { shareOf100 } from "./maths";
import { Pictogram } from "./pictogram";

export function CostWaterfall({ gap, index, anchorId }: { gap: FinancialGap; index?: number; anchorId?: string }) {
  const titleId = useId();
  const v2 = useV2();
  const { ref, drawn, instant } = useDrawn<HTMLOListElement>();
  const rows = gap.waterfall;
  const max = Math.max(...rows.map((r) => Math.max(r.startLakh, r.endLakh)));
  const pct = (lakh: number) => (lakh / max) * 100;
  const fixed = rows.find((r) => r.label === "Fixed costs");
  const variable = rows.find((r) => r.label === "Variable costs");
  const [fixedShare, variableShare, incomeShare] = shareOf100([
    Math.abs(fixed?.valueLakh ?? 0),
    Math.abs(variable?.valueLakh ?? 0),
    gap.operatingIncomeLakh,
  ]);

  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <BlockTitle id={titleId} index={index}>Where FY25 revenue went (₹ lakh)</BlockTitle>
      {/* The chart and the pictogram share one neutral panel; the pictogram sits on white inside it. */}
      <ChartFrame className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_212px] lg:items-start lg:gap-10">
      <div className="flex min-w-0 flex-col gap-4">
      {/* v2: role="img" moves to a wrapper, because an <ol> with role="img" leaves its <li>s without a list. */}
      <div
        role={v2 ? "img" : undefined}
        aria-label={v2 ? `Waterfall: ${rows.map((r) => `${r.label} ${formatLakhValue(r.valueLakh)}`).join(", ")} lakh rupees.` : undefined}
      >
      <ol
        ref={ref}
        role={v2 ? undefined : "img"}
        aria-hidden={v2 ? true : undefined}
        aria-label={v2 ? undefined : `Waterfall: ${rows.map((r) => `${r.label} ${formatLakhValue(r.valueLakh)}`).join(", ")} lakh rupees.`}
        className="flex flex-col gap-3 sm:gap-2"
      >
        {rows.map((r, i) => {
          const lo = Math.min(r.startLakh, r.endLakh);
          const hi = Math.max(r.startLakh, r.endLakh);
          // Carry the bar's far edge down to the next row: a cost hands on its left edge, a total its right edge.
          const next = rows[i + 1];
          const connectAt = next ? (r.kind === "change" ? lo : hi) : null;
          return (
            <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[176px_minmax(0,1fr)_64px]">
              <span className="col-span-2 text-[13px] text-ink-2 sm:col-span-1">{r.label}</span>
              <span className={cn("relative h-7", r.kind === "result" && "glow-shadow")}>
                <DrawBar
                  drawn={drawn}
                  instant={instant}
                  from={r.kind === "change" ? "right" : "left"}
                  delay={i * STAGGER * 2}
                  className={cn(
                    "absolute inset-y-0 rounded-[8px]",
                    r.kind === "total" && "bar-ghost",
                    r.kind === "change" && "bar-ghost-coral border border-dashed border-data-2-ink",
                    r.kind === "result" && "bar-glow-x",
                  )}
                  style={{ left: `${pct(lo)}%`, width: `max(4px, ${pct(hi - lo)}%)` }}
                />
                {connectAt !== null ? (
                  <span
                    aria-hidden
                    className="absolute top-full hidden h-2 border-l border-dashed border-data-300 sm:block"
                    style={{ left: `${pct(connectAt)}%` }}
                  />
                ) : null}
              </span>
              <span className={cn("tabular text-right text-[13px] font-medium", r.kind === "result" ? "text-data" : "text-ink")}>
                {formatLakhValue(r.valueLakh)}
              </span>
            </li>
          );
        })}
      </ol>
      </div>
      <SrTable
        caption="Where FY25 revenue went, ₹ lakh"
        head={["Line", "From", "To", "Value"]}
        rows={rows.map((r) => [r.label, formatLakhValue(r.startLakh), formatLakhValue(r.endLakh), formatLakhValue(r.valueLakh)])}
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-ghost size-2.5 rounded-[3px]" />Total</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-ghost-coral size-2.5 rounded-[3px] border border-dashed border-data-2-ink" />Cost</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-glow size-2.5 rounded-[3px]" />Operating income</span>
      </div>
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-baseline sm:gap-x-3">
        <Caption className="flex-1">
          Fixed costs, mostly teachers and content, take {formatINR(lakhToRupees(Math.abs(fixed?.valueLakh ?? 0)))} of every{" "}
          {formatINR(lakhToRupees(gap.revenueLakh))} earned.
        </Caption>
        {/* Revenue is filed; the fixed/variable split is DATAgs's classification of filed costs. */}
        <ProvenanceTags provenance={{ source: "inferred", confidence: "high" }} align="end" />
      </div>
      </div>
      <Pictogram
        title="Of every ₹100 earned"
        parts={[
          { label: "Fixed costs", count: fixedShare, shape: "solid", tone: "cost" },
          { label: "Variable costs", count: variableShare, shape: "ring", tone: "cost" },
          { label: "Operating income", count: incomeShare, shape: "solid", tone: "income" },
        ]}
      />
      </ChartFrame>
    </section>
  );
}
