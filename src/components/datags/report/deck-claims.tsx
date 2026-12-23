/*
  "Your deck's claims": a button that rides along the top of the Market claims card, so a founder reading any chart
  in the section can check what their deck actually said. It opens a panel with every claim we read from the deck,
  grouped by page. Each claim shows its verdict and our one-line reading; its chevron opens the page itself, drawn
  small with the claim marked, and a link down to the full check. One claim is open at a time.

  Placement: the card's first child, a sticky row as tall as the button, so the button stays inside the card to the
  end (sticky stops on the row's margin box). The title after it takes the row's height back with -mt-9. At rest the
  button sits on the title's line; once the card scrolls under the page header (and, below xl, the "In this report"
  bar) it sticks there and lifts with a shadow. It leaves with the card. The panel grows out of the button (a clip
  from its top-right corner) and the pages follow one after another. Escape, a click outside or the button again
  closes it.
*/
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRightIcon, CaretDownIcon, QuotesIcon, XIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reportAnchors, type KpiReport } from "@/data/report";
import type { DeckClaimDTO } from "@/data/mock/kpi-api";
import type { DeckPage } from "@/data/mock/claims";
import { claimRows, outcomeFor, type ClaimRow } from "@/components/datags/kpi/chart-utils";
import { Chip, Emph, Verdict } from "@/components/datags/kpi/claim-charts";
import { Tag } from "@/components/datags/kpi/chart-panels";
import { revealFold } from "@/lib/report-folds";
import { useV2 } from "@/lib/v2";
import { EASE } from "./financial-gap/motion";

/** Who-buys and where claims set what we compare against; they're never scored. */
const CONTEXT: Partial<Record<DeckClaimDTO["type"], string>> = {
  target_customer_text: "Sets which customers we compare against",
  geography: "Sets where we look",
};

interface Item {
  claim: DeckClaimDTO;
  row?: ClaimRow;
  href: string;
  cta: string;
}

/**
 * The claim's quote where it sits on the page: a pale violet fill with a violet underline that sweeps in from the
 * left when the page opens. The printed figure inside it is violet, so the number reads first.
 */
function Marked({ quote, figure, reduce }: { quote: string; figure?: string; reduce: boolean }) {
  const at = figure ? quote.indexOf(figure) : -1;
  return (
    <motion.mark
      initial={reduce ? false : { backgroundSize: "0% 100%" }}
      animate={{ backgroundSize: "100% 100%" }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.18 }}
      className="rounded-[3px] bg-[linear-gradient(var(--color-data-100),var(--color-data-100))] bg-no-repeat px-0.5 text-ink shadow-[inset_0_-2px_0_var(--color-data)] [-webkit-box-decoration-break:clone] [box-decoration-break:clone]"
    >
      {at < 0 || !figure ? (
        quote
      ) : (
        <>
          {quote.slice(0, at)}
          <span className="tabular font-medium text-data">{figure}</span>
          {quote.slice(at + figure.length)}
        </>
      )}
    </motion.mark>
  );
}

/** A line of the page with this claim's quote marked in it; lines without it stay quiet. */
function PageLine({ text, claim, reduce, className }: { text: string; claim: DeckClaimDTO; reduce: boolean; className?: string }) {
  const at = text.indexOf(claim.quote);
  return (
    <p className={cn("text-[12px] leading-[1.6]", at < 0 ? "text-ink-3" : "text-ink-2", className)}>
      {at < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <Marked quote={claim.quote} figure={claim.figure} reduce={reduce} />
          {text.slice(at + claim.quote.length)}
        </>
      )}
    </p>
  );
}

/**
 * The deck's page, drawn small as a slide (16:10): deck name and page number, the page title, its text, a chart if
 * it has one. The claim is marked where it sits.
 */
