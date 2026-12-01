import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Check, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Gauge } from "@/components/charts/gauge";
import {
  alerts,
  BANDS,
  bandLabel,
  company,
  health,
  investor,
  measures,
  type ScoredMeasure,
} from "@/data/overview";
import { Button, Card, CardTitle, IconButton, Pill, RankBadge, ScoreNumber, TextLink } from "./primitives";
import { Logo } from "./nav";
import { getKpiReport, reportAnchors } from "@/data/report";
import { KPIS, kpiLabel, metricPath, type Kpi } from "@/config/kpis";

const RFH = KPIS[0] as Kpi;

import arrowClockwise from "@/assets/figma/arrow-clockwise.svg";
import bell from "@/assets/figma/bell.svg";
import copySimple from "@/assets/figma/copy-simple.svg";
import info from "@/assets/figma/info.svg";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* One authored entrance: the page settles in once, top to bottom. */
export function Reveal({ i = 0, className, children }: { i?: number; className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.04 + i * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Top bar ---------- */

function CinChip() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(company.cin);
    } catch {
      /* clipboard can be blocked; the tick still confirms the action */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy CIN ${company.cin}`}
      className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-white px-3 text-xs transition hover:border-ink/25"
    >
      <span className="text-ink-3">CIN</span>
      <span className="tabular font-medium text-ink">{company.cin}</span>
      {copied ? <Check className="size-3.5 text-pos" aria-hidden /> : <img alt="" src={copySimple} width={14} height={14} />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

export function PageHeader({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const [checking, setChecking] = useState(false);
  const check = () => {
    setChecking(true);
    setTimeout(() => setChecking(false), 1400);
  };
  return (
    <header className="sticky top-0 z-30 bg-white/55 backdrop-blur-xl lg:rounded-t-[32px]">
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          {onOpenMenu ? (
            <IconButton label="Open navigation" onClick={onOpenMenu} className="lg:hidden" aria-haspopup="dialog">
              <Menu className="size-[18px]" aria-hidden />
            </IconButton>
          ) : null}
          <span className="lg:hidden">
            <Logo height={26} />
          </span>
          <p className="hidden truncate text-sm font-medium text-ink sm:block">{company.name}</p>
          <span className="hidden md:block"><CinChip /></span>
        </div>
        <div className="flex items-center gap-2">
          <p className="mr-2 hidden text-[13px] text-ink-3 md:block" aria-live="polite">
            {checking ? "Checking MCA for new filings…" : `Last checked ${company.lastChecked}`}
          </p>
          <IconButton label="Check for new filings" onClick={check}>
            <img alt="" src={arrowClockwise} width={16} height={16} className={cn("block", checking && "animate-spin")} />
          </IconButton>
          <IconButton label="Notifications" className="relative">
            <img alt="" src={bell} width={16} height={16} className="block" />
            <span aria-hidden className="absolute right-2 top-2 size-1.5 rounded-full bg-warn" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

/* ---------- Alert ---------- */

export function FilingAlert() {
  const a = alerts[0];
  return (
    <div role="status" className="card flex flex-col gap-3 rounded-[20px] px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
      <Pill tone="warn" className="self-start sm:self-auto">Needs attention</Pill>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{a.title}</p>
        <p className="mt-0.5 text-[13px] text-ink-2">{a.body}</p>
      </div>
      <Button className="self-start sm:self-auto">{a.action}</Button>
    </div>
  );
}

/* ---------- Health block: score dial, band key, investor readiness, and the year strip ---------- */

/* Band zones on the dial — tints and shades of the primary token only (see --color-data-* in index.css),
   lightest for the lowest band, deepest for the highest. */
const ZONE_COLOR: Record<string, string> = {
  critical: "var(--color-data-100)",
  weak: "var(--color-data-200)",
  developing: "var(--color-data-300)",
  healthy: "var(--color-data-500)",
  strong: "var(--color-data-700)",
};
const ZONES = BANDS.map((b, i) => ({ from: b.from, to: BANDS[i + 1]?.from ?? 100, color: ZONE_COLOR[b.id] }));

function BandLegend() {
  return (
    <ol className="flex flex-col divide-y divide-line text-[13px]" aria-label="Score bands">
      {[...BANDS].reverse().map((b) => {
        const i = BANDS.indexOf(b);
        const to = (BANDS[i + 1]?.from ?? 101) - 1;
        const current = b.id === health.band;
        return (
          <li
            key={b.id}
            aria-current={current ? "true" : undefined}
            className={cn("flex items-center gap-2.5 py-[7px]", current ? "font-medium text-ink" : "text-ink-3")}
          >
            <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: ZONE_COLOR[b.id] }} />
            <span className="flex-1">{b.label}</span>
            <span className="tabular">{b.from}–{to}</span>
            {current ? <span className="sr-only">(your band)</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function ScoreDial() {
  return (
    <div className="relative mx-auto w-full max-w-[300px]" role="img" aria-label={`Score ${health.score} out of 100, ${bandLabel(health.band)}`}>
      <Gauge
        value={health.score}
        centerValue={health.score}
        defaultLabel="out of 100"
        totalNotches={44}
        spacing={34}
        notchCornerRadius={1.5}
        notchLengthPercent={16}
        activeFill="var(--color-data)"
        inactiveFill="var(--color-data-100)"
        inactiveFillOpacity={1}
        activeFillOpacity={1}
        zones={ZONES}
        zoneDisplay="band"
        minWidth={200}
      />
      <Pill tone="accent" className="absolute bottom-[5%] left-1/2 -translate-x-1/2">{bandLabel(health.band)}</Pill>
    </div>
  );
}

/** Investor readiness — shown on the report page only (not on the KPI overview). */
export function InvestorReadinessPanel({ linkToReport = false }: { linkToReport?: boolean }) {
  return (
    <section aria-labelledby="inv-title" className="flex h-full flex-col gap-3">
      <div>
        <h3 id="inv-title" className="text-[15px] font-medium tracking-[-0.01em] text-ink">Investor readiness</h3>
        <p className="mt-0.5 text-xs text-ink-3">{investor.source}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <ScoreNumber value={investor.score} size="lg" />
        <Pill tone="warn" className="mb-1.5">{investor.label}</Pill>
      </div>
      <p className="text-[13px] leading-[1.5] text-ink-2">
        How your story reads to investors. It rates your deck, not your filings, so it can differ from your health score.
      </p>
      {linkToReport ? <TextLink href="/report" className="mt-auto self-start">Read the report</TextLink> : null}
    </section>
  );
}

function scrollToMeasures(reduce: boolean | null) {
  const target = document.getElementById("kpi-metrics");
  if (!target) return;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  // Move focus to the section so keyboard and screen-reader users land there too.
  target.focus({ preventScroll: true });
}

function ExtremeRow({ label, m }: { label: string; m: ScoredMeasure }) {
  return (
    <div className="py-3.5 first:pt-0">
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-1 flex items-center justify-between gap-3">
        <Link
          to={metricPath(RFH, { id: m.id.toLowerCase() })}
          className="min-w-0 truncate text-[15px] font-medium tracking-[-0.01em] text-ink underline decoration-transparent underline-offset-4 hover:decoration-line-2"
        >
          {m.name}
        </Link>
        <span className="flex shrink-0 items-center gap-2">
          <ScoreNumber value={m.score} size="sm" />
          <Pill tone={m.band}>{bandLabel(m.band)}</Pill>
        </span>
      </dd>
    </div>
  );
}

/** Highest- and lowest-scoring submetric for this KPI, from the same measure scores the list below uses. */
export function SubmetricExtremes() {
  const reduce = useReducedMotion();
  const scored = measures.filter((m): m is ScoredMeasure => m.kind === "scored");
  if (scored.length === 0) return null;
  const strongest = scored.reduce((a, b) => (b.score > a.score ? b : a));
  const weakest = scored.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <section aria-labelledby="extremes-title" className="flex h-full flex-col gap-4">
      <div>
        <h3 id="extremes-title" className="text-[15px] font-medium tracking-[-0.01em] text-ink">Strongest and weakest measure</h3>
        <p className="mt-0.5 text-xs text-ink-3">Out of {scored.length} scored measures in {kpiLabel(RFH)}</p>
      </div>
      <dl className="divide-y divide-line">
        <ExtremeRow label="Strongest" m={strongest} />
        {weakest.id !== strongest.id ? <ExtremeRow label="Weakest" m={weakest} /> : null}
      </dl>
      <Button className="mt-auto self-start" onClick={() => scrollToMeasures(reduce)}>
        View all metrics
        <ArrowDown className="size-3.5" aria-hidden />
      </Button>
    </section>
  );
}

export function HealthCard() {
  return (
    <Card className="@container p-6 sm:p-8" aria-labelledby="health-title">
      <CardTitle
        id="health-title"
        title="Score breakdown"
        sub={health.basis}
        action={<TextLink href="#how" className="hidden sm:inline">How it’s worked out</TextLink>}
      />

      {/* Wide: dial | band key | strongest/weakest.  Medium: dial + key, extremes below.  Narrow: stacked. */}
      <div className="mt-6 grid items-center gap-x-10 gap-y-6 @[36rem]:grid-cols-[minmax(0,1fr)_200px] @[48rem]:grid-cols-[minmax(0,250px)_180px_minmax(0,1fr)] @[60rem]:grid-cols-[minmax(0,300px)_200px_minmax(0,1fr)]">
        <ScoreDial />
        <BandLegend />
        <div className="border-t border-line pt-6 @[36rem]:col-span-2 @[48rem]:col-span-1 @[48rem]:h-full @[48rem]:border-l @[48rem]:border-t-0 @[48rem]:pl-8 @[48rem]:pt-0 @[60rem]:pl-10">
          <SubmetricExtremes />
        </div>
      </div>

      <p className="mt-7 flex flex-wrap items-center gap-x-1.5 border-t border-line pt-5 text-sm text-ink-2">
        Ahead of <b className="font-medium text-ink">{Math.round(health.peerShare * 100)}%</b> of {health.peerCount} similar companies
        <button type="button" aria-label="About comparable companies" className="grid place-items-center opacity-70 hover:opacity-100">
          <img alt="" src={info} width={14} height={14} />
        </button>
      </p>
    </Card>
  );
}

/* ---------- Next moves ---------- */

/* Pastel washes for the three moves — violet, rose, peach — as in the references' numbered steps. */
const MOVE_TINTS = [
  "bg-[radial-gradient(120%_100%_at_0%_0%,#ffffff_0%,var(--color-tint-violet)_55%,color-mix(in_oklab,var(--color-aura-violet)_55%,white)_100%)]",
  "bg-[radial-gradient(120%_100%_at_0%_0%,#ffffff_0%,var(--color-tint-rose)_55%,color-mix(in_oklab,var(--color-aura-rose)_55%,white)_100%)]",
  "bg-[radial-gradient(120%_100%_at_0%_0%,#ffffff_0%,var(--color-tint-peach)_55%,color-mix(in_oklab,var(--color-aura-peach)_55%,white)_100%)]",
];

export function NextMoves() {
  const report = getKpiReport(RFH.id);
  const moves = report?.financialGap.suggestions.slice(0, 3) ?? [];
  const planHref = `/report#${reportAnchors.financialGap(RFH.id)}`;
  return (
    <Card id="next-moves" className="scroll-mt-24 p-6 sm:p-8" aria-labelledby="moves-title">
      <CardTitle
        id="moves-title"
        title="Your next three moves"
        sub="From the Financial gap and opportunity section of your report, ranked by how much each would change your score"
        action={
          <Link
            to={planHref}
            className="hidden h-10 items-center rounded-full border border-line-2 bg-white px-5 text-[13px] font-medium text-ink transition hover:border-ink/30 sm:inline-flex"
          >
            See full plan
          </Link>
        }
      />
      {moves.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-sm text-ink-2">No suggestions yet. They appear once your report is ready.</p>
      ) : (
        <ol className="mt-6 grid gap-3 lg:grid-cols-3 lg:gap-4">
          {moves.map((m, i) => (
            <li
              key={m.id}
              className={cn(
                "group flex flex-col gap-3 rounded-[20px] border border-white p-5 shadow-[inset_0_1px_0_#fff] transition-transform duration-200 hover:-translate-y-0.5",
                MOVE_TINTS[i % MOVE_TINTS.length],
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <RankBadge n={m.rank} />
                <Pill tone={m.tone === "healthy" ? "healthy" : "accent"}>{m.impact}</Pill>
              </div>
              <h3 className="text-base font-medium tracking-[-0.01em] text-ink">{m.title}</h3>
              <p className="line-clamp-3 text-[13px] leading-[1.5] text-ink-2">{m.detail}</p>
              <Link
                to={`/report#${reportAnchors.suggestion(RFH.id, m.id)}`}
                className="mt-auto inline-flex items-center gap-1 self-start text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink"
              >
                Start
                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      )}
      <Link to={planHref} className="mt-2 inline-flex text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] sm:hidden">
        See full plan
      </Link>
    </Card>
  );
}

/* ---------- Measures ---------- */

export function MeasureDetail({ m }: { m: ScoredMeasure }) {
  const max = Math.max(...m.trend.map((t) => t.score));
  return (
    <div className="grid gap-6 px-3 pb-6 pt-1 sm:px-4 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line">
      <section className="lg:pr-6">
        <h4 className="text-xs font-medium text-ink-3">What it means</h4>
        <p className="mt-2 text-sm leading-[1.55] text-ink">{m.meaning}</p>
        <p className="mt-2 text-xs leading-[1.5] text-ink-3">{m.basis}</p>
      </section>
      <section className="lg:px-6">
        <h4 className="text-xs font-medium text-ink-3">Your trend</h4>
        <ol className="mt-3 flex items-end gap-5">
          {m.trend.map((t, i) => {
            const last = i === m.trend.length - 1;
            return (
              <li key={t.fy} className="flex flex-1 flex-col items-start gap-1.5">
                <span className={cn("tabular text-[17px] tracking-[-0.02em]", last ? "font-medium text-ink" : "text-ink-2")}>{t.score}</span>
                <motion.span
                  className={cn("hatch w-full rounded-[4px]", last ? "bg-data-soft text-data" : "bg-sunk text-[#bdbdb6]")}
                  initial={{ height: 0 }}
                  animate={{ height: Math.max(8, (t.score / max) * 64) }}
                  transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.08 + i * 0.06 }}
                />
                <span className={cn("text-xs", last ? "font-medium text-ink" : "text-ink-3")}>{t.figure}</span>
                <span className="text-[11px] text-ink-3">{t.fy}</span>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="flex flex-col lg:pl-6">
        <h4 className="text-xs font-medium text-ink-3">How to improve</h4>
        <ul className="mt-2 flex flex-col gap-2.5">
          {m.tips.map((tip) => (
            <li key={tip} className="flex gap-2.5 text-[13px] leading-[1.45] text-ink">
              <Check className="mt-0.5 size-3.5 shrink-0 text-pos" strokeWidth={2.5} aria-hidden />
              {tip}
            </li>
          ))}
        </ul>
        <Button className="mt-5 self-start">See the figures behind it</Button>
      </section>
    </div>
  );
}
