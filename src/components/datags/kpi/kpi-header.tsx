import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useV2 } from "@/lib/v2";
import { Link } from "react-router-dom";
import { CalendarBlankIcon, CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { ENABLED_KPIS, KPIS, kpiLabel, kpiPath, type Kpi } from "@/config/kpis";
import type { KpiDetailDTO } from "@/data/mock/kpi-api";
import { Card, Pill } from "../primitives";
import { MoreComing, SoonPill } from "../nav";
import { ChangeIndicator, HealthBadge } from "./change";
import { ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";

/** Jump between live KPIs. Coming-soon KPIs are listed but can't be chosen. */
export function KpiSwitcher({ current }: { current: Kpi }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const v2 = useV2();
  const menu = useRef<HTMLDivElement>(null);
  // v2: the menu renders in a layer above the header card (which clips its overflow), placed under the button.
  const [pos, setPos] = useState<{ top: number; left: number; maxHeight: number } | null>(null);

  useLayoutEffect(() => {
    if (!open || !v2) return;
    const place = () => {
      const r = button.current?.getBoundingClientRect();
      if (!r) return;
      const width = 288;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
      const top = r.bottom + 8;
      setPos({ top, left, maxHeight: Math.max(160, window.innerHeight - top - 16) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, v2]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!wrap.current?.contains(t) && !menu.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={listId}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line-2 bg-surface pl-4 pr-3 text-[13px] font-medium text-ink transition hover:border-ink/30"
      >
        Switch KPI
        <CaretDownIcon className={cn("size-4 text-ink-3 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && !v2 ? (
        <div id={listId} className="absolute left-0 top-[calc(100%+8px)] z-40 w-[288px] rounded-2xl border border-line bg-raise p-1.5 shadow-float">
          <p className="px-3 pb-1 pt-2 text-xs text-ink-3">KPIs</p>
          <ul className="flex flex-col gap-0.5">
            {KPIS.filter((k) => !k.sample).map((k) =>
              k.enabled ? (
                <li key={k.id}>
                  <Link
                    to={kpiPath(k)}
                    onClick={() => setOpen(false)}
                    aria-current={k.id === current.id ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm",
                      k.id === current.id ? "bg-action-50 font-medium text-action" : "text-ink hover:bg-sunk",
                    )}
                  >
                    <span className="flex-1">{k.name}</span>
                    {k.id === current.id ? <CheckIcon className="size-4" aria-hidden /> : null}
                  </Link>
                </li>
              ) : (
                <li key={k.id}>
                  <span aria-disabled="true" className="flex min-h-10 cursor-not-allowed items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-3">
                    <span className="flex-1">{k.name}</span>
                    <SoonPill />
                  </span>
                </li>
              ),
            )}
          </ul>
        </div>
      ) : null}
      {open && v2 && pos
        ? createPortal(
            <div
              ref={menu}
              id={listId}
              style={{ top: pos.top, left: pos.left, maxHeight: pos.maxHeight }}
              className="fixed z-[60] w-[288px] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-raise p-1.5 shadow-float"
            >
              <SwitcherList current={current} onPick={() => setOpen(false)} />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/** The KPI list inside the switcher menu (v2 layer): the live KPIs, then one line for the rest (4.2). */
function SwitcherList({ current, onPick }: { current: Kpi; onPick: () => void }) {
  return (
    <>
      <p className="px-3 pb-1 pt-2 text-xs text-ink-3">KPIs</p>
      <ul className="flex flex-col gap-0.5">
        {ENABLED_KPIS.map((k) => (
          <li key={k.id}>
            <Link
              to={kpiPath(k)}
              onClick={onPick}
              aria-current={k.id === current.id ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm",
                k.id === current.id ? "bg-action-50 font-medium text-action" : "text-ink hover:bg-sunk",
              )}
            >
              <span className="flex-1">{k.name}</span>
              {k.id === current.id ? <CheckIcon className="size-4" aria-hidden /> : null}
            </Link>
          </li>
        ))}
      </ul>
      <MoreComing className="mt-1 border-t border-line px-3 pb-1.5 pt-2.5" />
    </>
  );
}

/** Placeholder until custom periods are supported: shows the period being viewed. */
export function DateRangeSelector({ period }: { period: KpiDetailDTO["period"] }) {
  // v2 (4.3): plain text until custom periods work, so it doesn't look like a control.
  if (useV2()) {
    return (
      <p className="px-1 text-[13px] text-ink-2">
        <span className="sr-only">Period: </span>
        <span className="font-medium text-ink">{period.label}</span>
        {period.comparedTo ? ` compared with ${period.comparedTo}` : null}
      </p>
    );
  }
  return (
    <button
      type="button"
      disabled
      title="Custom date ranges are coming soon"
      className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-full border border-line bg-surface pl-4 pr-2 text-[13px] text-ink-2"
    >
      <CalendarBlankIcon className="size-4 text-ink-3" aria-hidden />
      <span className="font-medium text-ink">{period.label}</span>
      {/* Nothing to compare with on a KPI's first run. */}
      {period.comparedTo ? <span className="text-ink-3">vs {period.comparedTo}</span> : null}
      <SoonPill />
    </button>
  );
}

function HeadStat({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="mt-1.5">{children}</dd>
    </div>
  );
}

export function KpiHeader({
  kpi,
  detail,
  state = "ready",
  onRetry,
}: {
  kpi: Kpi;
  detail: KpiDetailDTO;
  /** Stats row only: loading skeleton, not-scored empty row, or error with Retry. Title and switcher stay usable. */
  state?: DataState;
  onRetry?: () => void;
}) {
  const h = state === "empty" ? null : detail.headline;
  const v2 = useV2();
  // v2: a <dl> may hold a <div> around each dt/dd pair, but not a div inside a div, so the column padding moves
  // onto the pair's own div.
  const Col = ({ children }: { children: React.ReactElement<{ className?: string }> }) =>
    v2 ? cloneElement(children, { className: "lg:pl-6" }) : <div className="lg:pl-6">{children}</div>;
  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      {/* Aurora wash + light beams behind the title — decorative only. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_0%,color-mix(in_oklab,var(--color-aura-violet)_75%,transparent),transparent_70%)]" />
        <div className="beams absolute inset-x-0 top-0 h-[70%] opacity-70" />
      </div>
      <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <Pill tone="accent">{kpiLabel(kpi)}</Pill>
          <h1 className="mt-3 text-[32px] font-medium leading-[1.05] tracking-[-0.035em] text-ink sm:text-[44px]">{kpi.name}</h1>
          <p className="mt-2 max-w-[60ch] text-[15px] text-ink-2">{detail.description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <KpiSwitcher current={kpi} />
          <DateRangeSelector period={detail.period} />
        </div>
      </div>

      {state === "loading" ? (
        <div aria-busy className="relative mt-7 grid gap-6 rounded-2xl border border-raise/90 bg-raise/75 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <LoadingLabel>Loading {kpi.name} score</LoadingLabel>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-14" />
              <Skeleton className={i === 0 ? "h-10 w-20" : "h-5 w-24"} />
              <Skeleton className="h-2.5 w-28" />
            </div>
          ))}
        </div>
      ) : state === "error" ? (
        <div className="relative mt-7 rounded-2xl border border-neg/20 bg-raise/80">
          <ErrorState compact title="Couldn’t load this KPI’s score" body="The scoring service didn’t respond. Your filings are safe." onRetry={onRetry} />
        </div>
      ) : !h ? (
        <div className="relative mt-7 rounded-2xl border border-dashed border-line-2 bg-raise/70 p-5">
          <div>
            <p className="text-sm font-medium text-ink">Not scored yet</p>
            <p className="text-[13px] text-ink-3">Upload at least one year of MCA filings and we’ll score this KPI.</p>
          </div>
        </div>
      ) : (
        <dl className="relative mt-7 grid gap-6 rounded-2xl border border-raise/90 bg-raise/75 p-5 shadow-[inset_0_1px_0_var(--color-raise)] backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          <HeadStat label="Score">
            <span className="inline-flex items-baseline gap-1">
              <span className="tabular text-[44px] leading-none tracking-[-0.03em] text-ink">{h.value.display}</span>
              <span className="text-sm text-ink-3">{h.value.unit}</span>
            </span>
            <span className="mt-1.5 block text-xs text-ink-3">
              Target {h.target.display} · {h.target.met ? "met" : `${h.target.value - (h.value.raw ?? 0)} points to go`}
            </span>
          </HeadStat>
          <Col>
            <HeadStat label="Change">
              {h.change ? (
                <ChangeIndicator change={h.change} size="lg" />
              ) : (
                <>
                  <span className="text-base font-medium text-ink-3">First run</span>
                  <span className="block text-xs text-ink-3">Nothing earlier to compare with</span>
                </>
              )}
            </HeadStat>
          </Col>
          <Col>
            <HeadStat label="Ahead of">
              <span className="tabular text-base font-medium text-ink">{Math.round(detail.peers.aheadOfShare * 100)}%</span>
              <span className="block text-xs text-ink-3">of {detail.peers.groupSize} similar companies</span>
            </HeadStat>
          </Col>
          <Col>
            <HeadStat label="Status">
              <HealthBadge tone={h.health.tone} label={h.health.label} />
              <span className="mt-1.5 block text-xs text-ink-3">As of {detail.period.asOf}</span>
            </HeadStat>
          </Col>
        </dl>
      )}
    </Card>
  );
}
