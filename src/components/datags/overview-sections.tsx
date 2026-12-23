import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowClockwiseIcon, ArrowDownIcon, ArrowUpRightIcon, CheckIcon, CopySimpleIcon, InfoIcon, ListIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Gauge } from "@/components/charts/gauge";
import {
  BANDS,
  bandLabel,
  company,
  health,
  investor,
  measures,
  type Band,
  type ScoredMeasure,
} from "@/data/overview";
import { Button, Card, CardTitle, IconButton, Pill, RankBadge, ScoreNumber, TextLink } from "./primitives";
import { Logo } from "./nav";
import { NotificationsMenu } from "./notifications";
import { NotificationsMenuV2 } from "./v2/notifications";
import { FilingCheckControl } from "./v2/filing-check";
import { EmptyState, ErrorState, LoadingLabel, Skeleton, type DataState } from "./states";
import { GaugeIcon } from "@phosphor-icons/react";
import { getKpiReport, reportAnchors } from "@/data/report";
import { KPIS, kpiLabel, metricPath, type Kpi } from "@/config/kpis";
import { PAGE_FRAME } from "@/lib/page-frame";
import { useV2 } from "@/lib/v2";
import { SampleDataLabel } from "./v2/sample-data-label";
import { HowWorkedOut } from "./v2/how-worked-out";

const RFH = KPIS[0] as Kpi;

/** One scored measure as the summary shows it: its score, band and where its name links to. */
export interface SummaryMeasure {
  id: string;
  name: string;
  score: number;
  band: Band;
  href: string;
}

/**
 * What the score card shows for one KPI. Revenue & Financial Health reads it from data/overview;
 * other KPIs pass their own (see KpiPage).
 */
export interface ScoreSummary {
  kpi: Kpi;
  score: number;
  band: Band;
  basis: string;
  peerShare: number;
  peerCount: number;
  measures: SummaryMeasure[];
}

