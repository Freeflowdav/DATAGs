/*
  2. Break-even bar, the section's main chart: how fragile the year was. A horizontal bar from ₹0 to the scale end,
  neutral up to break-even, accent for the cushion. The slider asks "if revenue fell by…" and redraws:
    x (₹ lakh lost)   = loss / 1,00,000
    revenue           = revenue − x
    operating income  = operating income − contribution margin × x      (FY25: 0.365 − 0.888 × x)
  Below break-even the cushion becomes a hatched shortfall in the danger colour. Status is icon + text.

  Motion: the bar draws in from ₹0 the first time it scrolls into view; segments move with clip-path (never width);
  the read-out figures tween. `readOnly` (investor view) drops the slider.
*/
import { useId, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useV2 } from "@/lib/v2";
import type { FinancialGap } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { BlockTitle, ChartFrame, Caption, SourceTag, SrTable, StatPill } from "./shared";
import { DRAW, EASE, useDrawn } from "./motion";
import { cushion, scenario } from "./maths";

/** Operating income for display: rounded to ₹100, since it is an estimate. */
const round100 = (rupees: number) => Math.round(rupees / 100) * 100;

/** clip-path that shows only the part of a full-width layer between two points (0–100). */
const span = (from: number, to: number) => `inset(0 ${100 - to}% 0 ${from}% round 10px)`;

