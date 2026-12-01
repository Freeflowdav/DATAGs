import { useEffect } from "react";
import { company } from "@/data/overview";
import { getKpiList } from "@/data/mock/kpi-api";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { AskDatags } from "@/components/datags/ask-datags";
import GradientASCII from "@/components/GradientASCII";

/** Overview — /overview. Greeting, a three-card summary, and a chat box pinned to the bottom of the screen. */
export default function OverviewPage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Overview · Datags";
  }, []);
  const { data } = getKpiList();
  const live = data.filter((k) => k.status === "live");
  const soon = data.filter((k) => k.status !== "live");
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[1400px] flex-col gap-6 px-4 pt-4 sm:px-6 sm:pt-6 lg:min-h-[calc(100dvh-96px)] lg:px-10">
      <Reveal i={0}>
        {/* Greeting hero: orb + headline over light beams */}
        <header className="relative isolate -mx-4 overflow-hidden px-4 pb-2 pt-2 text-center sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          {/* React Bits GradientASCII, light mode in DATAGS colours. The band scales with the screen
              height (clamped), the orb sits in its centre, and the greeting starts below it on a
              plain background, so the field never runs under the text. */}
          <div className="relative -mx-4 grid h-[clamp(240px,38vh,420px)] place-items-center sm:-mx-6 lg:-mx-10">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000_45%,transparent_100%)]"
          >
            <GradientASCII
              colors={["#5546e0", "#ffffff", "#cbc3ff", "#ffc8e4"]}
              shape="horizon"
              characters=" .:-=+x*#"
              cellSize={16}
              density={0.75}
              glyphOpacity={0.7}
              glow={0.1}
              flicker={0.15}
              softness={0.6}
              flow={0.4}
              speed={0.6}
              gradientOpacity={0.7}
              grain={0.04}
              mouseInteraction
              scrambleRadius={0.1}
              clickEffect="wave"
              intro
              lightMode
            />
          </div>
          <div aria-hidden className="orb size-20 sm:size-24" />
          </div>
          <p className="mt-2 text-lg text-ink-2 sm:text-xl">Hey {company.user}</p>
          <h1 className="mx-auto mt-1 max-w-[18ch] text-[34px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[52px]">
            Here’s how your company is doing <span className="text-ink-3">today.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-[52ch] text-[15px] text-ink-2">
            {live.length} live {live.length === 1 ? "KPI" : "KPIs"}
            {soon.length ? `, ${soon.length} more on the way` : ""}. Ask anything below.
          </p>
        </header>
      </Reveal>
      <AskDatags />
    </main>
  );
}
