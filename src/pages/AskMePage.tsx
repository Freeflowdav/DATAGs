import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { company } from "@/data/overview";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { AskDatags } from "@/components/datags/ask-datags";
import GradientASCII from "@/components/GradientASCII";
import { PageContainer } from "@/components/datags/page-container";
import { FirstAssessmentView } from "@/components/datags/first-assessment";
import { AnalysisSwitch } from "@/components/datags/analysis-switch";
import { useFirstAssessment } from "@/lib/first-assessment";
import { useDarkTheme } from "@/lib/theme";
import { AskSkeleton } from "@/components/datags/ask-skeleton";
import { useV2 } from "@/lib/v2";
import { cn } from "@/lib/utils";
import { getHighlights } from "@/data/mock/highlights";
import { GuideAvatar } from "@/components/guide/guide-avatar";
import { GuideTour, type TourPhase } from "@/components/guide/guide-tour";
import { startTour } from "@/lib/tour";

/* The ASCII field's colours: violet, the ground it fades into, and the violet and rose auras. WebGL reads them as
   values, so the dark theme passes its own set instead of the tokens. */
const ASCII_LIGHT = ["#5546e0", "#ffffff", "#cbc3ff", "#ffc8e4"];
const ASCII_DARK = ["#8e83ff", "#0e0d12", "#3b3172", "#4a2341"];

/** Ask me (the chatbot) — /ask-me. Fits one screen, no page scroll: ASCII gradient behind the whole page, greeting hero (its band shrinks to
    fit the window height), a three-card summary, suggestions and the chat box at the bottom. */
/** How long the skeleton stays before Ask me. There is no backend to wait for yet. */
const OPEN_MS = 1400;

export default function AskMePage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Ask me · Datags";
  }, []);
  // Straight after registration: the first assessment is still being prepared.
  const first = useFirstAssessment();
  const dark = useDarkTheme();
  const v2 = useV2();
  // Dot stands in the greeting, and leaves it while showing someone around.
  const [tour, setTour] = useState<TourPhase>("closed");
  // v2: under the greeting, what matters most right now across the whole company.
  const highlights = v2 ? getHighlights() : null;
  // After the assessment hands over, the page's skeleton shows before Ask me (v2).
  const hadRecord = useRef(!!first.record);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (hadRecord.current && !first.record) {
      hadRecord.current = false;
      setOpening(true);
      window.setTimeout(() => setOpening(false), OPEN_MS);
    }
    hadRecord.current = !!first.record;
  }, [first.record]);
  if (first.record)
    return (
      <>
        <FirstAssessmentView record={first.record} stage={first.stage} onOpen={first.finish} />
        {v2 ? <AnalysisSwitch on onOff={first.finish} /> : null}
      </>
    );
  const loading = v2 && opening;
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
      {/* The skeleton fades out over the page as the page fades in, so the screen is never bare. */}
      <AnimatePresence>
        {loading ? (
          <motion.div key="skeleton" exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none absolute inset-0">
            <PageContainer className="flex h-full flex-col pt-[81px]">
              <AskSkeleton line={highlights?.map((h) => `${h.direction ? "▲ " : ""}${h.text}`).join(" ") ?? ""} />
            </PageContainer>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {loading ? null : (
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
          {v2 ? (
            <button
              type="button"
              data-tour="dot"
              onClick={startTour}
              aria-label="Take the tour with Dot"
              className={cn(
                "rounded-full px-7 py-1 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-action",
                tour !== "closed" && "opacity-0",
              )}
            >
              <GuideAvatar mood="wave" beat={tour} className="size-16 [@media(min-height:800px)]:size-24" />
            </button>
          ) : (
          <div aria-hidden className="orb size-12 [@media(min-height:800px)]:size-20 [@media(min-height:900px)]:size-24" />
          )}
          </div>
          </div>
          {highlights ? (
            <>
              <h1 className="relative mx-auto mt-1.5 max-w-[22ch] text-[28px] font-medium leading-[1.1] tracking-[-0.03em] text-ink sm:text-[34px] [@media(min-height:800px)]:sm:text-[40px] [@media(min-height:900px)]:sm:text-[44px]">
                Hey {company.user}
              </h1>
              {/* Tone shows whether each part is good or needs attention. */}
              <p className="relative mx-auto mt-4 max-w-[56ch] text-balance text-base leading-[1.6] text-ink-2 sm:text-lg">
                {highlights.map((h) => (
                  <Fragment key={h.kind}>
                    <span className={cn("font-medium", h.tone === "good" ? "text-pos" : "text-warn")}>
                      {h.direction ? <span aria-hidden>{h.direction === "up" ? "▲ " : "▼ "}</span> : null}
                      {h.text}
                    </span>{" "}
                  </Fragment>
                ))}
              </p>
            </>
          ) : (
          <p className="relative text-lg text-ink-2 sm:text-xl">Hey {company.user}</p>
          )}
          {highlights ? null : (
          <h1 className="mx-auto mt-1.5 max-w-[18ch] text-[30px] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:text-[36px] [@media(min-height:800px)]:sm:text-[44px] [@media(min-height:900px)]:sm:text-[52px]">
            Here’s how your company is doing <span className="text-ink-3">today.</span>
          </h1>
          )}
        </header>
      </Reveal>
        }
      />
      {v2 ? <GuideTour onPhase={setTour} /> : null}
      {v2 ? <AnalysisSwitch on={false} onOff={() => undefined} /> : null}
      </PageContainer>
      )}
    </div>
  );
}
