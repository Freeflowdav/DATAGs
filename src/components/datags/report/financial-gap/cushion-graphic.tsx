/*
  The verdict's illustration: why ₹41,000 is a thin margin.

  Left, FY25 revenue as one column from ₹0. At that scale the cushion above break-even is a hairline, which is the
  point. A lens then opens on the column's top slice and blows it up on the right (₹9L to ₹10L), where the
  break-even line and the violet cushion between it and revenue are finally big enough to read, with the amount.

  Motion, once, when it scrolls into view: the column rises → the lens frames the top → guide lines run out to the
  zoom → the zoomed column fills to break-even → the cushion fills above it → the bracket and labels appear.
  Instant with prefers-reduced-motion. Same encoding as the break-even bar: grey up to break-even, violet cushion.
*/
import { useId } from "react";
import { motion } from "motion/react";
import type { FinancialGap } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { EASE, useDrawn } from "./motion";
import { cushion } from "./maths";

const W = 424;
const H = 272;
const BASE = 236; // main column baseline
const COL = { x: 22, w: 64 };
/** The zoom panel, and the padded area inside it that the zoomed values map into. */
const ZOOM = { x: 150, y: 8, w: 266, h: 236 };
const PAD = { top: 44, bottom: 20, side: 20 };
const ZCOL = { x: ZOOM.x + PAD.side + 4, w: 52 };
const Z_TOP = ZOOM.y + PAD.top;
const Z_BOT = ZOOM.y + ZOOM.h - PAD.bottom;

