import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { company } from "@/data/overview";
import { getKpiList, type KpiListItemDTO } from "@/data/mock/kpi-api";
import { kpiPath } from "@/config/kpis";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card, Pill } from "@/components/datags/primitives";
import { FilingAlert, Reveal } from "@/components/datags/overview-sections";
import { ChangeIndicator, HealthBadge } from "@/components/datags/kpi/change";
import { SoonPill } from "@/components/datags/nav";
import { AskDatags } from "@/components/datags/ask-datags";

function LiveKpiCard({ kpi }: { kpi: KpiListItemDTO }) {
  const h = kpi.headline!;
  return (
    <Card className="group relative flex h-full flex-col gap-5 p-6 transition-shadow hover:shadow-float">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Pill tone="accent">KPI {kpi.code}</Pill>
          <h2 className="mt-3 text-[19px] font-medium tracking-[-0.02em] text-ink">
            {/* The whole card is clickable via this link's stretched hit area */}
            <Link to={kpiPath(kpi)} className="outline-offset-4 after:absolute after:inset-0 after:rounded-[24px]">
              {kpi.name}
            </Link>
          </h2>
          <p className="mt-1 text-[13px] text-ink-2">{kpi.description}</p>
        </div>
        <ArrowUpRight className="size-5 shrink-0 text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </div>
      <dl className="mt-auto grid grid-cols-3 gap-4 border-t border-line pt-5">
        <div>
          <dt className="text-xs text-ink-3">Score</dt>
          <dd className="mt-1 flex items-baseline gap-1">
            <span className="tabular text-[32px] leading-none tracking-[-0.04em] text-ink">{h.value.display}</span>
            <span className="text-xs text-ink-3">{h.value.unit}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-3">Change</dt>
          <dd className="mt-1.5"><ChangeIndicator change={h.change} /></dd>
        </div>
        <div>
          <dt className="text-xs text-ink-3">Status</dt>
          <dd className="mt-1.5"><HealthBadge tone={h.health.tone} label={h.health.label} /></dd>
          <dd className="mt-1 text-[11px] text-ink-3">Target {h.target.display}</dd>
        </div>
      </dl>
    </Card>
  );
}

function SoonKpiCard({ kpi }: { kpi: KpiListItemDTO }) {
  return (
    <Card aria-disabled="true" className="flex h-full flex-col gap-2 border-dashed bg-surface/60 p-6 shadow-none">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-ink-3">KPI {kpi.code}</span>
        <SoonPill />
      </div>
      <h2 className="text-[17px] font-medium tracking-[-0.015em] text-ink-2">{kpi.name}</h2>
      <p className="text-[13px] text-ink-3">{kpi.description}</p>
    </Card>
  );
}

/** Overview — /overview. A summary of every KPI; live ones link to their page. */
export default function OverviewPage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Overview · Datags";
  }, []);
  const { data } = getKpiList();
  const live = data.filter((k) => k.status === "live");
  const soon = data.filter((k) => k.status !== "live");
  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 pb-24 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
      <Reveal i={0}>
        {/* Greeting hero: orb + headline over light beams */}
        <header className="relative isolate -mx-4 overflow-hidden px-4 pb-2 pt-8 text-center sm:-mx-6 sm:px-6 sm:pt-12 lg:-mx-10 lg:px-10">
          <div aria-hidden className="beams pointer-events-none absolute inset-0 -z-10 opacity-80" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(40%_60%_at_50%_30%,color-mix(in_oklab,var(--color-aura-violet)_45%,transparent),transparent_75%)]" />
          <div aria-hidden className="orb mx-auto size-20 sm:size-24" />
          <p className="mt-6 text-lg text-ink-2 sm:text-xl">Hey {company.user}</p>
          <h1 className="mx-auto mt-1 max-w-[18ch] text-[34px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[52px]">
            Here’s how your company is doing <span className="text-ink-3">today.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-[52ch] text-[15px] text-ink-2">
            {live.length} live {live.length === 1 ? "KPI" : "KPIs"}
            {soon.length ? `, ${soon.length} more on the way` : ""}. Open a KPI to see every metric behind its score.
          </p>
        </header>
      </Reveal>
      <Reveal i={1}><AskDatags /></Reveal>
      <Reveal i={2}><FilingAlert /></Reveal>
      <Reveal i={3}>
        <section aria-labelledby="live-title" className="pt-4">
          <h2 id="live-title" className="mb-3 text-[13px] font-medium text-ink-3">Live · {live.length}</h2>
          <div className={cn("grid gap-4 sm:gap-5", live.length > 1 ? "md:grid-cols-2" : "lg:grid-cols-[minmax(0,640px)]")}>
            {live.map((k) => <LiveKpiCard key={k.id} kpi={k} />)}
          </div>
        </section>
      </Reveal>
      <Reveal i={4}>
        <section aria-labelledby="soon-title">
          <h2 id="soon-title" className="mb-3 text-[13px] font-medium text-ink-3">Coming soon · {soon.length}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {soon.map((k) => (
              <li key={k.id}><SoonKpiCard kpi={k} /></li>
            ))}
          </ul>
        </section>
      </Reveal>
    </main>
  );
}
