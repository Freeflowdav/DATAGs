/*
  1. Verdict: a status chip (profit or loss), the headline with its key figure highlighted, one supporting line,
  and the margin graphic beside it showing the same point. Then the three figures everything else explains, in one
  row divided by hairlines; the cushion, the number that matters, carries the accent.
*/
import type { Icon } from "@phosphor-icons/react";
import { ArrowUpIcon, CheckCircleIcon, CoinsIcon, LifebuoyIcon, TrendUpIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { FinancialGap, Provenance } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { ProvenanceTags } from "./shared";
import { EASE } from "./motion";
import { cushion } from "./maths";
import { CushionGraphic } from "./cushion-graphic";

interface Figure {
  label: string;
  value: string;
  note: string;
  provenance: Provenance;
  icon: Icon;
  emphasis?: boolean;
  /** A small "Profit" / "Loss" badge beside the value. */
  badge?: "profit" | "loss";
}

/** The headline with `emphasis` set in violet and underlined by a soft violet bar. */
function Headline({ text, emphasis }: { text: string; emphasis: string }) {
  const at = text.indexOf(emphasis);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="mark-data">{emphasis}</span>
      {text.slice(at + emphasis.length)}
    </>
  );
}

export function VerdictBand({ gap, titleId }: { gap: FinancialGap; titleId?: string }) {
  const reduce = useReducedMotion();
  const c = cushion(gap);
  const figures: Figure[] = [
    {
      label: "Revenue, FY25",
      value: formatINR(lakhToRupees(gap.revenueLakh)),
      note: `${gap.revenueGrowthPct > 0 ? "+" : ""}${formatPct(gap.revenueGrowthPct)} vs FY24`,
      provenance: { source: "filed", confidence: "high" },
      icon: TrendUpIcon,
    },
    {
      label: "Operating profit",
      value: formatINR(lakhToRupees(gap.operatingIncomeLakh)),
      note: `${formatPct((gap.operatingIncomeLakh / gap.revenueLakh) * 100)} of revenue`,
      provenance: { source: "filed", confidence: "high" },
      icon: CoinsIcon,
      badge: gap.operatingIncomeLakh >= 0 ? "profit" : "loss",
    },
    {
      label: "Cushion above break-even",
      value: formatPct(c.pct),
      note: `≈ ${formatINR(c.rupees)} of revenue`,
      provenance: { source: "inferred", confidence: "high" },
      icon: LifebuoyIcon,
      emphasis: true,
    },
  ];

  const profitable = gap.operatingIncomeLakh >= 0;
  const enter = (delay: number) =>
    reduce ? { initial: false as const } : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay } };

  return (
    <div className="@container">
      {/* The verdict leads the section: status, headline and one supporting line on the left, the margin graphic
          on the right showing the same point. Side by side only when the card is wide enough (56rem) to leave the
          headline a real column; otherwise stacked, text first. */}
      <div className="grid items-center gap-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)] @4xl:gap-12">
        <div className="flex flex-col items-start">
          <motion.p
            {...enter(0)}
            data-pill="status"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full pl-2 pr-3 text-[13px] font-medium",
              profitable ? "bg-data-50 text-data ring-1 ring-inset ring-data-200" : "bg-data-2-soft text-data-2-ink ring-1 ring-inset ring-data-2/30",
            )}
          >
            {profitable ? (
              <CheckCircleIcon aria-hidden weight="fill" className="size-[18px]" />
            ) : (
              <WarningCircleIcon aria-hidden weight="fill" className="size-[18px]" />
            )}
            {gap.verdict.status}
            <span aria-hidden className="mx-0.5 h-3.5 w-px bg-current opacity-25" />
            <span className="tabular">
              {formatINR(lakhToRupees(gap.operatingIncomeLakh))} operating {profitable ? "profit" : "loss"}
            </span>
          </motion.p>
          <motion.p
            {...enter(0.08)}
            id={titleId}
            className="isolate mt-6 max-w-[19ch] text-balance text-[32px] font-medium leading-[1.08] tracking-[-0.03em] text-ink sm:text-[44px]"
          >
            <Headline text={gap.verdict.headline} emphasis={gap.verdict.emphasis} />
          </motion.p>
          <motion.p {...enter(0.16)} className="mt-6 max-w-[48ch] text-[15px] leading-[1.65] text-ink-2 sm:text-base">
            {gap.verdict.supporting}
          </motion.p>
        </div>
        <CushionGraphic gap={gap} />
      </div>

      <dl className="mt-14 grid border-y border-line sm:grid-cols-[1fr_1fr_1.25fr] sm:divide-x sm:divide-line max-sm:divide-y max-sm:divide-line">
        {figures.map((f) => (
          <div
            key={f.label}
            className={cn("flex flex-col gap-1 py-6 sm:px-7 sm:first:pl-0", f.emphasis && "bg-data-50 max-sm:-mx-6 max-sm:px-6 sm:rounded-none")}
          >
            <dt className={cn("flex items-center gap-2.5 text-[13px]", f.emphasis ? "font-medium text-data" : "text-ink-2")}>
              <span
                aria-hidden
                className={cn("grid size-8 shrink-0 place-items-center rounded-[10px]", f.emphasis ? "bg-data text-on-data" : "bg-ink/[0.05] text-ink-2")}
              >
                <f.icon className="size-4" weight={f.emphasis ? "fill" : "regular"} />
              </span>
              {f.label}
            </dt>
            <dd className={cn("tabular mt-3 flex items-center gap-3 font-medium leading-none tracking-[-0.035em]", f.emphasis ? "text-[34px] text-data sm:text-[40px]" : "text-[28px] text-ink sm:text-[32px]")}>
              {f.value}
              {f.badge ? (
                <span
                  data-pill="status"
                  className={cn(
                    "inline-flex h-6 items-center gap-1 rounded-full pl-1.5 pr-2.5 text-xs tracking-normal",
                    f.badge === "profit" ? "bg-data-50 text-data" : "bg-data-2-soft text-data-2-ink",
                  )}
                >
                  <ArrowUpIcon aria-hidden weight="bold" className={cn("size-3", f.badge === "loss" && "rotate-180")} />
                  {f.badge === "profit" ? "Profit" : "Loss"}
                </span>
              ) : null}
            </dd>
            <dd className="tabular mt-2 text-[13px] text-ink-2">{f.note}</dd>
            <dd className="mt-3">
              <ProvenanceTags provenance={f.provenance} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
