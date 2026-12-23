/*
  Market claims: the charts of the RFH report's section 02 (report/market-claims.tsx), all drawn from one run over
  the pitch deck. Words are kept to what a founder needs to act: the claim, the data, how far apart they are and the
  verdict. Quotes and sources sit one click away, under each claim.

    Claims against our data → One scale       every checked claim as a share of our data, 100% marked; past it,
                                              the overshoot is coral and labelled. Comparisons listed under it
    Claim by claim          → Two bars each   grouped by outcome, problems first: your deck over our data on one
                                              scale, with a one-line reading and the quote and sources behind it
    TAM, SAM and SOM        → Circles + list  drawn inside the market we measure, area true to size, in ₹ and in
                                              students; then the customer groups we counted
    Who the deck sells to   → One list        each customer group the deck names, whether our data covers it and
                                              what we counted for it

  Colours follow the report's charts: violet carries the data, coral is the part past it. Verdicts are tinted chips
  with a word (never colour alone). Lower bounds and comparisons test no limit, so they read in grey, as neutral.
*/
import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CaretDownIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { ClaimAnalysisDTO, ClaimCheckDTO, ClaimTier, ClaimType, ClaimVerdict, CustomerBaseDTO, CustomerPoolDTO } from "@/data/mock/kpi-api";
import { Pill } from "../primitives";
import { EASE, useDrawn } from "../report/financial-gap/motion";
import { revealFold } from "@/lib/report-folds";
import { useV2 } from "@/lib/v2";
import { PANEL, Tag } from "./chart-panels";
import { claimRows, pop, type ClaimRow, type Outcome } from "./chart-utils";

/* ---------- Words ---------- */

const TIER: Record<ClaimTier, string | null> = { tam: "TAM", sam: "SAM", som: "SOM", unlabelled: null };
const TYPE: Record<ClaimType, string> = {
  market_size: "Market size",
  customer_count: "Customers",
  price: "Price",
  revenue_claim: "Revenue",
  growth: "Growth",
  target_customer_text: "Who buys",
  geography: "Where",
};
const MODEL: Record<CustomerPoolDTO["model"], string> = { b2c: "B2C", b2b_institution: "B2B", b2g: "B2G", b2b_factory: "B2B" };

type PillTone = React.ComponentProps<typeof Pill>["tone"];
const TONE_TEXT: Partial<Record<PillTone, string>> = { critical: "text-critical", weak: "text-warn", developing: "text-developing", healthy: "text-pos", na: "text-na" };

/** The founder's words for each outcome. Lower bound, comparison and the two gaps are grey: neutral, never a pass. */
const VERDICT: Record<ClaimVerdict, { tone: PillTone; label: string }> = {
  impossible: { tone: "critical", label: "Larger than the market" },
  above_estimate: { tone: "weak", label: "Above our estimate" },
  below_estimate: { tone: "weak", label: "Below our estimate" },
  near_limit: { tone: "developing", label: "At the limit" },
  fits: { tone: "healthy", label: "Fits the data" },
  lower_bound: { tone: "na", label: "Lower bound" },
  comparison_only: { tone: "na", label: "Comparison only" },
  not_comparable: { tone: "na", label: "Not comparable" },
  not_available: { tone: "na", label: "Not available" },
};

/** The four outcome groups on the page, problems first. */
const OUTCOMES: Record<Outcome, { title: string; tone: PillTone; note?: string }> = {
  off: { title: "Off the data", tone: "weak" },
  fits: { title: "Fits the data", tone: "healthy" },
  untested: { title: "Compared, no limit", tone: "na", note: "These figures aren't a ceiling, so nothing is judged" },
  gap: { title: "Couldn't check", tone: "na" },
};

/** Tinted chip colours per tone: the reading sits on a wash of its own colour, so it reads as a status, not body text. */
const CHIP: Partial<Record<PillTone, string>> = {
  critical: "bg-critical/[0.09] text-critical",
  weak: "bg-warn/[0.09] text-warn",
  developing: "bg-developing/[0.09] text-developing",
  healthy: "bg-pos/[0.09] text-pos",
  na: "bg-surface text-na ring-1 ring-inset ring-ink/15",
};

/** A status chip: tinted, a dot (hollow for neutral) or an arrow for which way a claim misses. */
export function Chip({ tone, dir, children, className }: { tone: PillTone; dir?: "up" | "down"; children: React.ReactNode; className?: string }) {
  const Arrow = dir === "up" ? ArrowUpIcon : dir === "down" ? ArrowDownIcon : null;
  return (
    <span data-pill={tone} className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium leading-none", CHIP[tone], className)}>
      {Arrow ? (
        <Arrow aria-hidden weight="bold" className="size-3" />
      ) : (
        <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full bg-current", tone === "na" && "bg-transparent ring-1 ring-current")} />
      )}
      {children}
    </span>
  );
}