export function CushionGraphic({ gap }: { gap: FinancialGap }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const hatchId = `hatch-${useId().replace(/:/g, "")}`;
  const revenue = gap.revenueLakh;
  const be = gap.breakEven.breakEvenRevenueLakh;
  const c = cushion(gap);

  // Main column: ₹0 → revenue, rounded up to the next lakh, fills the height.
  const top = Math.ceil(revenue);
  const y = (lakh: number) => BASE - (lakh / top) * (BASE - 24);
  // Zoom window: the lakh below break-even to the top of the scale.
  const lo = Math.floor(be);
  const zy = (lakh: number) => Z_BOT - ((lakh - lo) / (top - lo)) * (Z_BOT - Z_TOP);
  const lens = { y1: y(top), y2: y(lo) };

  const at = (delay: number, duration = 0.7) => (instant ? { duration: 0 } : { duration, ease: EASE, delay });
  const show = drawn ? 1 : 0;

  const label = `Illustration: FY25 revenue of ${formatINR(lakhToRupees(revenue))} as a column. Zoomed in on its top, break-even sits at ${formatINR(
    lakhToRupees(be),
  )}, leaving a cushion of ${formatINR(c.rupees)}, ${formatPct(c.pct)} of revenue.`;

  return (
    <div ref={ref} className="w-full max-w-[480px] rounded-[16px] bg-plot p-4 ring-1 ring-inset ring-ink/[0.04] sm:p-6">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
        {/* Context in violet hatch (the hatch-violet utility, drawn as an SVG pattern); the cushion in solid violet. */}
        <defs>
          <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="fill-data-50" />
            <rect width="1.5" height="6" className="fill-data-400" />
          </pattern>
        </defs>
        {/* ---- Full column, ₹0 to revenue ---- */}
        <text x={COL.x + COL.w / 2} y={BASE + 16} textAnchor="middle" className="fill-ink-3 text-[11px]">₹0</text>
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: show }}
          transition={at(0, 0.9)}
        >
          <rect x={COL.x} y={y(be) + 1} width={COL.w} height={BASE - y(be) - 1} fill={`url(#${hatchId})`} />
          <rect x={COL.x} y={y(revenue)} width={COL.w} height={y(be) - y(revenue)} className="fill-data" />
        </motion.g>
        <motion.text
          x={COL.x + COL.w / 2}
          y={y(revenue) - 8}
          textAnchor="middle"
          className="tabular fill-ink text-[12px] font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: show }}
          transition={at(0.7, 0.4)}
        >
          {formatINR(lakhToRupees(revenue))}
        </motion.text>

        {/* ---- Lens on the top slice, with guides to the zoom ---- */}
        <motion.rect
          x={COL.x - 6}
          y={lens.y1 - 2}
          width={COL.w + 12}
          height={lens.y2 - lens.y1 + 4}
          rx={6}
          fill="none"
          className="stroke-data-2-ink"
          strokeWidth={1.5}
          initial={{ opacity: 0 }}
          animate={{ opacity: show }}
          transition={at(0.95, 0.35)}
        />
        {[
          [COL.x + COL.w + 6, lens.y1 - 2, ZOOM.x, Z_TOP],
          [COL.x + COL.w + 6, lens.y2 + 2, ZOOM.x, Z_BOT],
        ].map(([x1, y1, x2, y2], i) => (
          <motion.line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-data-2"
            strokeWidth={1}
            strokeDasharray="3 3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: show, opacity: show }}
            transition={at(1.1, 0.5)}
          />
        ))}

        {/* ---- The zoom: ₹lo to ₹top ---- */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: show, scale: drawn ? 1 : 0.96 }}
          transition={at(1.2, 0.45)}
        >
          <rect x={ZOOM.x} y={ZOOM.y} width={ZOOM.w} height={ZOOM.h} rx={14} className="fill-white stroke-line" strokeWidth={1} />
          <text x={ZOOM.x + ZOOM.w / 2} y={ZOOM.y + ZOOM.h + 16} textAnchor="middle" className="fill-ink-3 text-[11px]">
            Zoomed: {formatINR(lakhToRupees(lo))} to {formatINR(lakhToRupees(top))}
          </text>
        </motion.g>

        {/* Zoomed column: grey up to break-even, then the cushion */}
        <motion.rect
          x={ZCOL.x}
          y={zy(be)}
          width={ZCOL.w}
          height={Z_BOT - zy(be)}
          rx={4}
          fill={`url(#${hatchId})`}
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: show }}
          transition={at(1.45, 0.6)}
        />
        <motion.rect
          x={ZCOL.x}
          y={zy(revenue)}
          width={ZCOL.w}
          height={zy(be) - zy(revenue)}
          rx={4}
          className="fill-data"
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: show }}
          transition={at(1.95, 0.6)}
        />

        {/* Break-even line across the zoom */}
        <motion.line
          x1={ZOOM.x + 12}
          x2={ZOOM.x + ZOOM.w - 12}
          y1={zy(be)}
          y2={zy(be)}
          className="stroke-data-2-ink"
          strokeWidth={2}
          strokeDasharray="5 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: show }}
          transition={at(1.7, 0.5)}
        />
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: show }} transition={at(1.9, 0.4)}>
          <text x={ZOOM.x + ZOOM.w - PAD.side} y={zy(be) + 18} textAnchor="end" className="tabular fill-data-2-ink text-[11px] font-medium">
            Break-even {formatINR(lakhToRupees(be))}
          </text>
        </motion.g>

        {/* Cushion bracket and labels */}
        <motion.g initial={{ opacity: 0, x: -4 }} animate={{ opacity: show, x: drawn ? 0 : -4 }} transition={at(2.4, 0.45)}>
          <path
            d={`M${ZCOL.x + ZCOL.w + 8} ${zy(revenue)} h6 V${zy(be)} h-6`}
            fill="none"
            className="stroke-data"
            strokeWidth={1.5}
          />
          <text x={ZCOL.x + ZCOL.w + 20} y={(zy(revenue) + zy(be)) / 2 - 2} className="tabular fill-data text-[14px] font-medium">
            {formatINR(c.rupees)} cushion
          </text>
          <text x={ZCOL.x + ZCOL.w + 20} y={(zy(revenue) + zy(be)) / 2 + 14} className="fill-ink-2 text-[11px]">
            {formatPct(c.pct)} of revenue
          </text>
          <text x={ZCOL.x} y={ZOOM.y + 26} className="tabular fill-ink text-[11px] font-medium">
            Revenue {formatINR(lakhToRupees(revenue))}
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
