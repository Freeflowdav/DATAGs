/*
  "Market claims and market size": the report's second section, read top to bottom like the Financial gap:
    verdict (with the claim that misses, drawn) → every claim on one scale, with the section's sources under it →
    claim by claim, with quotes and sources → TAM, SAM and SOM in the market → who the deck sells to → what to fix

  Market claims is a report section, not a KPI: this is the one place a founder reads them. Same report furniture as
  the Financial gap: display title with the coral asterisk, numbered block titles, charts on the pale chart ground,
  the three-figure row under the verdict. The charts live in kpi/claim-charts.tsx.
*/
import type { Icon } from "@phosphor-icons/react";
import { ChartPieSliceIcon, ScalesIcon, TargetIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reportAnchors, type ClaimBlock, type KpiReport, type MarketClaims, type Provenance } from "@/data/report";
import { claimRows } from "@/components/datags/kpi/chart-utils";
import { ClaimChecksChart, ClaimCompare, ClaimsOverview, CustomerMatchChart, MarketSizeChart } from "@/components/datags/kpi/claim-charts";
import { Tag } from "@/components/datags/kpi/chart-panels";
import { RankBadge } from "@/components/datags/primitives";
import type { ClaimCheckDTO } from "@/data/mock/kpi-api";
import { BlockTitle, ChartFrame, ProvenanceTags } from "./financial-gap/shared";
import { EASE, useDrawn } from "./financial-gap/motion";
import { FoldedBlock } from "./folded-block";
import { useV2 } from "@/lib/v2";

interface Figure {
  label: string;
  value: string;
  note: string;
  provenance: Provenance;
  icon: Icon;
  emphasis?: boolean;
}

/** The headline with its key phrase in violet over a soft violet bar, as in the Financial gap verdict. */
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

/** How much one dot stands for: 1, 2 or 5 times a power of ten, so the deck's figure is at most 100 dots. */
function dotUnit(v: number) {
  const pow = 10 ** Math.max(0, Math.floor(Math.log10(v / 100)));
  return [1, 2, 5, 10].map((k) => k * pow).find((u) => v / u <= 100) ?? pow * 10;
}

/**
 * The claim that misses, counted out in dots. One dot is a fixed number of schools (1,000 here), so the deck's
 * figure is a count you can see, not a bar filling towards a goal: our estimate's share in violet, the rest of the
 * deck's figure in coral. Measured from the same estimate as the headline's "3.6×". The range and the other
 * readings are under "Claim by claim".
 */
function MissDots({ check }: { check: ClaimCheckDTO }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const c = check.claim!;
  const m = check.market!;
  const unit = dotUnit(c.value);
  const total = Math.round(c.value / unit);
  const ours = Math.min(total, Math.round(m.value / unit));
  const noun = m.label.split(" ").pop()?.toLowerCase() ?? "";
  const estimate = m.basis === "estimate";
  const n = (v: number) => v.toLocaleString("en-IN");
  const extra = n(c.value - m.value);
  const stats = [
    { dot: "bg-data", value: m.display, label: estimate ? "Our estimate" : "Our data", tone: "text-data" },
    { dot: "bg-data-2", value: extra, label: estimate ? "More than we estimate" : "More than our data", tone: "text-data-2-ink" },
  ];
  return (
    <div ref={ref} className="flex flex-col gap-4">
      <p className="text-[13px] text-ink-2">
        Your deck's <span className="tabular font-medium text-ink">{c.display}</span>, one dot for every {n(unit)} {noun}
      </p>
      <div
        role="img"
        aria-label={`${total} dots, one for every ${n(unit)} ${noun}. ${ours} are our estimate of ${m.display}; the other ${total - ours} are the ${extra} more in your deck.`}
        className="grid max-w-[440px] grid-cols-[repeat(15,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(25,minmax(0,1fr))] sm:gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={drawn ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={instant ? { duration: 0 } : { duration: 0.3, ease: EASE, delay: i * 0.012 + (i < ours ? 0 : 0.25) }}
            className={cn("aspect-square rounded-full", i < ours ? "bg-data" : "bg-data-2")}
          />
        ))}
      </div>
      <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-1">
            <dt className="flex items-center gap-2 text-xs text-ink-2">
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", s.dot)} />
              {s.label}
            </dt>
            <dd className={cn("tabular text-[22px] font-medium leading-none tracking-[-0.03em]", s.tone)}>{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-[1.5] text-ink-3">
        {m.label}
        {m.low !== undefined && m.high !== undefined ? `, likely between ${n(m.low)} and ${n(m.high)}` : ""} · {m.source}
      </p>
    </div>
  );
}