/** Short verdicts, for chips in tight rows. */
const SHORT: Record<ClaimVerdict, string> = {
  impossible: "Larger than the market",
  above_estimate: "Above estimate",
  below_estimate: "Below estimate",
  near_limit: "At the limit",
  fits: "Fits",
  lower_bound: "Lower bound",
  comparison_only: "Compared",
  not_comparable: "Not comparable",
  not_available: "Not available",
};

/** A check's verdict as a chip. Over the data points up, under it points down. */
export function Verdict({ verdict, short, className }: { verdict: ClaimVerdict; short?: boolean; className?: string }) {
  const v = VERDICT[verdict];
  const dir = verdict === "impossible" || verdict === "above_estimate" ? "up" : verdict === "below_estimate" ? "down" : undefined;
  return (
    <Chip tone={v.tone} dir={dir} className={className}>
      {short ? SHORT[verdict] : v.label}
    </Chip>
  );
}

/** The first figure in a line ("95.7%", "3.6×") in violet, so it's read first. */
export function Emph({ text, className }: { text: string; className?: string }) {
  const m = text.match(/[−-]?\d[\d,.]*\s?(%|×)/);
  if (!m || m.index === undefined) return <span className={className}>{text}</span>;
  return (
    <span className={className}>
      {text.slice(0, m.index)}
      <span className="tabular font-medium text-data">{m[0]}</span>
      {text.slice(m.index + m[0].length)}
    </span>
  );
}

/* ---------- Claims that fit the data ---------- */

/**
 * Your deck over our data, on one scale. The data bar is pale violet to its figure, with its range bracketed; a floor
 * runs on dashed (it could be more); a comparison is grey. Your bar is solid violet up to the data's limit and coral
 * past it, so an overshoot is the coral part.
 */
function CompareBars({ check, drawn, instant, delay }: { check: ClaimCheckDTO; drawn: boolean; instant: boolean; delay: number }) {
  const c = check.claim!;
  const m = check.market!;
  const values = [0, c.value, m.value, m.low ?? 0, m.high ?? 0];
  const lo = Math.min(...values);
  const hi = Math.max(...values) * (m.basis === "floor" ? 1.25 : 1.04);
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const over = check.verdict === "impossible" || check.verdict === "above_estimate" ? (m.high ?? m.value) : check.verdict === "near_limit" ? m.value : null;
  const short = check.verdict === "below_estimate" ? (m.low ?? m.value) : null;
  const solidTo = over !== null && c.value > over ? over : c.value;
  const span = (a: number, b: number) => ({ left: `${x(Math.min(a, b))}%`, width: `max(3px, ${Math.abs(x(b) - x(a))}%)` });
  const grow = (d: number) => ({
    initial: { scaleX: 0 },
    animate: { scaleX: drawn ? 1 : 0 },
    transition: instant ? { duration: 0 } : { duration: 0.7, ease: EASE, delay: delay + d },
  });
  const qualifier = m.basis === "estimate" ? "est." : m.basis === "floor" ? "at least" : m.basis === "comparison" ? "compare" : "counted";
  // Phone: name and value on one line, the bar full width under them. Wider: name | bar | value on one line.
  const row = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[60px_minmax(0,1fr)_auto]";
  const track = "relative order-3 col-span-2 h-3 rounded-full bg-ink/[0.04] sm:order-none sm:col-span-1";
  const value = "tabular order-2 whitespace-nowrap text-right text-[13px] sm:order-none sm:min-w-[96px]";
  return (
    <div className="flex flex-col gap-2.5 sm:gap-2" aria-hidden>
      <div className={row}>
        <span className="text-[11px] text-ink-3">Your deck</span>
        <div className={track}>
          <motion.span {...grow(0)} className="bar-glow-x absolute inset-y-0 origin-left rounded-full" style={span(0, solidTo)} />
          {over !== null && c.value > over ? (
            <motion.span
              {...grow(0.35)}
              className="bar-ghost-coral absolute -inset-y-0.5 grid origin-left place-items-center overflow-hidden rounded-r-full border border-dashed border-data-2-ink"
              style={span(over, c.value)}
            >
              <span className="tabular truncate px-1 text-[11px] font-medium leading-none text-data-2-ink">+{amount(c.value - over, m.display)} past our data</span>
            </motion.span>
          ) : null}
          {short !== null && c.value < short ? (
            <span className="absolute inset-y-0 rounded-r-full border border-dashed border-data-2-ink" style={span(c.value, short)} />
          ) : null}
        </div>
        <span className={cn(value, "font-medium text-ink")}>{c.display}</span>
      </div>
      <div className={row}>
        <span className="text-[11px] text-ink-3">Our data</span>
        <div className={track}>
          <motion.span
            {...grow(0.1)}
            className={cn("absolute inset-y-0 origin-left rounded-full", m.basis === "comparison" ? "bg-ink/15" : "bar-ghost")}
            style={span(0, m.value)}
          />
          {m.basis === "floor" ? <span className="absolute right-1 top-1/2 h-0 -translate-y-1/2 border-t-2 border-dashed border-data-300" style={{ left: `calc(${x(m.value)}% + 4px)` }} /> : null}
          {m.low !== undefined && m.high !== undefined ? (
            <span className="absolute -inset-y-1 rounded-[3px] border-x-[1.5px] border-data-800/70" style={span(m.low, m.high)}>
              <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-data-800/70" />
            </span>
          ) : null}
          {lo < 0 ? <span className="absolute -inset-y-1.5 w-px bg-ink/30" style={{ left: `${x(0)}%` }} /> : null}
        </div>
        <span className={cn(value, "text-ink-2")}>
          {m.display} <span className="text-[11px] text-ink-3">{qualifier}</span>
        </span>
      </div>
    </div>
  );
}

