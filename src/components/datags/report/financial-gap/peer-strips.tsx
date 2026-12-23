/*
  5. Peer strips: one strip per measure. Your value is the accent dot (labelled above), the cohort median a tick
  (labelled below), and a band shows the cohort's p25–p75 or a reference range when there is one. The rating is
  always written out, never shown by colour.

  Motion: on first view your dot travels out from the median (or the middle of the range) to your value, drawing
  the line between them, so the distance from typical is what you watch. Labels fade in once it lands.

  TODO(data): the engine doesn't return p25/p75 for the revenue and cash conversion cohorts yet, so those strips
  show the median only. Pass p25/p75 in the payload and the band appears.
*/
import { useId } from "react";
import { motion } from "motion/react";
import type { FinancialGap, PeerMeasure } from "@/data/report";
import { formatINR, formatPct } from "@/lib/format-inr";
import { BlockTitle, ChartFrame, DrawBar, ProvenanceTags, SrTable } from "./shared";
import { DRAW, EASE, useDrawn } from "./motion";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { useV2 } from "@/lib/v2";
import { metricAnchor } from "@/config/kpis";

/* v2 (Stage 3): a peer measure that has its own section on the KPI page links there for the quarter-by-quarter
   detail, so the report doesn't repeat it. Report measure id → KPI metric id. */
const KPI_SECTION: Record<string, { kpi: string; metric: string }> = {
  revenue: { kpi: "rfh", metric: "ar" },
  ccc: { kpi: "rfh", metric: "ccc" },
  gm: { kpi: "rfh", metric: "gm" },
};

function fmt(m: PeerMeasure, v: number) {
  if (m.unit === "inr") return formatINR(v);
  if (m.unit === "days") return `${v} ${v === 1 ? "day" : "days"}`;
  return Number.isInteger(v) ? `${v}%` : formatPct(v);
}