/** The verdict: status, headline and one line on the left; the claim that misses, drawn, on the right. Then three figures. */
function ClaimsVerdict({ claims, titleId }: { claims: MarketClaims; titleId: string }) {
  const reduce = useReducedMotion();
  const { analysis, verdict } = claims;
  const groups = claimRows(analysis);
  const rows = (o: string) => groups.find((g) => g.outcome === o)?.rows ?? [];
  const off = rows("off");
  const fits = rows("fits");
  const checked = off.length + fits.length;
  const compared = rows("untested").length + rows("gap").length;
  const miss = off[0];
  // A claim over our data draws as one bar; anything else (a claim under it) keeps the two-bar comparison.
  const over = Boolean(miss?.primary.claim && miss.primary.market && miss.primary.claim.value > miss.primary.market.value);
  const lead = analysis.pools.find((p) => p.size.value !== undefined && !p.size.floor);

  const figures: Figure[] = [
    {
      label: "Claims checked",
      value: String(checked),
      note: compared ? `Plus ${compared} compared, not scored` : "Every number with a limit to test",
      provenance: { source: "deck", confidence: "high" },
      icon: ScalesIcon,
    },
    ...(lead?.size.display
      ? [
          {
            label: "Market we measure",
            value: lead.size.display,
            note: `${lead.label}, a year`,
            provenance: { source: "inferred", confidence: "medium" } as Provenance,
            icon: ChartPieSliceIcon,
          },
        ]
      : []),
    {
      label: "Fit our data",
      value: `${fits.length} of ${checked}`,
      note: off.length ? `${off.length} off the data: ${off.map((r) => r.claim.label).join(", ")}` : "None off the data",
      provenance: { source: "inferred", confidence: "high" },
      icon: TargetIcon,
      emphasis: true,
    },
  ];

  const enter = (delay: number) =>
    reduce ? { initial: false as const } : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay } };

  return (
    <div className="@container">
      {/* Side by side only when the card leaves the headline a real column (56rem), as in the Financial gap. */}
      <div className="grid items-center gap-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)] @4xl:gap-12">
        <div className="flex flex-col items-start">
          <motion.p
            {...enter(0)}
            data-pill="status"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full pl-2 pr-3 text-[13px] font-medium",
              off.length ? "bg-data-2-soft text-data-2-ink ring-1 ring-inset ring-data-2/30" : "bg-data-50 text-data ring-1 ring-inset ring-data-200",
            )}
          >
            {off.length ? <WarningCircleIcon aria-hidden weight="fill" className="size-[18px]" /> : <TargetIcon aria-hidden weight="fill" className="size-[18px]" />}
            {verdict.status}
          </motion.p>
          <motion.p
            {...enter(0.08)}
            id={titleId}
            className="isolate mt-6 max-w-[19ch] text-balance text-[32px] font-medium leading-[1.08] tracking-[-0.04em] text-ink sm:text-[44px]"
          >
            <Headline text={verdict.headline} emphasis={verdict.emphasis} />
          </motion.p>
          <motion.p {...enter(0.16)} className="mt-6 max-w-[48ch] text-[15px] leading-[1.65] text-ink-2 sm:text-base">
            {verdict.supporting}
          </motion.p>
        </div>

        {/* The claim that misses: the deck's figure counted out in dots, our estimate violet and the rest coral. */}
        {miss ? (
          <ChartFrame className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="flex items-center gap-2">
                {miss.claim.tier !== "unlabelled" ? <Tag>{miss.claim.tier.toUpperCase()}</Tag> : null}
                <span className="text-[15px] font-medium text-ink">{miss.claim.label}</span>
              </p>
              <span className="text-xs text-ink-3">Page {miss.claim.page}</span>
            </div>
            {over ? <MissDots check={miss.primary} /> : <ClaimCompare check={miss.primary} />}
          </ChartFrame>
        ) : null}
      </div>

      <dl className="mt-14 grid border-y border-line sm:grid-cols-[1fr_1fr_1.25fr] sm:divide-x sm:divide-line max-sm:divide-y max-sm:divide-line">
        {figures.map((f) => (
          <div key={f.label} className={cn("flex flex-col gap-1 py-6 sm:px-7 sm:first:pl-0", f.emphasis && "bg-data-50 max-sm:-mx-6 max-sm:px-6")}>
            <dt className={cn("flex items-center gap-2.5 text-[13px]", f.emphasis ? "font-medium text-data" : "text-ink-2")}>
              <span aria-hidden className={cn("grid size-8 shrink-0 place-items-center rounded-[10px]", f.emphasis ? "bg-data text-on-data" : "bg-ink/[0.05] text-ink-2")}>
                <f.icon className="size-4" weight={f.emphasis ? "fill" : "regular"} />
              </span>
              {f.label}
            </dt>
            <dd className={cn("tabular mt-3 font-medium leading-none tracking-[-0.035em]", f.emphasis ? "text-[34px] text-data sm:text-[40px]" : "text-[28px] text-ink sm:text-[32px]")}>
              {f.value}
            </dd>
            <dd className="mt-2 text-[13px] text-ink-2">{f.note}</dd>
            <dd className="mt-3">
              <ProvenanceTags provenance={f.provenance} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** One block: its numbered title, then its chart on the chart ground. */
function Block({ kpiId, block, index, title, sub, summary, children }: { kpiId: string; block: ClaimBlock; index: number; title: string; sub: string; summary: string; children: React.ReactNode }) {
  const id = reportAnchors.claimsBlock(kpiId, block);
  // v2 (4.12): folded to its title and one line.
  if (useV2()) {
    return (
      <FoldedBlock id={id} index={index} title={title} summary={summary}>
        <p className="max-w-[68ch] text-sm leading-[1.55] text-ink-2">{sub}</p>
        <div className="mt-6">{children}</div>
      </FoldedBlock>
    );
  }
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px]">
      <BlockTitle id={`${id}-title`} index={index} sub={sub}>
        {title}
      </BlockTitle>
      <div className="mt-8">{children}</div>
    </section>
  );
}

/** The ranked changes to the deck, each tied to the claim it fixes. */
function Fixes({ claims }: { claims: MarketClaims }) {
  return (
    <ol className="grid gap-3 lg:grid-cols-3">
      {claims.moves.map((m) => (
        <li key={m.id} className="flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-5">
          <div className="flex items-center gap-3">
            <RankBadge n={m.rank} />
            <span data-tag className="rounded-full bg-data-50 px-2.5 py-1 text-xs font-medium text-data">{m.kind}</span>
          </div>
          <h4 className="text-[17px] font-medium leading-snug text-ink">{m.title}</h4>
          <p className="text-[13px] leading-[1.55] text-ink-2">{m.why}</p>
        </li>
      ))}
    </ol>
  );
}

export function MarketClaimsSection({ report }: { report: KpiReport }) {
  const claims = report.marketClaims;
  const v2 = useV2();
  if (!claims) return null;
  const { kpiId } = report;
  const divider = v2 ? null : <hr className="border-line" />;
  const groups = claimRows(claims.analysis);
  const count = (o: string) => groups.find((g) => g.outcome === o)?.rows.length ?? 0;
  const bases = claims.analysis.bases.length;
  const verdict = <ClaimsVerdict claims={claims} titleId={`${kpiId}-claims-verdict`} />;
  return (
    <div className={v2 ? undefined : "flex flex-col gap-12 sm:gap-16"}>
      {v2 ? (
        <FoldedBlock id={reportAnchors.finding(kpiId, "claims")} title="The finding and key figures" summary={`${claims.verdict.status}.`}>
          {verdict}
        </FoldedBlock>
      ) : (
        verdict
      )}
      {divider}
      <Block kpiId={kpiId} block="claims" index={1} title="Your claims against our data" summary={`${count("fits")} of ${count("fits") + count("off")} fit.`} sub="Each number in your deck as a share of what we measure. A bar that runs past 100% is past our data.">
        <ChartFrame>
          <ClaimsOverview analysis={claims.analysis} bare />
        </ChartFrame>
        <p className="mt-4 max-w-[68ch] text-xs leading-[1.5] text-ink-3">
          Sources: {claims.sources} · {claims.engine} · Last rescored {report.generatedOn}
        </p>
      </Block>
      {divider}
      <Block kpiId={kpiId} block="detail" index={2} title="Claim by claim" summary="The quote, page and sources behind each one." sub="Your deck's figure over ours, problems first. Each claim opens to its quote, its page and our sources.">
        <ChartFrame>
          <ClaimChecksChart analysis={claims.analysis} />
        </ChartFrame>
      </Block>
      {divider}
      <Block kpiId={kpiId} block="sizes" index={3} title="Your TAM, SAM and SOM in the market" summary="Drawn to scale against the market we measure." sub="Circles are drawn to scale inside the market we measure for the same customers, in rupees and in students.">
        <ChartFrame>
          <MarketSizeChart analysis={claims.analysis} />
        </ChartFrame>
      </Block>
      {divider}
      <Block kpiId={kpiId} block="customers" index={4} title="Who your deck sells to" summary={`${bases} customer ${bases === 1 ? "group" : "groups"} named in your deck.`} sub="The customer groups your deck names, and how much of each our data covers.">
        <ChartFrame>
          <CustomerMatchChart analysis={claims.analysis} />
        </ChartFrame>
      </Block>
      {divider}
      <Block kpiId={kpiId} block="fixes" index={5} title="What to fix in the deck" summary={`${claims.moves.length} changes, most important first.`} sub="Most important first.">
        <Fixes claims={claims} />
      </Block>
    </div>
  );
}