/** One claim's two bars, your deck over our data, drawing in when scrolled to. */
export function ClaimCompare({ check }: { check: ClaimCheckDTO }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  if (!check.claim || !check.market) return null;
  return (
    <div ref={ref}>
      <CompareBars check={check} drawn={drawn} instant={instant} delay={0.2} />
    </div>
  );
}

/** One line per other reading of the claim: against another group, or why it couldn't be checked there. */
function OtherCheck({ check, group }: { check: ClaimCheckDTO; group?: string }) {
  return (
    <li className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <span className="text-xs text-ink-2">
        {check.reason ? (
          <>
            {group ? <span className="text-ink-3">Against {group.toLowerCase()}: </span> : null}
            {check.reason}
          </>
        ) : (
          <Emph text={check.text} />
        )}
      </span>
      <Verdict verdict={check.verdict} short />
    </li>
  );
}

function ClaimItem({ row, outcome, pools, drawn, instant, delay }: { row: ClaimRow; outcome: Outcome; pools: CustomerPoolDTO[]; drawn: boolean; instant: boolean; delay: number }) {
  const [open, setOpen] = useState(false);
  const { claim, primary, others } = row;
  const fitsElsewhere = outcome === "off" ? others.find((o) => o.verdict === "fits" && o.market) : undefined;
  const id = `claim-${claim.id}-more`;
  const v2 = useV2();
  const more = (
    <div className="mt-3 rounded-[12px] bg-ink/[0.025] px-3.5 py-3">
      <q className="block text-[13px] leading-snug text-ink">{claim.quote}</q>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[11px] text-ink-3">
        <span>Page {claim.page}</span>
        <span aria-hidden>·</span>
        {claim.quoteCheck === "verbatim" ? <span>Quote found on the page</span> : <span className="text-warn">Read from an image, not checked against the page's text</span>}
        {claim.sourceNote ? (
          <>
            <span aria-hidden>·</span>
            <span>Deck cites {claim.sourceNote}</span>
          </>
        ) : null}
      </p>
      {primary.market ? (
        <p className="mt-2.5 text-xs text-ink-2">
          <span className="text-ink-3">Data: </span>
          {primary.market.display}
          {primary.market.range ? ` (range ${primary.market.range})` : ""} · {primary.market.source}
        </p>
      ) : null}
      {others.length ? (
        <>
          <p className="mt-3 text-[11px] text-ink-3">Also checked</p>
          <ul className="divide-y divide-dashed divide-line-2">
            {others.map((o) => <OtherCheck key={o.id} check={o} group={pools.find((p) => p.id === o.poolId)?.label} />)}
          </ul>
        </>
      ) : null}
    </div>
  );
  return (
    <li id={`claim-${claim.id}`} className="scroll-mt-[156px] px-4 py-5 sm:px-5 xl:scroll-mt-[104px]">
      {/* One line: what the claim is, and its verdict. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {TIER[claim.tier] ? <Tag>{TIER[claim.tier]}</Tag> : null}
          <span className="text-[17px] font-medium leading-snug text-ink">{claim.label}</span>
          <span className="text-xs text-ink-3">{TYPE[claim.type]}</span>
        </p>
        {outcome === "gap" ? <Chip tone="na">Couldn't check</Chip> : <Verdict verdict={primary.verdict} />}
      </div>
      {primary.claim && primary.market ? (
        <div className="mt-3.5">
          <CompareBars check={primary} drawn={drawn} instant={instant} delay={delay} />
        </div>
      ) : null}
      {/* One reading line; off the data, the reading that does fit is the way back. */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
        <p className="min-w-0 text-sm leading-[1.6] text-ink-2">
          {outcome === "gap" ? primary.reason : <Emph text={primary.text} />}
          {fitsElsewhere?.market ? (
            <span className="text-pos">
              {" "}
              <span aria-hidden className="text-ink-3">·</span> Fits if you mean {fitsElsewhere.market.label.toLowerCase()} ({fitsElsewhere.share}%)
            </span>
          ) : null}
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full text-xs text-ink-3 transition-colors hover:text-ink"
        >
          Quote and sources
          <CaretDownIcon aria-hidden className={cn("size-3 transition-transform", open && "rotate-180")} />
        </button>
      </div>
      {/* v2 (4.12): stays in the page while closed, so printing includes it. */}
      {v2 ? (
        <div id={id} hidden={!open}>
          {more}
        </div>
      ) : (
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden"
          >
            {more}
          </motion.div>
        ) : null}
      </AnimatePresence>
      )}
    </li>
  );
}

