/*
  4. Plan vs record: the founder's deck projections against the filed accounts, drawn like a report spread.
  Each row is a large value, a dotted leader and a bar labelled at its end. Filed revenue is the primary (a
  glowing violet); deck projections are pale coral ghost bars with a dashed edge, so "projected" never
  relies on colour. A vertical filed line drops through the deck rows, so each projection reads
  against what was actually filed, and the first year's overshoot is called out (+12.1 vs filed).

  Motion: the filed bar draws first, the filed line drops, the deck bars draw in sequence, the call-out fades in.
  Optional split of each deck bar into online classes / product.

  TODO(data): confirm whether the deck's years are calendar or financial years.
*/
import { useId, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useV2 } from "@/lib/v2";
import type { FinancialGap } from "@/data/report";
import { formatLakhValue } from "@/lib/format-inr";
import { BlockTitle, ChartFrame, Caption, DrawBar, SourceTag, SrTable } from "./shared";
import { DRAW, EASE, STAGGER, useDrawn } from "./motion";

/** Deck projections: a pale coral ghost bar with a dashed edge, never solid, so "projected" reads by its edge too. */
const DECK_FILL = "bar-ghost-coral";
const ROW = "grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 sm:grid-cols-[88px_minmax(0,1fr)]";

export function PlanVsRecord({ gap, index, anchorId }: { gap: FinancialGap; index?: number; anchorId?: string }) {
  const titleId = useId();
  const v2 = useV2();
  const [split, setSplit] = useState(false);
  const { ref, drawn, instant } = useDrawn<HTMLOListElement>();
  const { plan } = gap;
  const filed = gap.revenueLakh;
  const years = plan.years.map((y) => ({ ...y, total: y.onlineLakh + y.productLakh }));
  // Head-room after the longest bar for its end label.
  const max = Math.max(filed, ...years.map((y) => y.total)) * 1.28;
  const pct = (lakh: number) => (lakh / max) * 100;
  const firstGap = years[0] ? years[0].total - filed : null;
  const t = (delay: number) => (instant ? { duration: 0 } : { duration: DRAW, ease: EASE, delay });

  const rows = [
    { key: "filed", label: plan.filedLabel, total: filed, online: 0, product: 0, deck: false },
    ...years.map((y) => ({ key: y.label, label: y.label, total: y.total, online: y.onlineLakh, product: y.productLakh, deck: true })),
  ];

  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <BlockTitle id={titleId} index={index}>Deck projections vs filed accounts (₹ lakh, total revenue)</BlockTitle>
        <button
          type="button"
          aria-pressed={split}
          onClick={() => setSplit((v) => !v)}
          className={cn(
            "inline-flex h-9 items-center rounded-full border px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
            split ? "btn-ink-selected" : "border-line-2 bg-surface text-ink hover:border-ink/30",
          )}
        >
          Split by stream
        </button>
      </div>

      <ChartFrame className="flex flex-col gap-5">
      {/* v2: role="img" moves to a wrapper, because an <ol> with role="img" leaves its <li>s without a list. */}
      <div
        role={v2 ? "img" : undefined}
        aria-label={v2 ? `Filed revenue FY25 ${formatLakhValue(filed)} lakh. Deck projections: ${years.map((y) => `${y.label} ${formatLakhValue(y.total)}`).join(", ")} lakh.` : undefined}
      >
      <ol
        ref={ref}
        role={v2 ? undefined : "img"}
        aria-hidden={v2 ? true : undefined}
        aria-label={v2 ? undefined : `Filed revenue FY25 ${formatLakhValue(filed)} lakh. Deck projections: ${years.map((y) => `${y.label} ${formatLakhValue(y.total)}`).join(", ")} lakh.`}
        className="flex flex-col gap-2"
      >
        {rows.map((r, i) => (
          <li key={r.key} className="flex flex-col gap-1">
            {/* Phones: the label sits above the bar */}
            <span className="pl-[80px] text-[13px] text-ink-2 sm:hidden">{r.label}</span>
            <div className={ROW}>
              <span className={cn("tabular text-right text-[24px] font-medium leading-none tracking-[-0.03em] sm:text-[28px]", r.deck ? "text-ink" : "text-data")}>
                {formatLakhValue(r.total)}
              </span>
              <span className={cn("relative h-11", !r.deck && "glow-shadow")}>
                {/* Dotted leader from the value across the row */}
                <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dotted border-data-300" />
                <DrawBar
                  drawn={drawn}
                  instant={instant}
                  delay={r.deck ? 0.35 + i * STAGGER * 2 : 0}
                  className="absolute inset-y-0 left-0 flex overflow-hidden rounded-[8px]"
                  style={{ width: `${pct(r.total)}%` }}
                >
                  {!r.deck ? (
                    <span className="bar-glow-x h-full w-full" />
                  ) : split ? (
                    <>
                      <span className={cn("h-full border-[1.5px] border-r-0 border-dashed border-data-2-ink", DECK_FILL)} style={{ width: `${(r.online / r.total) * 100}%` }} />
                      <span className="h-full border-[1.5px] border-dashed border-data-2-ink hatch-coral" style={{ width: `${(r.product / r.total) * 100}%` }} />
                    </>
                  ) : (
                    <span className={cn("h-full w-full rounded-[8px] border-[1.5px] border-dashed border-data-2-ink", DECK_FILL)} />
                  )}
                </DrawBar>
                {/* Label at the bar's end, on the leader line */}
                <motion.span
                  className="bar-label absolute top-1/2 ml-2.5 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-raise px-3 py-1 text-[13px] text-ink-2 shadow-[0_1px_2px_rgb(18_17_24/0.03),0_4px_12px_-4px_rgb(18_17_24/0.05)] sm:block"
                  style={{ left: `${pct(r.total)}%` }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: drawn ? 1 : 0 }}
                  transition={t(r.deck ? 0.35 + i * STAGGER * 2 + DRAW * 0.6 : DRAW * 0.6)}
                >
                  {r.label}
                  {split && r.deck ? <span className="tabular text-ink-3"> · {formatLakhValue(r.online)} + {formatLakhValue(r.product)}</span> : null}
                </motion.span>
                {/* The filed line, dropping through every deck row */}
                {r.deck ? (
                  <motion.span
                    aria-hidden
                    className="absolute -inset-y-1 -translate-x-1/2 border-l-2 border-dashed border-data-700"
                    style={{ left: `${pct(filed)}%`, originY: 0 }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: drawn ? 1 : 0 }}
                    transition={t(0.3 + i * 0.12)}
                  />
                ) : (
                  /* The knob where the filed line starts, at the end of the filed bar */
                  <motion.span
                    aria-hidden
                    className="chart-knob absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${pct(filed)}%` }}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: drawn ? 1 : 0, scale: drawn ? 1 : 0.4 }}
                    transition={t(DRAW * 0.8)}
                  />
                )}
              </span>
            </div>
            {r.deck && i === 1 && firstGap !== null ? (
              <motion.p
                className="tabular pl-[80px] text-xs font-medium text-data-2-ink sm:pl-[104px]"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: drawn ? 1 : 0, y: drawn ? 0 : 4 }}
                transition={t(0.35 + DRAW + 0.3)}
              >
                {formatLakhValue(firstGap, { signed: true, digits: 1 })} vs filed in the deck's first year
              </motion.p>
            ) : null}
          </li>
        ))}
      </ol>
      </div>

      <SrTable
        caption="Deck projections vs filed accounts, ₹ lakh"
        head={["Year", "Source", "Online classes", "Product", "Total"]}
        rows={[
          [plan.filedLabel, "Filed", "Not separated", "Not separated", formatLakhValue(filed)],
          ...years.map((y) => [y.label, "Projected in deck", formatLakhValue(y.onlineLakh), formatLakhValue(y.productLakh), formatLakhValue(y.total)]),
        ]}
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-glow size-2.5 rounded-[3px]" />Filed</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-3 border-l-2 border-dashed border-data-700" />Filed FY25 line</span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cn("size-2.5 rounded-[3px] border border-dashed border-data-2-ink", DECK_FILL)} />
          Projected in deck{split ? ": online classes" : ""}
        </span>
        {split ? (
          <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-[3px] border border-dashed border-data-2-ink hatch-coral" />Projected in deck: product</span>
        ) : null}
        <SourceTag source="deck" />
      </div>
      </ChartFrame>
      <Caption>
        Filed accounts don't separate service from product, so the deck's 70/30 mix and Padakattu kit growth can't be checked yet.
      </Caption>
    </section>
  );
}