function PagePreview({ page, claim, deck, reduce }: { page?: DeckPage; claim: DeckClaimDTO; deck: { name: string; pages: number }; reduce: boolean }) {
  if (!page) {
    return (
      <div className="rounded-[12px] bg-surface px-4 py-3 ring-1 ring-line">
        <PageLine text={claim.quote} claim={claim} reduce={reduce} />
      </div>
    );
  }
  const max = page.chart ? Math.max(...page.chart.values) : 1;
  return (
    <figure
      aria-label={`Page ${claim.page} of your deck, with this claim marked`}
      className="flex aspect-[16/10] flex-col overflow-hidden rounded-[12px] bg-surface px-4 pb-3 pt-3.5 ring-1 ring-line shadow-[0_1px_2px_rgb(18_17_24/0.05),0_10px_24px_-14px_rgb(18_17_24/0.18)] sm:px-5"
    >
      <div className="flex items-center justify-between gap-3 text-[11px] leading-none text-ink-3">
        <span className="truncate">{deck.name}</span>
        <span className="tabular shrink-0">
          {claim.page} / {deck.pages}
        </span>
      </div>
      <p className="mt-3 text-[15px] font-semibold leading-tight text-ink">{page.title}</p>
      {page.lines.length ? (
        <div className="mt-2 flex flex-col gap-1">
          {page.lines.map((l) => (
            <PageLine key={l} text={l} claim={claim} reduce={reduce} />
          ))}
        </div>
      ) : null}
      {page.chart ? (
        <div className="mt-1.5 flex min-h-0 flex-1 flex-col">
          <PageLine text={page.chart.caption} claim={claim} reduce={reduce} />
          <div aria-hidden className="mt-2 flex min-h-0 flex-1 items-end gap-3 border-b border-line-2 px-1">
            {page.chart.values.map((v, i) => {
              const last = i === page.chart!.values.length - 1;
              const marked = last && page.chart!.caption.includes(claim.quote);
              return (
                <span
                  key={page.chart!.labels[i]}
                  className={cn("flex-1 rounded-t-[3px]", marked ? "bg-data" : "bg-ink/10")}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              );
            })}
          </div>
          <div aria-hidden className="mt-1 flex gap-3 px-1 text-[9px] text-ink-3">
            {page.chart.labels.map((l) => (
              <span key={l} className="flex-1 text-center">
                {l}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      {page.footnote ? <p className="mt-auto pt-2 text-[9.5px] text-ink-3">{page.footnote}</p> : null}
    </figure>
  );
}

/** One claim: label, verdict and our reading; its chevron opens the page with the claim marked. */
function ClaimEntry({
  item,
  open,
  onToggle,
  page,
  deck,
  onJump,
  reduce,
  bodyId,
}: {
  item: Item;
  open: boolean;
  onToggle: () => void;
  page?: DeckPage;
  deck: { name: string; pages: number };
  onJump: (href: string) => (e: React.MouseEvent) => void;
  reduce: boolean;
  bodyId: string;
}) {
  const { claim, row, href, cta } = item;
  const tier = claim.tier !== "unlabelled" ? claim.tier.toUpperCase() : null;
  const gap = row ? outcomeFor(row.primary.verdict) === "gap" : false;
  const chip = !row ? <Chip tone="na">Not scored</Chip> : gap ? <Chip tone="na">Couldn't check</Chip> : <Verdict verdict={row.primary.verdict} short />;
  const reading = !row ? (CONTEXT[claim.type] ?? "Not checked") : gap ? row.primary.reason : <Emph text={row.primary.text} />;
  const fromChart = claim.quoteCheck === "image_only";
  return (
    <li className={cn("rounded-[14px] transition-colors duration-200", open && "bg-ink/[0.03]")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
        className={cn(
          "group flex w-full items-start gap-3 rounded-[14px] px-3 py-3 text-left transition-colors",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action/40",
          !open && "hover:bg-ink/[0.03]",
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex min-w-0 items-center gap-2">
            {tier ? <Tag>{tier}</Tag> : null}
            <span className="text-[14px] font-medium leading-5 text-ink">{claim.label}</span>
          </span>
          <span className="text-[13px] leading-[1.55] text-ink-2">{reading}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {chip}
          <span
            aria-hidden
            className={cn(
              "grid size-7 place-items-center rounded-full text-ink-3 transition-[background-color,color,rotate] duration-200 group-hover:bg-ink/[0.05] group-hover:text-ink",
              open && "rotate-180 bg-ink/[0.05] text-ink",
            )}
          >
            <CaretDownIcon weight="bold" className="size-3.5" />
          </span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={bodyId}
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0.12 : 0.32, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">
              <motion.div
                initial={reduce ? false : { y: 8, scale: 0.98 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ duration: 0.36, ease: EASE, delay: 0.04 }}
              >
                <PagePreview page={page} claim={claim} deck={deck} reduce={reduce} />
              </motion.div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                <span className={cn("text-xs", fromChart ? "text-warn" : "text-ink-3")}>
                  {fromChart ? `Read from a chart on page ${claim.page}, so check the figure` : `Word for word from page ${claim.page}`}
                </span>
                <a
                  href={href}
                  onClick={onJump(href)}
                  className="group/cta inline-flex items-center gap-1 rounded-full text-xs font-medium text-data focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action/40"
                >
                  {cta}
                  <ArrowRightIcon aria-hidden weight="bold" className="size-3 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export function DeckClaims({ report }: { report: KpiReport }) {
  const reduce = Boolean(useReducedMotion());
  const v2 = useV2();
  const [open, setOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const titleId = useId();

  // Stuck once the row sits at its sticky top while the card's own top has scrolled past it.
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(el).top) || 0;
      const card = el.parentElement?.getBoundingClientRect().top ?? Infinity;
      setStuck(el.getBoundingClientRect().top <= top + 1 && card < top);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Open: focus the panel so it's announced. Escape or a press outside closes it.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const claims = report.marketClaims;
  if (!claims) return null;
  const { analysis, deckPages } = claims;
  const { kpiId } = report;
  const deck = { name: analysis.deck.name, pages: analysis.deck.pages };
  const rows = new Map(claimRows(analysis).flatMap((g) => g.rows.map((r) => [r.claim.id, r] as const)));
  const items: Item[] = [...analysis.claims]
    .sort((a, b) => a.page - b.page)
    .map((claim) => {
      const row = rows.get(claim.id);
      if (row) return { claim, row, href: `#claim-${claim.id}`, cta: "See the full check" };
      if (CONTEXT[claim.type]) return { claim, href: `#${reportAnchors.claimsBlock(kpiId, "customers")}`, cta: "See who your deck sells to" };
      return { claim, href: `#${reportAnchors.claimsBlock(kpiId, "detail")}`, cta: "See the claims" };
    });
  const pages = [...new Set(items.map((i) => i.claim.page))].map((page) => ({ page, items: items.filter((i) => i.claim.page === page) }));

  const jump = (href: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    revealFold(el);
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // A brief violet wash shows which claim the link led to, as the overview's rows do.
    if (!reduce) el.animate([{ backgroundColor: "var(--color-data-50)" }, { backgroundColor: "transparent" }], { duration: 1600, delay: 450, easing: "ease-out" });
    buttonRef.current?.focus({ preventScroll: true });
  };

  // Opening a claim keeps its page in view inside the panel's list, once it has finished opening.
  const toggle = (id: string) => () => {
    const next = openId === id ? null : id;
    setOpenId(next);
    if (!next) return;
    window.setTimeout(() => {
      const list = listRef.current;
      const li = document.getElementById(`${panelId}-${id}`)?.closest("li");
      if (!list || !li) return;
      // 36px leaves room for the sticky page header above the claim.
      const top = li.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 36;
      const bottom = top + li.offsetHeight + 36 + 8;
      let target: number | null = null;
      if (top < list.scrollTop || bottom - top > list.clientHeight) target = top;
      else if (bottom > list.scrollTop + list.clientHeight) target = bottom - list.clientHeight;
      if (target !== null) list.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
    }, reduce ? 0 : 340);
  };

  // The panel grows from the button's corner; the final clip runs past the edges so the shadow isn't cut off.
  const shut = "inset(0% 0% 100% 100% round 20px)";
  const shown = "inset(-25% -25% -25% -25% round 20px)";

  return (
    // v2 (4.13): stays on the title's line instead of riding along over the charts.
    <div ref={stickyRef} data-print-hide className={cn("pointer-events-none z-10 flex h-9 items-start justify-end", v2 ? "relative" : "sticky top-[138px] xl:top-[88px]")}>
      <div ref={wrapRef} className="pointer-events-auto relative -mt-[3px] sm:mt-0">
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="dialog"
          aria-label={`Your deck's claims (${items.length})`}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full pl-3 pr-1.5 text-[13px] font-medium ring-1",
            "transition-[translate,scale,box-shadow,background-color,color] duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97]",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action/50",
            open ? "btn-ink-selected ring-transparent" : "bg-surface text-ink ring-line hover:ring-ink/20",
            open || stuck
              ? "shadow-[0_12px_28px_-10px_rgb(18_17_24/0.23),0_2px_6px_rgb(18_17_24/0.06)]"
              : "shadow-[0_1px_2px_rgb(18_17_24/0.04)] hover:shadow-[0_8px_20px_-10px_rgb(18_17_24/0.18)]",
          )}
        >
          <span aria-hidden className="relative grid size-4 place-items-center">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={open ? "close" : "open"}
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="grid place-items-center"
              >
                {open ? <XIcon weight="bold" className="size-4" /> : <QuotesIcon weight="fill" className="size-4 text-data" />}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="sm:hidden">Claims</span>
          <span className="max-sm:hidden">Your deck's claims</span>
          <span
            className={cn(
              "tabular grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs transition-colors duration-200",
              open ? "bg-on-ink text-ink" : "bg-data text-on-data",
            )}
          >
            {items.length}
          </span>
        </button>

        <AnimatePresence>
          {open ? (
            <motion.div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-labelledby={titleId}
              tabIndex={-1}
              initial={reduce ? { opacity: 0 } : { clipPath: shut, opacity: 0.4 }}
              animate={reduce ? { opacity: 1 } : { clipPath: shown, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { clipPath: shut, opacity: 0, transition: { duration: 0.24, ease: EASE } }}
              transition={{ duration: reduce ? 0.15 : 0.5, ease: EASE }}
              className={cn(
                "absolute right-0 top-[calc(100%+10px)] flex flex-col rounded-[20px] bg-raise outline-none ring-1 ring-line",
                "shadow-[0_16px_40px_-20px_rgb(18_17_24/0.24),0_4px_12px_-4px_rgb(18_17_24/0.08)]",
                "max-h-[min(640px,calc(100dvh-212px))] w-[440px] xl:max-h-[min(640px,calc(100dvh-160px))]",
                // Phone: nearly the full screen width, the card's padding (24px) and the page's (16px) apart.
                "max-sm:-right-[25px] max-sm:w-[calc(100vw-32px)]",
              )}
            >
              <div className="border-b border-line-2 px-5 pb-4 pt-5">
                <h3 id={titleId} className="text-[17px] font-medium leading-snug text-ink">
                  What your deck claims
                </h3>
                <p className="mt-1 text-sm leading-[1.6] text-ink-2">
                  {items.length} claims from your {deck.pages}-page deck, uploaded {analysis.deck.uploaded}. Open one to see it on its page.
                </p>
              </div>
              <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2 [scrollbar-width:thin]">
                {pages.map(({ page, items: onPage }, i) => (
                  <motion.section
                    key={page}
                    aria-labelledby={`${panelId}-page-${page}`}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.14 + i * 0.05 }}
                  >
                    {/* Page headers stay at the top of the list while their claims scroll under them. */}
                    <h4
                      id={`${panelId}-page-${page}`}
                      className="sticky top-0 z-[1] flex items-center gap-3 bg-raise px-5 pb-1.5 pt-3.5 text-xs font-medium text-ink-3"
                    >
                      <span className="tabular shrink-0">Page {page}</span>
                      <span aria-hidden className="h-px flex-1 bg-line" />
                    </h4>
                    <ul className="flex flex-col gap-0.5 px-2">
                      {onPage.map((item) => (
                        <ClaimEntry
                          key={item.claim.id}
                          item={item}
                          open={openId === item.claim.id}
                          onToggle={toggle(item.claim.id)}
                          page={deckPages[item.claim.page]}
                          deck={deck}
                          onJump={jump}
                          reduce={reduce}
                          bodyId={`${panelId}-${item.claim.id}`}
                        />
                      ))}
                    </ul>
                  </motion.section>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