function position(m: PeerMeasure, v: number) {
  const [lo, hi] = m.domain;
  const t = m.scale === "log" ? (Math.log(Math.max(v, lo)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) : (v - lo) / (hi - lo);
  return Math.min(100, Math.max(0, t * 100));
}

function Strip({ m }: { m: PeerMeasure }) {
  const band = m.p25 !== null && m.p75 !== null ? ([m.p25, m.p75] as const) : m.range;
  const bandLabel = m.p25 !== null && m.p75 !== null ? "Middle half of the cohort" : "Reference range";
  const you = position(m, m.you);
  const anchor = m.median !== null ? position(m, m.median) : band ? (position(m, band[0]) + position(m, band[1])) / 2 : 0;
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const v2 = useV2();
  const section = v2 ? KPI_SECTION[m.id] : undefined;
  const travel = instant ? { duration: 0 } : { duration: DRAW * 1.2, ease: EASE, delay: 0.15 };
  const settle = instant ? { duration: 0 } : { duration: 0.4, ease: EASE, delay: 0.15 + DRAW };
  const summary = [
    `${m.label}: you ${fmt(m, m.you)}`,
    m.median !== null ? `median ${fmt(m, m.median)}` : null,
    band ? `${bandLabel.toLowerCase()} ${fmt(m, band[0])} to ${fmt(m, band[1])}` : null,
    m.rating,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <li className="grid gap-x-6 gap-y-2 border-t border-ink/[0.06] pt-4 first:border-t-0 first:pt-0 sm:grid-cols-[200px_minmax(0,1fr)_160px] sm:items-center">
      <div>
        <p className="text-[13px] font-medium text-ink">{m.label}</p>
        <p className="mt-0.5 text-xs text-ink-3">{m.scale === "log" ? "Log scale" : "Linear scale"}{m.lowerIsBetter ? " · lower is better" : ""}</p>
        {section ? (
          <Link
            to={`/kpi/${section.kpi}#${metricAnchor({ id: section.metric })}`}
            className={cn(skiperUnderline, "mt-1 inline-flex items-center gap-1 text-xs font-medium text-ink print:hidden")}
          >
            By quarter<span className="sr-only">: {m.label} on the KPI page</span>
            <ArrowRightIcon aria-hidden className="size-3" />
          </Link>
        ) : null}
      </div>

      <div ref={ref} role="img" aria-label={summary} className="relative mx-2 h-[60px]">
        {/* You, above the track: appears once the dot lands */}
        <motion.span
          className="tabular absolute top-0 whitespace-nowrap text-xs font-medium text-data"
          style={{ left: `${you}%`, x: you < 12 ? "0%" : you > 88 ? "-100%" : "-50%" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: drawn ? 1 : 0 }}
          transition={settle}
        >
          You {fmt(m, m.you)}
        </motion.span>
        {/* Track */}
        <span className="bar-ghost absolute inset-x-0 top-[26px] h-2 rounded-full" />
        {band ? (
          <span
            className="absolute top-[23px] h-3.5 rounded-full bg-data-100 ring-1 ring-inset ring-data-300"
            style={{ left: `${position(m, band[0])}%`, width: `${position(m, band[1]) - position(m, band[0])}%` }}
          />
        ) : null}
        {m.median !== null ? (
          <>
            <span className="absolute top-[18px] h-6 -translate-x-1/2 border-l-2 border-dashed border-data-700" style={{ left: `${position(m, m.median)}%` }} />
            <span
              className="tabular absolute top-[44px] whitespace-nowrap text-xs text-ink-2"
              style={{ left: `${position(m, m.median)}%`, transform: `translateX(${position(m, m.median) > 80 ? "-100%" : "-50%"})` }}
            >
              Median {fmt(m, m.median)}
            </span>
          </>
        ) : band ? (
          <span className="tabular absolute top-[44px] whitespace-nowrap text-xs text-ink-2" style={{ left: `${position(m, band[0])}%` }}>
            Range {fmt(m, band[0])} to {fmt(m, band[1])}
          </span>
        ) : null}
        {/* The distance from typical, drawn out from the anchor */}
        <DrawBar
          drawn={drawn}
          instant={instant}
          from={you >= anchor ? "left" : "right"}
          delay={0.15}
          className="glow-shadow absolute top-[28px] h-1 rounded-full bg-data"
          style={{ left: `${Math.min(you, anchor)}%`, width: `${Math.abs(you - anchor)}%` }}
        />
        {/* A full-width layer moved by x, so the dot travels in % of the track without animating left.
            The clipping box (8px wider than the track each side) keeps the shifted layer from widening the page. */}
        <span aria-hidden className="pointer-events-none absolute -inset-x-3 top-[15px] h-[30px] overflow-hidden">
          <motion.span
            className="absolute inset-y-0 left-3 right-3"
            initial={{ x: `${anchor}%` }}
            animate={{ x: `${drawn ? you : anchor}%` }}
            transition={travel}
          >
            <span className="absolute left-0 top-[7px] grid size-4 -translate-x-1/2 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(18_17_24/0.12)]">
              <span className="size-1.5 rounded-full bg-data" />
            </span>
          </motion.span>
        </span>
      </div>

      <div className="flex flex-col gap-1.5 sm:items-end sm:text-right">
        <p className="text-[13px] font-medium text-ink">{m.rating}</p>
        <ProvenanceTags provenance={m.provenance} className="sm:justify-end" align="end" />
      </div>
      <p className="text-xs leading-[1.5] text-ink-3 sm:col-span-3">{m.caption}</p>
    </li>
  );
}

export function PeerStrips({ gap, index, anchorId }: { gap: FinancialGap; index?: number; anchorId?: string }) {
  const titleId = useId();
  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <BlockTitle id={titleId} index={index} sub="Against early-stage companies and sector ranges">How you compare</BlockTitle>
      <ChartFrame>
      <ul className="flex flex-col gap-4">
        {gap.peers.map((m) => (
          <Strip key={m.id} m={m} />
        ))}
      </ul>
      </ChartFrame>
      <SrTable
        caption="How you compare"
        head={["Measure", "You", "Median", "Range", "Rating", "Basis"]}
        rows={gap.peers.map((m) => [
          m.label,
          fmt(m, m.you),
          m.median !== null ? fmt(m, m.median) : "None",
          m.range ? `${fmt(m, m.range[0])} to ${fmt(m, m.range[1])}` : m.p25 !== null && m.p75 !== null ? `${fmt(m, m.p25)} to ${fmt(m, m.p75)}` : "None",
          m.rating,
          m.caption,
        ])}
      />
    </section>
  );
}