export function ClaimChecksChart({ analysis }: { analysis: ClaimAnalysisDTO }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const groups = claimRows(analysis);
  let i = 0;
  const delays = new Map<string, number>();
  for (const g of groups) for (const r of g.rows) delays.set(r.claim.id, i++ * 0.08);
  return (
    <div ref={ref} className="flex flex-col gap-4">
      {groups.map((g) => {
        const o = OUTCOMES[g.outcome];
        return (
          <section key={g.outcome} aria-label={o.title} className={cn(PANEL, g.outcome === "gap" && "border-dashed border-ink/20")}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line-2 px-4 pb-3 pt-4 sm:px-5">
              <h4 className="flex items-center gap-2 text-[15px] font-medium text-ink">
                <span aria-hidden className={cn("size-2 rounded-full", TONE_TEXT[o.tone], o.tone === "na" ? "ring-[1.5px] ring-current" : "bg-current")} />
                {o.title}
              </h4>
              <span className="tabular text-xs text-ink-3">
                {g.rows.length} {g.rows.length === 1 ? "claim" : "claims"}
              </span>
              {o.note ? <p className="w-full text-[11px] text-ink-3">{o.note}</p> : null}
            </div>
            <ul className="divide-y divide-dashed divide-line-2">
              {g.rows.map((r) => <ClaimItem key={r.claim.id} row={r} outcome={g.outcome} pools={analysis.pools} drawn={drawn} instant={instant} delay={delays.get(r.claim.id) ?? 0} />)}
            </ul>
          </section>
        );
      })}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-glow-x inline-block h-2.5 w-3.5 rounded-[3px]" />Your deck</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-ghost inline-block h-2.5 w-3.5 rounded-[3px]" />Our data</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-3.5 rounded-[2px] border-x-[1.5px] border-data-800/70" />Data's range</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="bar-ghost-coral inline-block h-2.5 w-3.5 rounded-[3px] border border-dashed border-data-2-ink" />Past the data</span>
      </div>
    </div>
  );
}

/* ---------- Claims at a glance: every checked claim on one scale ---------- */

/** An amount in the market figure's own units: "₹1,200 Cr", "51,500", "2.4 L". */
function amount(n: number, like: string) {
  const r = Math.round(Math.abs(n));
  if (like.startsWith("₹")) return `₹${r.toLocaleString("en-IN")}${/Cr/.test(like) ? " Cr" : ""}`;
  if (r >= 1e7) return `${+(r / 1e7).toFixed(2)} Cr`;
  if (r >= 1e5) return `${+(r / 1e5).toFixed(1)} L`;
  return r.toLocaleString("en-IN");
}

/** A row of the overview: a jump to the claim's detail further down the page. */
function OverviewRow({ id, onJump, className, label, children }: { id: string; onJump: (e: React.MouseEvent) => void; className: string; label?: string; children: React.ReactNode }) {
  return (
    <a href={`#claim-${id}`} onClick={onJump} className={className} aria-label={label}>
      {children}
    </a>
  );
}

const OVER: ClaimVerdict[] = ["impossible", "above_estimate", "near_limit"];

/**
 * Every claim checked against a limit, on one scale where our data is 100%. A bar that ends in the grey zone fits, and
 * its length is the share of the data it takes up. A bar that runs into the coral zone is past the data: the coral
 * part is by how much, labelled with the amount. The scale is even up to 100% and then steps in whole multiples, so a
 * 3.6× claim stays on the page without squashing the rest; the ticks say so. Comparisons test no limit, so they're
 * listed under the chart, unscored. Each row jumps to its claim below.
 */
