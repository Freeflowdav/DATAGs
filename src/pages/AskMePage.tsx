import { useEffect } from "react";
import { company } from "@/data/overview";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { AskDatags } from "@/components/datags/ask-datags";
import GradientASCII from "@/components/GradientASCII";
import { PageContainer } from "@/components/datags/page-container";
import { FirstAssessmentView } from "@/components/datags/first-assessment";
import { useFirstAssessment } from "@/lib/first-assessment";
import { useDarkTheme } from "@/lib/theme";

/* The ASCII field's colours: violet, the ground it fades into, and the violet and rose auras. WebGL reads them as
   values, so the dark theme passes its own set instead of the tokens. */
const ASCII_LIGHT = ["#5546e0", "#ffffff", "#cbc3ff", "#ffc8e4"];
const ASCII_DARK = ["#8e83ff", "#0e0d12", "#3b3172", "#4a2341"];

/** Ask me (the chatbot) — /ask-me. Fits one screen, no page scroll: ASCII gradient behind the whole page, greeting hero (its band shrinks to
    fit the window height), a three-card summary, suggestions and the chat box at the bottom. */
export default function AskMePage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Ask me · Datags";
  }, []);
  // Straight after registration: the first assessment is still being prepared.
  const first = useFirstAssessment();
  const dark = useDarkTheme();
  if (first.record) return <FirstAssessmentView record={first.record} stage={first.stage} onOpen={first.finish} />;
  // Starts 73px up (header + its hairline), behind the glass page header, so the gradient shows through its blur.
  return (
    <div className="relative isolate -mt-[73px] h-dvh w-full overflow-hidden lg:h-[calc(100dvh-26px)] lg:rounded-[31px]">
      {/* React Bits GradientASCII, light mode in DATAGS colours, across the full width of the panel.
          The layer is shifted up so the horizon curve (drawn at 67% of the layer's height) peaks about
          a fifth of the way down the screen: the glow sits above, the content sits under the curve. */}
      <div aria-hidden className="absolute inset-x-0 top-[-52%] -z-10 h-[110%]">
        <GradientASCII
          colors={dark ? ASCII_DARK : ASCII_LIGHT}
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
      <PageContainer className="flex h-full flex-col pt-[81px]">
      <AskDatags
        hero={
      <Reveal i={0} className="flex min-h-0 flex-1 flex-col">
        {/* Greeting hero: orb + headline over light beams */}
        <header className="relative -mx-4 flex min-h-0 flex-1 flex-col overflow-hidden px-4 pb-5 text-center [@media(min-height:800px)]:pb-7 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          {/* The band takes whatever height is left on screen. The orb sits below the band's centre
              (a quarter of the band height, via container units), so the greeting stays close to it. */}
          <div className="relative -mx-4 min-h-[64px] flex-1 [container-type:size] sm:-mx-6 lg:-mx-10">
          <div className="absolute inset-0 grid translate-y-[max(0px,calc(25cqh-16px))] place-items-center">
          <div aria-hidden className="orb size-12 [@media(min-height:800px)]:size-20 [@media(min-height:900px)]:size-24" />
          </div>
          </div>
          <p className="relative text-lg text-ink-2 sm:text-xl">Hey {company.user}</p>
          <h1 className="mx-auto mt-1.5 max-w-[18ch] text-[30px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[36px] [@media(min-height:800px)]:sm:text-[44px] [@media(min-height:900px)]:sm:text-[52px]">
            Here’s how your company is doing <span className="text-ink-3">today.</span>
          </h1>
        </header>
      </Reveal>
        }
      />
      </PageContainer>
    </div>
  );
}
