import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarBlankIcon, CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { KPIS, kpiLabel, kpiPath, type Kpi } from "@/config/kpis";
import type { KpiDetailDTO } from "@/data/mock/kpi-api";
import { Card, Pill } from "../primitives";
import { SoonPill } from "../nav";
import { ChangeIndicator, HealthBadge } from "./change";
import { ErrorState, LoadingLabel, Skeleton, type DataState } from "../states";

/** Jump between live KPIs. Coming-soon KPIs are listed but can't be chosen. */
export function KpiSwitcher({ current }: { current: Kpi }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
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
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line-2 bg-white pl-4 pr-3 text-[13px] font-medium text-ink transition hover:border-ink/30"
      >
        Switch KPI
        <CaretDownIcon className={cn("size-4 text-ink-3 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open ? (
        <div id={listId} className="absolute left-0 top-[calc(100%+8px)] z-40 w-[288px] rounded-2xl border border-line bg-white p-1.5 shadow-float">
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
                      k.id === current.id ? "bg-data-50 font-medium text-data" : "text-ink hover:bg-sunk",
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
    </div>
  );
}

/** Placeholder until custom periods are supported: shows the period being viewed. */
export function DateRangeSelector({ period }: { period: KpiDetailDTO["period"] }) {
  return (
    <button
      type="button"
      disabled
      title="Custom date ranges are coming soon"
      className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-full border border-line bg-white pl-4 pr-2 text-[13px] text-ink-2"
    >
      <CalendarBlankIcon className="size-4 text-ink-3" aria-hidden />
      <span className="font-medium text-ink">{period.label}</span>
      {/* Nothing to compare with on a KPI's first run. */}
      {period.comparedTo ? <span className="text-ink-3">vs {period.comparedTo}</span> : null}
      <SoonPill />
    </button>
  );
}

function HeadStat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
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
  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      {/* Aurora wash + light beams behind the title — decorative only */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_0%,color-mix(in_oklab,var(--color-aura-violet)_75%,transparent),transparent_70%),radial-gradient(45%_80%_at_100%_0%,color-mix(in_oklab,var(--color-aura-rose)_60%,transparent),transparent_70%),radial-gradient(40%_70%_at_75%_100%,color-mix(in_oklab,var(--color-aura-peach)_45%,transparent),transparent_70%)]" />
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
        <div aria-busy className="relative mt-7 grid gap-6 rounded-2xl border border-white/90 bg-white/75 p-5 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="relative mt-7 rounded-2xl border border-neg/20 bg-white/80">
          <ErrorState compact title="Couldn’t load this KPI’s score" body="The scoring service didn’t respond. Your filings are safe." onRetry={onRetry} />
        </div>
      ) : !h ? (
        <div className="relative mt-7 rounded-2xl border border-dashed border-line-2 bg-white/70 p-5">
          <div>
            <p className="text-sm font-medium text-ink">Not scored yet</p>
            <p className="text-[13px] text-ink-3">Upload at least one year of MCA filings and we’ll score this KPI.</p>
          </div>
        </div>
      ) : (
        <dl className="relative mt-7 grid gap-6 rounded-2xl border border-white/90 bg-white/75 p-5 shadow-[inset_0_1px_0_#fff] backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          <HeadStat label="Score">
            <span className="inline-flex items-baseline gap-1">
              <span className="tabular text-[44px] leading-none tracking-[-0.04em] text-ink">{h.value.display}</span>
              <span className="text-sm text-ink-3">{h.value.unit}</span>
            </span>
            <span className="mt-1.5 block text-xs text-ink-3">
              Target {h.target.display} · {h.target.met ? "met" : `${h.target.value - (h.value.raw ?? 0)} points to go`}
            </span>
          </HeadStat>
          <div className="lg:pl-6">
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
          </div>
          <div className="lg:pl-6">
            <HeadStat label="Ahead of">
              <span className="tabular text-base font-medium text-ink">{Math.round(detail.peers.aheadOfShare * 100)}%</span>
              <span className="block text-xs text-ink-3">of {detail.peers.groupSize} similar companies</span>
            </HeadStat>
          </div>
          <div className="lg:pl-6">
            <HeadStat label="Status">
              <HealthBadge tone={h.health.tone} label={h.health.label} />
              <span className="mt-1.5 block text-xs text-ink-3">As of {detail.period.asOf}</span>
            </HeadStat>
          </div>
        </dl>
      )}
    </Card>
  );
}
