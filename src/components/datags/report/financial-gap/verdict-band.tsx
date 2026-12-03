/*
  1. Verdict: the headline, one supporting line and the three figures everything else explains.
  The headline is the section's one text entrance (words fade in from a blur). The figures sit in one row
  divided by hairlines rather than three equal cards; the cushion, the number that matters, carries the accent.
*/
import type { Icon } from "@phosphor-icons/react";
import { CoinsIcon, LifebuoyIcon, TrendUpIcon } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { FinancialGap, Provenance } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { TextEffect } from "@/components/motion-primitives/text-effect";
import { ProvenanceTags } from "./shared";
import { cushion } from "./maths";
import { CushionGraphic } from "./cushion-graphic";

interface Figure {
  label: string;
  value: string;
  note: string;
  provenance: Provenance;
  icon: Icon;
  emphasis?: boolean;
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

  return (
    <div>
      {/* The verdict leads the section: headline and its one supporting line on the left, the cushion graphic
          on the right showing the same point. Stacks on smaller screens, text first. */}
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-10">
        <div>
          {/* text-effect adds its own screen-reader copy of the sentence and hides the animated words. */}
          <p id={titleId} className="max-w-[20ch] text-balance text-[30px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[38px]">
            {reduce ? (
              gap.verdict.headline
            ) : (
              <TextEffect as="span" per="word" preset="fade-in-blur" speedReveal={1.6} speedSegment={0.7}>
                {gap.verdict.headline}
              </TextEffect>
            )}
          </p>
          <p className="mt-5 max-w-[46ch] text-base leading-[1.6] text-ink-2">{gap.verdict.supporting}</p>
        </div>
        <CushionGraphic gap={gap} />
      </div>

      <dl className="mt-10 grid border-y border-line sm:grid-cols-[1fr_1fr_1.25fr] sm:divide-x sm:divide-line max-sm:divide-y max-sm:divide-line">
        {figures.map((f) => (
          <div
            key={f.label}
            className={cn("flex flex-col gap-1 py-5 sm:px-6 sm:first:pl-0", f.emphasis && "bg-data-50 max-sm:-mx-6 max-sm:px-6 sm:rounded-none")}
          >
            <dt className={cn("flex items-center gap-2.5 text-[13px]", f.emphasis ? "font-medium text-data" : "text-ink-2")}>
              <span
                aria-hidden
                className={cn("grid size-8 shrink-0 place-items-center rounded-[10px]", f.emphasis ? "bg-data text-white" : "bg-ink/[0.05] text-ink-2")}
              >
                <f.icon className="size-4" weight={f.emphasis ? "fill" : "regular"} />
              </span>
              {f.label}
            </dt>
            <dd className={cn("tabular mt-3 font-medium leading-none tracking-[-0.035em]", f.emphasis ? "text-[44px] text-data sm:text-[52px]" : "text-[36px] text-ink sm:text-[40px]")}>
              {f.value}
            </dd>
            <dd className="tabular mt-1 text-[13px] text-ink-2">{f.note}</dd>
            <dd className="mt-2">
              <ProvenanceTags provenance={f.provenance} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
