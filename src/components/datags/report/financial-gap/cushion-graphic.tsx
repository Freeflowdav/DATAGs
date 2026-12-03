/*
  The verdict's illustration: one strip, two zones, one marker. It answers "how close was FY25 to a loss?"

    Loss zone    revenue below break-even (pale coral)
    Profit zone  revenue above break-even; the glowing violet stretch is FY25's cushion, from break-even to revenue
    White knob   FY25 revenue; the dashed line is break-even

  The strip is zoomed to the lakh around break-even (₹9L to ₹10.2L for FY25), so ₹41,000 is wide enough to see.
  The scale ends are written under the strip so the zoom is never hidden.

  Motion, once, when it scrolls into view: the zones fade in → the break-even line drops → the knob travels in
  from the loss zone to FY25 revenue, drawing the cushion behind it → the labels appear.
  Instant with prefers-reduced-motion.
*/
import { motion } from "motion/react";
import type { FinancialGap } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { EASE, useDrawn } from "./motion";
import { cushion } from "./maths";

const lakh = (v: number) => `₹${Number.isInteger(v) ? v : v.toFixed(1)}L`;

export function CushionGraphic({ gap }: { gap: FinancialGap }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const revenue = gap.revenueLakh;
  const be = gap.breakEven.breakEvenRevenueLakh;
  const c = cushion(gap);

  // Zoom: from the lakh below break-even to a little past revenue, so the knob never sits on the edge.
  const lo = Math.floor(be);
  const hi = Math.ceil((revenue + (revenue - be) * 0.6) * 5) / 5;
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const pBe = pct(be);
  const pRev = pct(revenue);
  const pStart = pct(lo + (be - lo) * 0.4);

  const t = (delay: number, duration = 0.6) => (instant ? { duration: 0 } : { duration, ease: EASE, delay });
  const on = drawn ? 1 : 0;

  const label = `FY25 revenue of ${formatINR(lakhToRupees(revenue))} sits ${formatINR(c.rupees)} above break-even at ${formatINR(
    lakhToRupees(be),
  )}: a cushion of ${formatPct(c.pct)} of revenue before the year would have made a loss.`;

  return (
    <div ref={ref} role="img" aria-label={label} className="chart-ground w-full max-w-[480px] rounded-[20px] px-5 pb-4 pt-6 sm:px-7 sm:pt-7">
      {/* Cushion call-out, over the stretch it measures */}
      <div className="relative h-[70px]">
        <motion.div
          className="absolute bottom-0 flex flex-col items-center"
          style={{ left: `${pBe}%`, width: `${pRev - pBe}%` }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: on, y: drawn ? 0 : 6 }}
          transition={t(1.5, 0.45)}
        >
          <span className="tabular whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.025em] text-data">{formatINR(c.rupees)}</span>
          <span className="mt-1 whitespace-nowrap text-xs text-ink-2">cushion · {formatPct(c.pct)} of revenue</span>
          <span aria-hidden className="mt-2 h-2 w-full rounded-t-[4px] border-x-[1.5px] border-t-[1.5px] border-data" />
        </motion.div>
      </div>

      {/* The strip */}
      <div className="relative mt-1.5 h-16">
        <motion.div className="absolute inset-0 flex overflow-hidden rounded-[14px]" initial={{ opacity: 0 }} animate={{ opacity: on }} transition={t(0, 0.5)}>
          <span className="bar-ghost-coral flex h-full items-center pl-4 shadow-[inset_0_0_0_1px_var(--color-data-2)]" style={{ width: `${pBe}%` }}>
            <span className="text-[13px] font-medium text-data-2-ink">Loss zone</span>
          </span>
          <span className="bar-ghost h-full flex-1" />
        </motion.div>

        {/* The cushion: glows from break-even to FY25 revenue, drawn behind the knob */}
        <div className="glow-shadow pointer-events-none absolute inset-y-0" style={{ left: `${pBe}%`, width: `${pRev - pBe}%` }}>
          <motion.div
            className="bar-glow-x flex h-full items-center pl-3"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: drawn ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
            transition={t(0.75, 0.8)}
          >
            <span className="whitespace-nowrap text-[13px] font-medium text-white">Profit<span className="max-sm:hidden"> zone</span></span>
          </motion.div>
        </div>

        {/* Break-even line */}
        <motion.span
          aria-hidden
          className="absolute -inset-y-2.5 -translate-x-1/2 border-l-2 border-dashed border-data-700"
          style={{ left: `${pBe}%`, originY: 0 }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: on }}
          transition={t(0.4, 0.5)}
        />

        {/* FY25 revenue knob: travels in from the loss zone. A full-width layer moved by x keeps the motion in % of
            the strip without animating `left`. The clipping box (12px wider than the strip on every side, room for
            the knob's halo) stops the shifted layer from widening the page. */}
        <span aria-hidden className="pointer-events-none absolute -inset-3 overflow-hidden">
          <motion.span
            className="absolute inset-3"
            initial={{ x: `${pStart}%`, opacity: 0 }}
            animate={{ x: `${drawn ? pRev : pStart}%`, opacity: on }}
            transition={instant ? { duration: 0 } : { x: { duration: 1.4, ease: EASE, delay: 0.6 }, opacity: { duration: 0.3, delay: 0.5 } }}
          >
            <span className="chart-knob absolute left-0 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2" />
          </motion.span>
        </span>
      </div>

      {/* What the two markers are, under them */}
      <motion.div className="relative mt-4 h-10" initial={{ opacity: 0 }} animate={{ opacity: on }} transition={t(1.6, 0.45)}>
        <span className="absolute top-0 -translate-x-full pr-2.5 text-right" style={{ left: `${pBe}%` }}>
          <span className="block whitespace-nowrap text-xs text-ink-2">Break-even</span>
          <span className="tabular block whitespace-nowrap text-[13px] font-medium text-ink">{formatINR(lakhToRupees(be))}</span>
        </span>
        <span className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${pRev}%` }}>
          <span className="block whitespace-nowrap text-xs text-ink-2">FY25 revenue</span>
          <span className="tabular block whitespace-nowrap text-[13px] font-medium text-ink">{formatINR(lakhToRupees(revenue))}</span>
        </span>
      </motion.div>

      {/* Scale ends, so the zoom is stated */}
      <div aria-hidden className="tabular mt-4 flex justify-between border-t border-ink/[0.06] pt-2.5 text-[11px] text-ink-3">
        <span>{lakh(lo)}</span>
        <span>Zoomed in on the last lakh</span>
        <span>{lakh(hi)}</span>
      </div>
    </div>
  );
}
