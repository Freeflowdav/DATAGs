import { useEffect, type ReactNode } from "react";
import { kpiLabel, type Kpi } from "@/config/kpis";
import { Card, Pill } from "./primitives";

/** Page heading used by every top-level page (History, Report, Documents, Company). */
export function PageTitle({
  title,
  sub,
  eyebrow,
  docTitle,
}: {
  title: string;
  sub?: string;
  eyebrow?: ReactNode;
  /** Browser tab title, when it should say more than the heading (e.g. include "KPI RFH"). */
  docTitle?: string;
}) {
  useEffect(() => {
    document.title = `${docTitle ?? title} · Datags`;
  }, [title, docTitle]);
  return (
    <header className="pb-2 sm:pb-4">
      {eyebrow ? <div className="mb-3">{eyebrow}</div> : null}
      <h1 className="text-[36px] font-medium leading-[1.05] tracking-[-0.035em] text-ink sm:text-[52px]">{title}</h1>
      {sub ? <p className="mt-3 max-w-[62ch] text-[15px] text-ink-2">{sub}</p> : null}
    </header>
  );
}

/**
 * One section per KPI. Disabled KPIs render a quiet "coming soon" placeholder so the
 * page shape stays the same when they go live.
 */
export function KpiSection({ kpi, children }: { kpi: Kpi; children?: ReactNode }) {
  const headingId = `${kpi.id}-section-title`;
  return (
    <section id={`${kpi.id}-section`} aria-labelledby={headingId} className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Pill tone={kpi.enabled ? "accent" : "na"}>{kpiLabel(kpi)}</Pill>
        <h2 id={headingId} className="text-[22px] font-medium tracking-[-0.02em] text-ink">
          {kpi.name}
        </h2>
      </div>
      {kpi.enabled ? (
        <div className="flex flex-col gap-4 sm:gap-5">{children}</div>
      ) : (
        <Card className="flex flex-col gap-1 border-dashed p-6 text-ink-3 shadow-none">
          <p className="text-sm font-medium text-ink-2">Coming soon</p>
          <p className="text-[13px]">This KPI isn’t available yet. Its content will appear here when it launches.</p>
        </Card>
      )}
    </section>
  );
}

/** One line for every KPI that isn't live yet, instead of an empty section each. */
export function ComingSoonKpis({ kpis, what }: { kpis: Kpi[]; what: string }) {
  if (kpis.length === 0) return null;
  return (
    <Card className="flex flex-col gap-3 border-dashed p-5 shadow-none sm:flex-row sm:items-center sm:gap-5">
      <p className="shrink-0 text-sm font-medium text-ink-2">Coming soon</p>
      <p className="text-[13px] text-ink-3">
        {what} for {kpis.map((k) => k.name).join(", ")} will appear here when each KPI launches.
      </p>
    </Card>
  );
}