export function ClaimsOverview({ analysis, bare }: {
  analysis: ClaimAnalysisDTO;
  /** On a chart ground with its own block title (the report): no box, and the title is for screen readers only. */
  bare?: boolean;
}) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const reduce = useReducedMotion();
  const groups = claimRows(analysis);
  const rowsOf = (o: Outcome) => groups.find((g) => g.outcome === o)?.rows ?? [];
  const fits = rowsOf("fits");
  const checked = [...rowsOf("off"), ...fits].filter((r) => r.primary.claim && r.primary.market);
  const rest = [...rowsOf("untested"), ...rowsOf("gap")];

  const ratio = (r: ClaimRow) => r.primary.claim!.value / r.primary.market!.value;
  const most = Math.max(1, ...checked.map(ratio));
  const top = most > 1.5 ? Math.ceil(most) : 1.5;
  const at = top > 1.5 ? 0.68 : 0.8; // where 100% sits across the track
  const x = (v: number) => (v <= 1 ? v * at : at + ((Math.min(v, top) - 1) / (top - 1)) * (1 - at)) * 100;
  const multiples = top > 1.5 ? Array.from({ length: top - 1 }, (_, i) => i + 2) : [];

  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(`claim-${id}`);
    if (!el) return;
    e.preventDefault();
    revealFold(el);
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // A brief violet wash shows which claim the row led to.
    if (!reduce) el.animate([{ backgroundColor: "var(--color-data-50)" }, { backgroundColor: "transparent" }], { duration: 1600, delay: 450, easing: "ease-out" });
  };
  const grow = (d: number) => ({
    initial: { scaleX: 0 },
    animate: { scaleX: drawn ? 1 : 0 },
    transition: instant ? { duration: 0 } : { duration: 0.7, ease: EASE, delay: d },
  });

  // Phone: name and verdict on one line, then the bar and its number. Wider: name | bar | number | verdict, every row
  // on the same fixed columns so the bars line up.
  const grid = "grid grid-cols-[minmax(0,1fr)_48px] items-center gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,184px)_minmax(0,1fr)_52px_120px] sm:gap-x-4";
  const link = cn(grid, "group -mx-2 rounded-[10px] px-2 py-2 transition-colors hover:bg-ink/[0.025] focus-visible:outline-2 focus-visible:outline-action/40");
  const head = (r: ClaimRow, chip: React.ReactNode) => (
    <span className="col-span-2 flex min-w-0 items-center justify-between gap-3 sm:contents">
      <span className="flex min-w-0 items-center gap-2 sm:order-1">
        {TIER[r.claim.tier] ? <Tag>{TIER[r.claim.tier]}</Tag> : null}
        <span className="truncate text-[13px] font-medium text-ink group-hover:underline group-hover:decoration-line-2 group-hover:underline-offset-4">{r.claim.label}</span>
      </span>
      <span className="flex justify-end sm:order-4">{chip}</span>
    </span>
  );
  const blank = <span className="hidden sm:block" />;


  return (
    <section aria-labelledby="claims-overview-title" className={cn(!bare && PANEL, !bare && "px-4 pb-4 pt-4 sm:px-5")}>
      <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line-2 pb-3", bare && "justify-end")}>
        <h4 id="claims-overview-title" className={cn("text-[15px] font-medium text-ink", bare && "sr-only")}>
          Your claims against our data
        </h4>
        {checked.length ? (
          <span className="flex items-center gap-2.5">
            <span aria-hidden className="flex gap-1">
              {[...fits, ...rowsOf("off")].map((r) => (
                <span key={r.claim.id} className={cn("h-2 w-5 rounded-full", r.primary.verdict === "fits" ? "bar-glow-x" : "bar-ghost-coral border border-dashed border-data-2-ink")} />
              ))}
            </span>
            <span className="tabular text-xs text-ink-3">
              <b className="text-[15px] font-medium text-ink">{fits.length}</b> of {checked.length} fit
            </span>
          </span>
        ) : null}
      </div>

      {checked.length ? (
        <div ref={ref} className="mt-3">
          {/* The two zones, named once above the bars. */}
          <div className={cn(grid, "pb-1")} aria-hidden>
            {blank}
            <span className="relative h-4 text-[11px]">
              <span className="absolute left-0 top-0 text-ink-3">Inside our data</span>
              <span className="absolute top-0 whitespace-nowrap text-data-2-ink" style={{ left: `calc(${x(1)}% + 6px)` }}>
                Past our data
              </span>
            </span>
            <span />
            {blank}
          </div>
          <ol className="flex flex-col">
            {checked.map((r, i) => {
              const c = r.primary.claim!;
              const m = r.primary.market!;
              const v = ratio(r);
              const limit = r.primary.verdict === "near_limit" ? 1 : (m.high ?? m.value) / m.value;
              const past = OVER.includes(r.primary.verdict) && v > limit;
              const short = r.primary.verdict === "below_estimate" ? (m.low ?? m.value) / m.value : null;
              const num = v >= 1 ? `${v.toFixed(1)}×` : `${(v * 100).toFixed(1)}%`;
              const over = past ? amount(c.value - (m.high ?? m.value), m.display) : null;
              const d = i * 0.08;
              return (
                <li key={r.claim.id}>
                  <OverviewRow id={r.claim.id} onJump={jump(r.claim.id)} className={link} label={`${r.claim.label}: ${v >= 1 ? `${num} our data` : `${num} of our data`}${over ? `, ${over} past it` : ""}. ${VERDICT[r.primary.verdict].label}.`}>
                    {head(r, <Verdict verdict={r.primary.verdict} short />)}
                    <span className="relative h-[18px] sm:order-2" aria-hidden>
                      <span className="absolute inset-y-0 left-0 rounded-l-full bg-ink/[0.045]" style={{ width: `${x(1)}%` }} />
                      <span className="absolute inset-y-0 right-0 rounded-r-full bg-data-2-soft" style={{ left: `${x(1)}%` }} />
                      {m.low !== undefined && m.high !== undefined ? (
                        <span className="absolute -inset-y-[3px] rounded-[3px] border-x-[1.5px] border-data-800/60" style={{ left: `${x(m.low / m.value)}%`, width: `${x(m.high / m.value) - x(m.low / m.value)}%` }} />
                      ) : null}
                      <motion.span {...grow(d)} className="bar-glow-x absolute inset-y-0 left-0 origin-left rounded-full" style={{ width: `max(3px, ${x(past ? limit : v)}%)` }} />
                      {past ? (
                        <motion.span
                          {...grow(d + 0.35)}
                          className="bar-ghost-coral absolute inset-y-0 grid origin-left place-items-center overflow-hidden rounded-r-full border border-dashed border-data-2-ink"
                          style={{ left: `${x(limit)}%`, width: `${x(v) - x(limit)}%` }}
                        >
                          <span className="tabular truncate px-1 text-[11px] font-medium leading-none text-data-2-ink">+{over}</span>
                        </motion.span>
                      ) : null}
                      {short !== null && v < short ? (
                        <span className="absolute inset-y-0 rounded-r-full border border-dashed border-data-2-ink" style={{ left: `${x(v)}%`, width: `${x(short) - x(v)}%` }} />
                      ) : null}
                      <span className="absolute -inset-y-[5px] border-l border-dashed border-ink/40" style={{ left: `${x(1)}%` }} />
                    </span>
                    <span className="tabular text-right text-[15px] font-medium text-ink sm:order-3">{num}</span>
                  </OverviewRow>
                </li>
              );
            })}
          </ol>
          {/* The scale: even to 100%, then whole multiples. */}
          <div className={cn(grid, "pt-1")} aria-hidden>
            {blank}
            <span className="tabular relative h-4 text-[11px] text-ink-3">
              <span className="absolute left-0">0</span>
              <span className="absolute -translate-x-1/2" style={{ left: `${x(0.5)}%` }}>50%</span>
              <span className="absolute -translate-x-1/2 font-medium text-ink-2" style={{ left: `${x(1)}%` }}>100%</span>
              {multiples.map((n, i) => (
                <span key={n} className={cn("absolute", i === multiples.length - 1 ? "-translate-x-full" : "hidden -translate-x-1/2 sm:inline")} style={{ left: `${x(n)}%` }}>
                  {n}×
                </span>
              ))}
            </span>
            <span />
            {blank}
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-3">
            <span>Bar length is your claim as a share of our data</span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-3 w-3.5 rounded-[2px] border-x-[1.5px] border-data-800/60" />
              Our data's range
            </span>
          </p>
        </div>
      ) : null}

      {rest.length ? (
        <div className="mt-4 border-t border-line-2 pt-3">
          <p className="text-xs text-ink-2">
            Compared, not scored <span className="text-ink-3">· these figures aren't a ceiling</span>
          </p>
          <ol className="mt-1 flex flex-col">
            {rest.map((r) => {
              const c = r.primary;
              return (
                <li key={r.claim.id}>
                  <OverviewRow id={r.claim.id} onJump={jump(r.claim.id)} className={link}>
                    {head(r, r.primary.claim ? <Verdict verdict={c.verdict} short /> : <Chip tone="na">Couldn't check</Chip>)}
                    <span className="col-span-2 text-[13px] text-ink-2 sm:order-2">
                      {c.claim && c.market ? (
                        <>
                          <span className="tabular font-medium text-ink">{c.claim.display}</span> <span className="text-ink-3">vs</span>{" "}
                          <span className="tabular">{c.market.display}</span> <span className="text-ink-3">in our data</span>
                        </>
                      ) : (
                        c.reason
                      )}
                    </span>
                  </OverviewRow>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

/* ---------- Market size ---------- */

interface Ring {
  id: string;
  tier: string;
  name: string;
  value: number;
  display: string;
  verdict: ClaimVerdict | null;
}
interface Base {
  name: string;
  value: number;
  high?: number;
  display: string;
  detail: string;
}

/**
 * The market as a circle with your tiers inside it, area true to size and sitting on one baseline, as a pitch deck
 * draws TAM, SAM and SOM. The market is pale violet with its range as a dashed ring; your tiers are white with a
 * violet edge, named at the top (or just above, when too small to hold a name).
 */
function Rings({ title, base, rings }: { title: string; base: Base; rings: Ring[] }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const W = 220;
  const R = 96;
  const floor = 206;
  const max = Math.max(base.high ?? base.value, ...rings.map((r) => r.value));
  const rOf = (v: number) => Math.max(5, R * Math.sqrt(v / max));
  const ordered = [...rings].sort((a, b) => b.value - a.value);
  const share = (v: number) => {
    const p = (v / base.value) * 100;
    return `${p >= 10 ? Math.round(p) : p.toFixed(1)}%`;
  };
  const circle = (r: number, delay: number) => ({
    initial: { scale: 0, opacity: 0 },
    animate: drawn ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 },
    transition: instant ? { duration: 0 } : { duration: 0.6, ease: EASE, delay },
    style: { transformOrigin: `${W / 2}px ${floor}px` },
    cx: W / 2,
    cy: floor - r,
    r,
  });
  return (
    <section className={cn(PANEL, "flex flex-col px-4 pb-4 pt-4 sm:px-5")}>
      <h4 className="text-[15px] font-medium text-ink">{title}</h4>
      <div ref={ref} className="mx-auto mt-2 w-full max-w-[240px]">
        <svg viewBox={`0 0 ${W} ${floor + 4}`} className="w-full overflow-visible" aria-hidden>
          {base.high ? <motion.circle {...circle(rOf(base.high), 0)} fill="none" stroke="var(--color-data-300)" strokeWidth={1} strokeDasharray="3 3" /> : null}
          <motion.circle {...circle(rOf(base.value), 0.05)} fill="color-mix(in oklab, var(--color-data) 14%, var(--color-surface))" stroke="var(--color-data-400)" strokeWidth={1} />
          {ordered.map((ring, i) => {
            const r = rOf(ring.value);
            const inside = r >= 20;
            return (
              <g key={ring.id}>
                <motion.circle {...circle(r, 0.25 + i * 0.12)} fill="var(--color-surface)" stroke="var(--color-data)" strokeWidth={1.5} />
                <motion.text
                  {...pop(drawn, instant, 0.5 + i * 0.12)}
                  x={W / 2}
                  y={inside ? floor - 2 * r + 14 : floor - 2 * r - 5}
                  textAnchor="middle"
                  className="fill-data text-[11px] font-semibold tracking-[0.04em]"
                >
                  {ring.tier}
                </motion.text>
              </g>
            );
          })}
        </svg>
      </div>
      <dl className="mt-4 divide-y divide-line-2 border-t border-line-2">
        <div className="flex items-start justify-between gap-4 py-2.5">
          <dt className="min-w-0">
            <span className="flex items-center gap-2 text-[13px] text-ink">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full border border-data-400 bg-data-100" />
              {base.name}
            </span>
            <span className="mt-0.5 block pl-[18px] text-[11px] text-ink-3">{base.detail}</span>
          </dt>
          <dd className="tabular whitespace-nowrap text-[15px] font-medium text-ink">{base.display}</dd>
        </div>
        {ordered.map((ring) => {
          return (
            <div key={ring.id} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink">
                <span aria-hidden className="size-2.5 shrink-0 rounded-full border-[1.5px] border-data bg-surface" />
                {ring.name}
                <span className="tabular text-[11px] text-ink-3">{share(ring.value)} of the market</span>
              </dt>
              <dd className="flex shrink-0 items-center gap-2.5">
                {ring.verdict ? <Verdict verdict={ring.verdict} short /> : null}
                <span className="tabular whitespace-nowrap text-[15px] font-medium text-ink">{ring.display}</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

/** The customer groups we counted, one row each: how many, what each spends, the ₹ market. Never added together. */
function GroupsTable({ pools }: { pools: CustomerPoolDTO[] }) {
  const cell = (f: CustomerPoolDTO["count"], unit?: string) =>
    f.display ? (
      <span className="tabular text-ink">
        {f.floor ? "≥ " : f.estimatedFrom ? "~" : ""}
        {f.display}
        {unit ? <span className="text-ink-3"> {unit}</span> : null}
        {f.comparisonOnly ? <sup className="text-ink-3">*</sup> : null}
      </span>
    ) : (
      <span className="text-ink-3">Not available</span>
    );
  const head = "text-[11px] text-ink-3";
  const sources = [...new Set(pools.flatMap((p) => [p.count.source, p.spend.source, p.size.source]).filter(Boolean))];
  return (
    <section className={cn(PANEL, "px-4 pb-3 pt-4 sm:px-5")}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line-2 pb-3">
        <h4 className="text-[15px] font-medium text-ink">Customer groups we counted</h4>
        <span className="text-xs text-ink-3">Karnataka · never added together</span>
      </div>
      <div className={cn("hidden grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] gap-x-4 py-2 sm:grid", head)}>
        <span>Group</span>
        <span>Customers</span>
        <span>Spend each</span>
        <span className="text-right">Market a year</span>
      </div>
      <ul className="divide-y divide-dashed divide-line-2 text-[13px]">
        {pools.map((p) => (
          <li key={p.id} className="grid grid-cols-3 gap-x-4 gap-y-1.5 py-3 sm:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] sm:items-baseline">
            <span className="col-span-3 flex flex-wrap items-center gap-1.5 text-ink sm:col-span-1">
              {p.label}
              <Tag>{MODEL[p.model]}</Tag>
            </span>
            <span className="flex flex-col sm:block">
              <span className={cn(head, "sm:hidden")}>Customers</span>
              {cell(p.count)}
            </span>
            <span className="flex flex-col sm:block">
              <span className={cn(head, "sm:hidden")}>Spend each</span>
              {cell(p.spend, p.spend.unit)}
            </span>
            <span className="flex flex-col sm:block sm:text-right">
              <span className={cn(head, "sm:hidden")}>Market a year</span>
              <span className="font-medium">{cell(p.size)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1 border-t border-line-2 pt-2.5 text-[11px] leading-relaxed text-ink-3">
        ≥ lower bound, could be more · ~ our estimate · * spend per person of any age, for comparison only
        <br />
        Sources: {sources.join(", ")}
      </p>
    </section>
  );
}

export function MarketSizeChart({ analysis }: { analysis: ClaimAnalysisDTO }) {
  const lead = analysis.pools.find((p) => p.size.value !== undefined && !p.size.floor) ?? analysis.pools[0];
  const verdictOf = (claimId: string) => claimRows(analysis).flatMap((g) => g.rows).find((r) => r.claim.id === claimId)?.primary.verdict ?? null;
  const money: Ring[] = analysis.claims
    .filter((c) => c.inr !== undefined)
    .map((c) => ({ id: c.id, tier: TIER[c.tier] ?? "", name: `Your ${TIER[c.tier] ?? "claim"}`, value: c.inr!, display: c.figure ?? c.label, verdict: verdictOf(c.id) }));
  // Customers: the deck's figures checked against the lead group's own count (the SAM, and the students the SOM needs).
  const people: Ring[] = analysis.checks
    .filter((k) => k.poolId === lead.id && k.claim && k.market?.value === lead.count.value && (k.kind === "claim_check" || k.kind === "units_to_target"))
    .map((k) => {
      const claim = analysis.claims.find((c) => c.id === k.claimId)!;
      const tier = TIER[claim.tier] ?? "";
      return { id: k.id, tier, name: k.kind === "units_to_target" ? `Your ${tier} needs` : `Your ${tier}`, value: k.claim!.value, display: k.claim!.display, verdict: k.verdict };
    });
  const unit = lead.unitLabel.toLowerCase();
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        {lead.size.value !== undefined && lead.size.display ? (
          <Rings
            title="In ₹ a year"
            base={{ name: `Market for ${lead.label.toLowerCase()}`, value: lead.size.value, high: lead.size.high, display: lead.size.display, detail: [lead.size.range && `Range ${lead.size.range}`, lead.size.source].filter(Boolean).join(" · ") }}
            rings={money}
          />
        ) : null}
        {lead.count.value !== undefined && lead.count.display ? (
          <Rings
            title={`In ${unit}`}
            base={{ name: `All ${unit} counted`, value: lead.count.value, display: lead.count.display, detail: lead.count.source ?? "" }}
            rings={people}
          />
        ) : null}
      </div>
      <GroupsTable pools={analysis.pools} />
    </div>
  );
}

/* ---------- Customer match ---------- */

const MATCH: Record<CustomerBaseDTO["match"]["quality"], { tone: PillTone; label: string }> = {
  exact: { tone: "accent", label: "In our data" },
  partial: { tone: "accent", label: "Partly in our data" },
  none: { tone: "na", label: "Not in our data yet" },
};

export function CustomerMatchChart({ analysis }: { analysis: ClaimAnalysisDTO }) {
  return (
    <ul className={cn(PANEL, "divide-y divide-dashed divide-line-2 px-4 sm:px-5")}>
      {analysis.bases.map((b) => {
        const pools = analysis.pools.filter((p) => p.baseId === b.id);
        const m = MATCH[b.match.quality];
        return (
          <li key={b.id} className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:justify-between sm:gap-6">
            <div className="min-w-0">
              <q className="block text-[15px] font-medium leading-snug text-ink">{b.wording}</q>
              <p className="mt-1 text-xs text-ink-3">
                Page {b.page}
                {b.match.missing ? <> · Not in our data: <span className="text-ink-2">{b.match.missing}</span></> : null}
                {b.match.interpretation ? " · Our interpretation" : null}
              </p>
              {pools.length ? (
                <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Groups we counted">
                  {pools.map((p) => (
                    <li key={p.id} data-tag className="inline-flex items-center gap-1.5 rounded-full bg-ink/[0.04] px-2.5 py-1 text-xs text-ink-2">
                      {p.label}
                      <span className="tabular font-medium text-ink">
                        {p.count.estimatedFrom ? "~" : ""}
                        {p.count.display}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Pill tone={m.tone}>{m.label}</Pill>
          </li>
        );
      })}
    </ul>
  );
}
