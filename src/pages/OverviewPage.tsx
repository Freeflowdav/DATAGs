import { useEffect } from "react";
import { company } from "@/data/overview";
import { getKpiList } from "@/data/mock/kpi-api";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { AskDatags } from "@/components/datags/ask-datags";

/** Overview — /overview. Greeting and a three-card summary with a chat box. */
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
            {soon.length ? `, ${soon.length} more on the way` : ""}. Ask anything below.
          </p>
        </header>
      </Reveal>
      <Reveal i={1}><AskDatags /></Reveal>
    </main>
  );
}