export function BreakEvenBar({ gap, readOnly = false, index, anchorId }: { gap: FinancialGap; readOnly?: boolean; index?: number; anchorId?: string }) {
  // v2 (2.11): the two figures change in place as the slider moves; they never roll.
  const v2 = useV2();
  const { breakEven: be } = gap;
  const [loss, setLoss] = useState(0);
  // After the first slider move, segments follow the slider quickly instead of replaying the entrance.
  const [touched, setTouched] = useState(false);
  const [showMaths, setShowMaths] = useState(false);
  const sliderId = useId();
  const mathsId = useId();
  const titleId = useId();
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();

  const s = scenario(gap, loss);
  const p = (lakh: number) => Math.min(100, Math.max(0, (lakh / be.scaleMaxLakh) * 100));
  const beLakh = be.breakEvenRevenueLakh;
  const c = cushion(gap);
  const ticks = [0, 2.5, 5, 7.5, 10].filter((t) => t <= be.scaleMaxLakh);
  const oi = round100(s.operatingIncomeRupees);

  // Before the bar is in view everything is collapsed at ₹0; then it opens to the current scenario.
  const neutralTo = drawn ? p(Math.min(s.revenueLakh, beLakh)) : 0;
  const cushionClip = drawn && !s.below ? span(p(beLakh), p(s.revenueLakh)) : span(p(beLakh), p(beLakh));
  const move = instant ? { duration: 0 } : { duration: 0.35, ease: EASE };
  const enter = instant ? { duration: 0 } : { duration: DRAW, ease: EASE };

  const summary = s.below
    ? `Revenue ${formatINR(lakhToRupees(s.revenueLakh))} is ${formatINR(lakhToRupees(beLakh - s.revenueLakh))} below break-even ${formatINR(lakhToRupees(beLakh))}.`
    : `Revenue ${formatINR(lakhToRupees(s.revenueLakh))} is ${formatINR(lakhToRupees(s.revenueLakh - beLakh))} above break-even ${formatINR(lakhToRupees(beLakh))}.`;

  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <BlockTitle id={titleId} index={index} sub="Revenue against the no-profit, no-loss line">
        How close FY25 came to break-even
      </BlockTitle>

      <ChartFrame className="flex flex-col gap-5">
      {/* Read-outs, like the reference's metric pills; they follow the slider. */}
      <div aria-hidden className="flex flex-wrap justify-center gap-2">
        <StatPill label="Revenue" value={`₹${s.revenueLakh.toFixed(2)}L`} tone="ink" />
        <StatPill label="Break-even" value={`₹${beLakh.toFixed(2)}L`} tone="ink" />
        <StatPill
          label={s.below ? "Shortfall" : "Cushion"}
          value={formatINR(lakhToRupees(Math.abs(s.revenueLakh - beLakh)))}
          tone={s.below ? "warn" : "data"}
        />
      </div>
      <div ref={ref} role="img" aria-label={`Break-even bar. ${summary} Operating income ${formatINR(oi)}.`}>
        <div className="relative h-7 text-xs">
          <motion.span
            className="tabular absolute bottom-2.5 whitespace-nowrap font-medium text-data-700"
            style={{ left: `${p(beLakh)}%`, x: "-85%" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: drawn ? 1 : 0 }}
            transition={{ ...enter, delay: instant ? 0 : 0.5 }}
          >
            Break-even {formatINR(lakhToRupees(beLakh))}
          </motion.span>
        </div>
        <div className="relative h-12 rounded-[12px] bg-surface ring-1 ring-inset ring-line">
          {/* Revenue up to break-even: a ghost bar */}
          <motion.div
            className="bar-ghost absolute inset-0 rounded-[10px]"
            initial={{ clipPath: span(0, 0) }}
            animate={{ clipPath: span(0, neutralTo) }}
            transition={touched ? move : enter}
          />
          {/* Cushion: the glowing bar, opens after the ghost part has drawn. The glow sits on the wrapper so it
              follows the clip-path. */}
          <div className="glow-shadow absolute inset-0">
            <motion.div
              className="bar-glow-x absolute inset-0 rounded-[10px]"
              initial={{ clipPath: span(p(beLakh), p(beLakh)) }}
              animate={{ clipPath: cushionClip }}
              transition={touched ? move : { ...enter, delay: instant ? 0 : DRAW * 0.8 }}
            />
          </div>
          {/* Shortfall: hatched, outlined, in the danger colour */}
          <AnimatePresence>
            {s.below ? (
              <motion.div
                key="shortfall"
                className="hatch hatch-meaning absolute inset-y-0 rounded-[4px] border-2 border-data-2-ink text-data-2"
                style={{ left: `${p(s.revenueLakh)}%`, right: `${100 - p(beLakh)}%` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={move}
              />
            ) : null}
          </AnimatePresence>
          {/* Break-even: a dashed line with the white knob where it meets the bar */}
          <motion.div
            className="absolute -inset-y-2.5 -translate-x-1/2 border-l-2 border-dashed border-data-700"
            style={{ left: `${p(beLakh)}%`, originY: 1 }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: drawn ? 1 : 0 }}
            transition={{ ...enter, delay: instant ? 0 : 0.4 }}
          />
          <motion.div
            className="chart-knob absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p(beLakh)}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: drawn ? 1 : 0, scale: drawn ? 1 : 0.4 }}
            transition={{ ...enter, delay: instant ? 0 : 0.7 }}
          />
        </div>
        <div className="relative mt-1.5 h-5 text-[11px] text-ink-3">
          {ticks.map((t) => (
            <span
              key={t}
              className={cn("tabular absolute -translate-x-1/2 first:translate-x-0", t % 5 !== 0 && "max-sm:hidden")}
              style={{ left: `${p(t)}%` }}
            >
              {formatINR(lakhToRupees(t))}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-ghost size-2.5 rounded-[3px]" />Revenue up to break-even</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-glow size-2.5 rounded-[3px]" />Cushion</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="hatch hatch-meaning size-2.5 rounded-[3px] border border-data-2-ink text-data-2" />Shortfall</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-3 border-l-2 border-dashed border-data-700" />Break-even</span>
      </div>

      </ChartFrame>
      {readOnly ? null : (
        <div className="flex flex-col gap-3 rounded-[16px] border border-line bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={sliderId} className="text-sm font-medium text-ink">If revenue fell by</label>
            <output htmlFor={sliderId} className="tabular text-sm font-medium text-ink">{formatINR(loss)}</output>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={be.sliderMaxRupees}
            step={be.sliderStepRupees}
            value={loss}
            onChange={(e) => {
              setTouched(true);
              setLoss(Number(e.target.value));
            }}
            aria-valuetext={formatINR(loss)}
            className="h-2 w-full cursor-pointer accent-action focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
          />
          <div className="tabular flex justify-between text-[11px] text-ink-3" aria-hidden>
            <span>{formatINR(0)}</span>
            <span>{formatINR(be.sliderMaxRupees)}</span>
          </div>
          {/* Screen readers get the plain sentence; the tweening figures are visual only. */}
          <p aria-live="polite" className="sr-only">
            Revenue {formatINR(lakhToRupees(s.revenueLakh))}, operating income {formatINR(oi)}. {s.below ? "Below break-even" : "Still above break-even"}.
          </p>
          <div aria-hidden className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-[auto_auto_1fr]">
            <div>
              <p className="text-xs text-ink-3">Revenue</p>
              <NumberFlow
                className="tabular text-[20px] font-medium tracking-[-0.02em] text-ink"
                value={Number(s.revenueLakh.toFixed(2))}
                animated={!v2}
                prefix="₹"
                suffix="L"
                locales="en-IN"
                format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              />
            </div>
            <div>
              <p className="text-xs text-ink-3">Operating income</p>
              <NumberFlow
                className={cn("tabular text-[20px] font-medium tracking-[-0.02em]", oi < 0 ? "text-data-2-ink" : "text-ink")}
                value={Math.abs(oi)}
                animated={!v2}
                prefix={oi < 0 ? "−₹" : "₹"}
                locales="en-IN"
                format={{ maximumFractionDigits: 0 }}
              />
            </div>
            <p className={cn("col-span-2 inline-flex items-center gap-1.5 self-end text-sm font-medium sm:col-span-1 sm:justify-self-end", s.below ? "text-data-2-ink" : "text-data")}>
              {s.below ? <WarningCircleIcon aria-hidden weight="fill" className="size-4" /> : <span aria-hidden className="size-1.5 rounded-full bg-current" />}
              {s.below ? "Below break-even" : "Still above break-even"}
            </p>
          </div>
        </div>
      )}

      <SrTable
        caption="Break-even bar data"
        head={["Measure", "Value"]}
        rows={[
          ["Revenue", formatINR(lakhToRupees(s.revenueLakh))],
          ["Break-even revenue", formatINR(lakhToRupees(beLakh))],
          [s.below ? "Shortfall" : "Cushion", formatINR(lakhToRupees(Math.abs(s.revenueLakh - beLakh)))],
          ["Operating income", formatINR(oi)],
        ]}
      />

      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-baseline sm:gap-x-3">
        <Caption className="flex-1">
          Each ₹1 lakh of revenue gained or lost moves operating income by about ₹{(be.contributionMarginPct / 100).toFixed(2)} lakh.
        </Caption>
        <SourceTag source="inferred" align="end" />
      </div>

      <div>
        <button
          type="button"
          aria-expanded={showMaths}
          aria-controls={mathsId}
          onClick={() => setShowMaths((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] transition-colors hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          <CaretDownIcon aria-hidden className={cn("size-3.5 transition-transform", showMaths && "rotate-180")} />
          Show the maths
        </button>
        <dl id={mathsId} hidden={!showMaths} className="tabular mt-3 grid max-w-[68ch] gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[auto_1fr]">
          <dt className="text-ink-3">Contribution margin</dt>
          <dd className="text-ink">{formatPct(be.contributionMarginPct)}</dd>
          <dt className="text-ink-3">Operating leverage</dt>
          <dd className="text-ink">{be.operatingLeverage.toFixed(1)}×</dd>
          <dt className="text-ink-3">Break-even</dt>
          <dd className="text-ink">Revenue × (1 − {formatPct(c.pct)}) = {formatINR(lakhToRupees(beLakh))}</dd>
        </dl>
      </div>
    </section>
  );
}
