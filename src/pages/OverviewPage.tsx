import { useEffect } from "react";
import { company } from "@/data/overview";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { AskDatags } from "@/components/datags/ask-datags";
import GradientASCII from "@/components/GradientASCII";

/** Overview — /overview. Fits one screen, no page scroll: greeting hero (its ASCII band shrinks to
    fit the window height), a three-card summary, suggestions and the chat box at the bottom. */
export default function OverviewPage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Overview · Datags";
  }, []);
  return (
    <main className="mx-auto flex h-[calc(100dvh-72px)] w-full max-w-[1400px] flex-col overflow-hidden px-4 pt-2 sm:px-6 lg:h-[calc(100dvh-98px)] lg:px-10">
      <AskDatags
        hero={
      <Reveal i={0} className="flex min-h-0 flex-1 flex-col">
        {/* Greeting hero: orb + headline over light beams */}
        <header className="relative isolate -mx-4 flex min-h-0 flex-1 flex-col overflow-hidden px-4 pb-4 text-center sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          {/* React Bits GradientASCII, light mode in DATAGS colours. The band takes whatever height is
              left on screen. The orb and its field sit below the band's centre (a quarter of the band
              height, via container units), so the greeting stays close to the orb on tall screens. */}
          <div className="relative -mx-4 min-h-[64px] flex-1 [container-type:size] sm:-mx-6 lg:-mx-10">
          <div className="absolute inset-0 grid translate-y-[max(0px,calc(25cqh-16px))] place-items-center">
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
          <div aria-hidden className="orb size-12 [@media(min-height:800px)]:size-20 [@media(min-height:900px)]:size-24" />
          </div>
          </div>
          <p className="relative text-lg text-ink-2 sm:text-xl">Hey {company.user}</p>
          <h1 className="mx-auto mt-1 max-w-[18ch] text-[30px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[36px] [@media(min-height:800px)]:sm:text-[44px] [@media(min-height:900px)]:sm:text-[52px]">
            Here’s how your company is doing <span className="text-ink-3">today.</span>
          </h1>
        </header>
      </Reveal>
        }
      />
    </main>
  );
}
