/*
  "Financial gap and opportunity", read top to bottom as a story:
    verdict → how fragile → why → plan vs record → peers → what to do → how to improve the data → sources

  `variant` reorders the same blocks for an investor:
    plan vs record → break-even (read-only) → peers → diligence questions. No action list.
  The investor view isn't routed yet; only the founder order renders today.
*/
import { reportAnchors, type GapBlock, type KpiReport } from "@/data/report";
import { VerdictBand } from "./verdict-band";
import { BreakEvenBar } from "./break-even-bar";
import { CostWaterfall } from "./cost-waterfall";
import { PlanVsRecord } from "./plan-vs-record";
import { PeerStrips } from "./peer-strips";
import { ActionList } from "./action-list";
import { DataCompleteness } from "./data-completeness";
import { shareOf100 } from "./maths";
import { FoldedBlock } from "../folded-block";
import { useV2 } from "@/lib/v2";

/** v2 (4.12): the founder's sections, each folded to its title and one line taken from its own data. */
function FoldedGap({ report, targetId }: { report: KpiReport; targetId?: string }) {
  const gap = report.financialGap;
  const at = (block: GapBlock) => reportAnchors.gapBlock(report.kpiId, block);
  const lakh = (v: number) => `₹${v.toFixed(2).replace(/\.?0+$/, "")}L`;
  const fixed = shareOf100([gap.waterfall[3]!, gap.waterfall[1]!, gap.waterfall[4]!].map((r) => Math.abs(r.valueLakh)))[0];
  const first = gap.plan.years[0];
  const better = gap.peers.filter((p) => p.rating === "Better than typical").length;
  const complete = gap.dataSources.filter((d) => d.complete).length;
  return (
    <div>
      <FoldedBlock id={reportAnchors.finding(report.kpiId, "gap")} title="The finding and key figures" summary={`${gap.verdict.status}.`}>
        <VerdictBand gap={gap} />
      </FoldedBlock>
      <FoldedBlock id={at("break-even")} index={1} title="How close FY25 came to break-even" summary={`Earned ${lakh(gap.revenueLakh)}. Needed ${lakh(gap.breakEven.breakEvenRevenueLakh)} to break even.`}>
        <BreakEvenBar gap={gap} />
      </FoldedBlock>
      <FoldedBlock id={at("waterfall")} index={2} title="Where FY25 revenue went (₹ lakh)" summary={`Fixed costs took ₹${fixed} of every ₹100.`}>
        <CostWaterfall gap={gap} />
      </FoldedBlock>
      <FoldedBlock
        id={at("plan")}
        index={3}
        title="Deck projections vs filed accounts (₹ lakh)"
        summary={first ? `${first.label}: ${lakh(first.onlineLakh + first.productLakh)}. ${gap.plan.filedLabel}: ${lakh(gap.revenueLakh)}.` : gap.plan.filedLabel}
      >
        <PlanVsRecord gap={gap} />
      </FoldedBlock>
      <FoldedBlock id={at("peers")} index={4} title="How you compare" summary={`Better than typical on ${better} of ${gap.peers.length} measures.`}>
        <PeerStrips gap={gap} />
      </FoldedBlock>
      <FoldedBlock id={at("actions")} index={5} title="Where to act" summary={`${gap.actions.length} actions, biggest effect first.`}>
        <ActionList kpiId={report.kpiId} actions={gap.actions} targetId={targetId} />
      </FoldedBlock>
      <FoldedBlock id={at("data")} index={6} title="Improve this read" summary={`${complete} of ${gap.dataSources.length} data sources complete.`}>
        <DataCompleteness gap={gap} />
      </FoldedBlock>
      <SourceFooter report={report} />
    </div>
  );
}

export type GapVariant = "founder" | "investor";

function SourceFooter({ report }: { report: KpiReport }) {
  const { sources, plan } = report.financialGap;
  return (
    <footer className="flex flex-col gap-1.5 border-t border-line pt-6 text-xs leading-[1.5] text-ink-3">
      <p className="max-w-[68ch]">
        Sources: {sources.filing}, pitch deck {plan.deckDate ?? "(date not on file)"}, DATAgs cohorts {sources.cohorts.join(" / ")},{" "}
        {sources.reference} · Last rescored {report.generatedOn}
      </p>
    </footer>
  );
}

export function FinancialGapSection({
  report,
  variant = "founder",
  verdictId,
  targetId,
}: {
  report: KpiReport;
  variant?: GapVariant;
  /** id for the verdict headline, so the card can be labelled by it. */
  verdictId?: string;
  /** The URL hash, to open and highlight a linked action. */
  targetId?: string;
}) {
  const v2 = useV2();
  const gap = report.financialGap;
  const at = (block: GapBlock) => reportAnchors.gapBlock(report.kpiId, block);
  // One rhythm for the whole section: blocks sit 96px (phones) / 128px apart, with a hairline halfway.
  const divider = <hr className="border-line" />;

  if (v2 && variant === "founder") return <FoldedGap report={report} targetId={targetId} />;

  if (variant === "investor") {
    return (
      <div className="flex flex-col gap-12 sm:gap-16">
        <PlanVsRecord gap={gap} index={1} anchorId={at("plan")} />
        {divider}
        <BreakEvenBar gap={gap} readOnly index={2} anchorId={at("break-even")} />
        {divider}
        <PeerStrips gap={gap} index={3} anchorId={at("peers")} />
        {divider}
        <DataCompleteness gap={gap} variant="investor" index={4} anchorId={at("data")} />
        <SourceFooter report={report} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <VerdictBand gap={gap} titleId={verdictId} />
      {divider}
      <BreakEvenBar gap={gap} index={1} anchorId={at("break-even")} />
      {divider}
      <CostWaterfall gap={gap} index={2} anchorId={at("waterfall")} />
      {divider}
      <PlanVsRecord gap={gap} index={3} anchorId={at("plan")} />
      {divider}
      <PeerStrips gap={gap} index={4} anchorId={at("peers")} />
      {divider}
      <ActionList kpiId={report.kpiId} actions={gap.actions} targetId={targetId} index={5} anchorId={at("actions")} />
      {divider}
      <DataCompleteness gap={gap} index={6} anchorId={at("data")} />
      <SourceFooter report={report} />
    </div>
  );
}