const rfhSummary = (): ScoreSummary => ({
  kpi: RFH,
  score: health.score,
  band: health.band,
  basis: health.basis,
  peerShare: health.peerShare,
  peerCount: health.peerCount,
  measures: measures
    .filter((m): m is ScoredMeasure => m.kind === "scored")
    .map((m) => ({ id: m.id, name: m.name, score: m.score, band: m.band, href: metricPath(RFH, { id: m.id.toLowerCase() }) })),
});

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
      className="glass-control inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs transition hover:border-raise"
    >
      <span className="text-ink-3">CIN</span>
      <span className="tabular font-medium text-ink">{company.cin}</span>
      {copied ? <CheckIcon className="size-3.5 text-pos" aria-hidden /> : <CopySimpleIcon className="size-3.5" aria-hidden />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

export function PageHeader({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const v2 = useV2();
  const [checking, setChecking] = useState(false);
  const check = () => {
    setChecking(true);
    setTimeout(() => setChecking(false), 1400);
  };
  return (
    <header className="sticky top-0 z-30 border-b border-raise/60 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-raise)_62%,transparent),color-mix(in_oklab,var(--color-raise)_32%,transparent))] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-raise)_90%,transparent),0_1px_0_rgb(18_17_24/0.04),0_8px_24px_-16px_rgb(18_17_24/0.15)] backdrop-blur-2xl backdrop-saturate-150 lg:rounded-t-[11px]">
      <div className={cn(PAGE_FRAME, "flex h-[72px] items-center justify-between gap-4")}>
        <div className="flex min-w-0 items-center gap-3">
          {onOpenMenu ? (
            <span data-tour="menu" className="lg:hidden">
              <IconButton label="Open navigation" onClick={onOpenMenu} className="glass-control" aria-haspopup="dialog">
                <ListIcon className="size-[18px]" aria-hidden />
              </IconButton>
            </span>
          ) : null}
          <span className="max-[359px]:[zoom:0.8] lg:hidden">
            <Logo height={32} />
          </span>
          <p className="hidden truncate text-sm font-medium text-ink sm:block">{company.name}</p>
          <span className="hidden md:block"><CinChip /></span>
          <SampleDataLabel />
        </div>
        <div className="flex items-center gap-2">
          {v2 ? (
            <>
              <FilingCheckControl />
              <NotificationsMenuV2 />
            </>
          ) : (
            <>
              <p className="mr-2 hidden text-[13px] text-ink-3 whitespace-nowrap lg:block" aria-live="polite">
                {checking ? "Checking MCA for new filings…" : `Last checked ${company.lastChecked}`}
              </p>
              <IconButton label="Check for new filings" onClick={check} className="glass-control">
                <ArrowClockwiseIcon className={cn("block size-4", checking && "animate-spin")} aria-hidden />
              </IconButton>
              <NotificationsMenu />
            </>
          )}
        </div>
      </div>
    </header>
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
const zonesFor = (colors: Record<string, string>) =>
  BANDS.map((b, i) => ({ from: b.from, to: BANDS[i + 1]?.from ?? 100, color: colors[b.id] }));
const ZONES = zonesFor(ZONE_COLOR);

function BandLegend({ band }: { band: Band }) {
  const v2 = useV2();
  const colors = ZONE_COLOR;
  return (
    <ol className="flex flex-col divide-y divide-line text-[13px]" aria-label="Score bands">
      {[...BANDS].reverse().map((b) => {
        const i = BANDS.indexOf(b);
        const to = (BANDS[i + 1]?.from ?? 101) - 1;
        const current = b.id === band;
        return (
          <li
            key={b.id}
            aria-current={current ? "true" : undefined}
            className={cn("flex items-center gap-2.5 py-[7px]", current ? "font-medium text-ink" : "text-ink-3")}
          >
            <span aria-hidden className={cn("rounded-full", v2 ? "size-2.5" : "size-2")} style={{ backgroundColor: colors[b.id] }} />
            <span className="flex-1">{b.label}</span>
            <span className="tabular">{b.from}–{to}</span>
            {current ? <span className="sr-only">(your band)</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function ScoreDial({ score = health.score, band = health.band }: { score?: number; band?: Band }) {
  return (
    <div className="relative mx-auto w-full max-w-[300px]" role="img" aria-label={`Score ${score} out of 100, ${bandLabel(band)}`}>
      <Gauge
        value={score}
        centerValue={score}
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
      <Pill tone="accent" className="absolute bottom-[5%] left-1/2 -translate-x-1/2">{bandLabel(band)}</Pill>
    </div>
  );
}

/** Score dial in a given data state (used by the States page; HealthCard renders the ready dial). */
export function ScoreDialState({ state, onRetry }: { state: DataState; onRetry?: () => void }) {
  if (state === "ready") return <ScoreDial />;
  if (state === "error") {
    return <ErrorState compact title="Couldn’t load your score" body="Your filings are safe. Try again in a moment." onRetry={onRetry} className="min-h-[190px]" />;
  }
  if (state === "loading") {
    return (
      <div aria-busy className="relative mx-auto grid h-[190px] w-full max-w-[300px] place-items-center">
        <LoadingLabel>Loading your score</LoadingLabel>
        <Skeleton className="absolute left-1/2 top-4 h-[150px] w-[260px] -translate-x-1/2 rounded-t-full rounded-b-none bg-transparent ring-[26px] ring-inset ring-ink/[0.06] [clip-path:inset(0_0_0_0)]" />
        <div className="relative mt-10 flex flex-col items-center gap-2">
          <Skeleton className="h-8 w-14" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    );
  }
  return (
    <div className="relative mx-auto w-full max-w-[300px]">
      <div aria-hidden className="opacity-60">
        <Gauge value={0} totalNotches={44} spacing={34} notchCornerRadius={1.5} notchLengthPercent={16} activeFill="var(--color-data)" inactiveFill="var(--color-data-100)" inactiveFillOpacity={1} activeFillOpacity={1} minWidth={200} />
      </div>
      <EmptyState compact icon={<GaugeIcon />} title="Not scored yet" body="Upload at least one year of filings to get your score." className="absolute inset-x-0 bottom-0" />
    </div>
  );
}

/** Investor readiness — shown on the report page only (not on the KPI overview). */
export function InvestorReadinessPanel({ linkToReport = false }: { linkToReport?: boolean }) {
  return (
    <section aria-labelledby="inv-title" className="flex h-full flex-col gap-3">
      <div>
        <h3 id="inv-title" className="text-[15px] font-medium text-ink">Investor readiness</h3>
        <p className="mt-0.5 text-xs text-ink-3">{investor.source}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <ScoreNumber value={investor.score} size="lg" />
        <Pill tone="warn" className="mb-1.5">{investor.label}</Pill>
      </div>
      <p className="text-sm leading-[1.6] text-ink-2">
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

function ExtremeRow({ label, m }: { label: string; m: SummaryMeasure }) {
  return (
    <div className="py-3.5 first:pt-0">
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-1 flex items-center justify-between gap-3">
        <Link
          to={m.href}
          className="min-w-0 truncate text-[15px] font-medium text-ink underline decoration-transparent underline-offset-4 hover:decoration-line-2"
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
export function SubmetricExtremes({ summary = rfhSummary() }: { summary?: ScoreSummary }) {
  const reduce = useReducedMotion();
  const scored = summary.measures;
  if (scored.length === 0) return null;
  const strongest = scored.reduce((a, b) => (b.score > a.score ? b : a));
  const weakest = scored.reduce((a, b) => (b.score < a.score ? b : a));
  return (
    <section aria-labelledby="extremes-title" className="flex h-full flex-col gap-4">
      <div>
        <h3 id="extremes-title" className="text-[15px] font-medium text-ink">{scored.length === 1 ? "The scored measure" : "Strongest and weakest measure"}</h3>
        <p className="mt-0.5 text-xs text-ink-3">Out of {scored.length} scored {scored.length === 1 ? "measure" : "measures"} in {kpiLabel(summary.kpi)}</p>
      </div>
      <dl className="divide-y divide-line">
        <ExtremeRow label="Strongest" m={strongest} />
        {weakest.id !== strongest.id ? <ExtremeRow label="Weakest" m={weakest} /> : null}
      </dl>
      <Button className="mt-auto self-start" onClick={() => scrollToMeasures(reduce)}>
        View all metrics
        <ArrowDownIcon className="size-3.5" aria-hidden />
      </Button>
    </section>
  );
}

export function HealthCard({ summary = rfhSummary() }: { summary?: ScoreSummary }) {
  const v2 = useV2();
  return (
    <Card className="@container p-6 sm:p-8" aria-labelledby="health-title">
      <CardTitle
        id="health-title"
        title="Score breakdown"
        sub={summary.basis}
        action={
          // v2: the method button sits here, in the score it explains.
          v2 ? <HowWorkedOut kpiName={summary.kpi.name} /> : <TextLink href="#how" className="hidden sm:inline">How it’s worked out</TextLink>
        }
      />

      {/* Wide: dial | band key | strongest/weakest.  Medium: dial + key, extremes below.  Narrow: stacked. */}
      <div className="mt-6 grid items-center gap-x-10 gap-y-6 @[36rem]:grid-cols-[minmax(0,1fr)_200px] @[48rem]:grid-cols-[minmax(0,250px)_180px_minmax(0,1fr)] @[60rem]:grid-cols-[minmax(0,300px)_200px_minmax(0,1fr)]">
        <ScoreDial score={summary.score} band={summary.band} />
        <BandLegend band={summary.band} />
        <div className="border-t border-line pt-6 @[36rem]:col-span-2 @[48rem]:col-span-1 @[48rem]:h-full @[48rem]:border-l @[48rem]:border-t-0 @[48rem]:pl-8 @[48rem]:pt-0 @[60rem]:pl-10">
          <SubmetricExtremes summary={summary} />
        </div>
      </div>

      {/* v2 (Stage 3): the header already says how you compare, so this second line goes. */}
      {v2 ? null : (
      <p className="mt-7 flex flex-wrap items-center gap-x-1.5 border-t border-line pt-5 text-sm text-ink-2">
        Ahead of <b className="font-medium text-ink">{Math.round(summary.peerShare * 100)}%</b> of {summary.peerCount} similar companies
        <button type="button" aria-label="About comparable companies" className="grid place-items-center opacity-70 hover:opacity-100">
          <InfoIcon className="size-3.5" aria-hidden />
        </button>
      </p>
      )}
    </Card>
  );
}

/* ---------- Next moves ---------- */

/* One shared wash for every move, in the primary (violet), so the three read as one set. */
const MOVE_TINT =
  "bg-[radial-gradient(120%_100%_at_0%_0%,var(--color-surface)_0%,var(--color-data-50)_55%,var(--color-data-100)_100%)]";

/** One suggested move as the card shows it. */
export interface MoveItem {
  id: string;
  rank: number;
  kind: string;
  title: string;
  why: string;
  href: string;
  /** Link text; "Start" by default. */
  cta?: string;
}

export interface MovesSummary {
  sub: string;
  moves: MoveItem[];
  /** The full plan in the report; leave out when there is no report for this KPI. */
  planHref?: string;
}

function rfhMoves(): MovesSummary {
  const report = getKpiReport(RFH.id);
  return {
    sub: "Biggest effect on operating income first",
    planHref: `/report#${reportAnchors.financialGap(RFH.id)}`,
    moves: (report?.financialGap.actions ?? []).map((m) => ({
      id: m.id,
      rank: m.rank,
      kind: m.type === "protect" ? "Protect revenue" : "Grow revenue",
      title: m.title,
      why: m.why,
      href: `/report#${reportAnchors.action(RFH.id, m.id)}`,
    })),
  };
}

export function NextMoves({ summary = rfhMoves() }: { summary?: MovesSummary }) {
  const { moves, planHref } = summary;
  return (
    <Card id="next-moves" className="scroll-mt-24 p-6 sm:p-8" aria-labelledby="moves-title">
      <CardTitle
        id="moves-title"
        title="Your next moves"
        sub={summary.sub}
        action={
          planHref ? (
            <Link
              to={planHref}
              className="hidden h-10 items-center rounded-full border border-line-2 bg-surface px-5 text-[13px] font-medium text-ink transition-colors hover:border-ink/30 sm:inline-flex"
            >
              See full plan
            </Link>
          ) : undefined
        }
      />
      {moves.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-sm text-ink-2">No suggestions yet. They appear once your report is ready.</p>
      ) : (
        <ol className={cn("mt-6 grid gap-3 lg:gap-4", moves.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
          {moves.map((m) => (
            <li
              key={m.id}
              className={cn(
                "group flex flex-col gap-3 rounded-[16px] border border-raise p-5 shadow-[inset_0_1px_0_var(--color-raise)] transition-[border-color] duration-150 hover:border-data-200",
                MOVE_TINT,
              )}
            >
              <div className="flex items-center gap-3">
                <RankBadge n={m.rank} />
                <span className="text-[13px] font-medium text-ink-2">{m.kind}</span>
              </div>
              <h3 className="text-base font-medium text-ink">{m.title}</h3>
              <p className="line-clamp-3 text-sm leading-[1.6] text-ink-2">{m.why}</p>
              <Link
                to={m.href}
                className={cn(skiperUnderline, "mt-auto gap-1 self-start text-[13px] font-medium text-ink")}
              >
                {m.cta ?? "Start"}
                {m.href.startsWith("#") ? (
                  <ArrowDownIcon className="size-3.5 transition-transform group-hover:translate-y-px" aria-hidden />
                ) : (
                  <ArrowUpRightIcon className="size-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" aria-hidden />
                )}
              </Link>
            </li>
          ))}
        </ol>
      )}
      {planHref ? (
        <Link to={planHref} className={cn(skiperUnderline, "mt-2 text-[13px] font-medium text-ink sm:hidden")}>
          See full plan
        </Link>
      ) : null}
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
                <span className={cn("tabular text-[17px]", last ? "font-medium text-ink" : "text-ink-2")}>{t.score}</span>
                <motion.span
                  className={cn("hatch w-full rounded-[4px]", last ? "bg-data-soft text-data" : "bg-sunk text-[#bdbdb6] dark:text-ink/20")}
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
            <li key={tip} className="flex gap-2.5 text-[13px] leading-[1.55] text-ink">
              <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-pos" weight="bold" aria-hidden />
              {tip}
            </li>
          ))}
        </ul>
        <Button className="mt-5 self-start">See the figures behind it</Button>
      </section>
    </div>
  );
}
