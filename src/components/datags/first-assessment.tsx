/*
  Ask me while the first assessment is being prepared (straight after registration).

  One card in the middle of the page: the animation; the stage in words; three steps (Fetching filings, Analysing,
  Ready); and the promise that the founder can leave and will get an email.

  Pixels come in from all around the card and build a globe, stop, and unroll into a bar graph, then Flowmate, the guide
  (guide/dot-assembly.ts). The card has a soft gradient shadow that drifts behind it. Flowmate says the assessment is ready,
  and after a moment the page opens by itself. That moment only counts while the tab is in view, so nobody misses it.
*/
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { PageContainer } from "@/components/datags/page-container";
import type { FirstAssessment } from "@/lib/first-assessment";
import { GuideAvatar } from "@/components/guide/guide-avatar";
import { useDarkTheme } from "@/lib/theme";
import GradientASCII from "@/components/GradientASCII";
import Galaxy from "@/components/new-look/galaxy";
import { useNewLook } from "@/lib/new-look";

const STAGES = ["Fetching filings", "Analysing", "Ready"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;
/* The ASCII field behind the card: Ask me's colours, quiet here. */
const ASCII_LIGHT = ["#5546e0", "#ffffff", "#cbc3ff", "#ffc8e4"];
const ASCII_DARK = ["#8e83ff", "#0e0d12", "#3b3172", "#4a2341"];

/* The new look's stars: violet, rose and peach. Deeper in light, paler in dark. */
const STARS_LIGHT = ["#5546e0", "#7a5cff", "#d6437f", "#e07a3f"];
const STARS_DARK = ["#8e83ff", "#cbc3ff", "#ffb0d3", "#ffc9a3"];

const COPY = [
  { title: "Fetching your filings from MCA", sub: "A few minutes" },
  { title: "Analysing your filings", sub: "Scoring revenue and financial health against comparable companies" },
  { title: "Your first assessment is ready", sub: "Built from your MCA filings, pitch deck and MIS" },
] as const;

/** How long Flowmate's message stays up before Ask me opens. */
const HOLD_MS = 3200;

/* ---------- the card ---------- */

interface ViewProps {
  record: FirstAssessment;
  stage: 0 | 1 | 2;
  onOpen: () => void;
}

function Heading({ className }: { className?: string }) {
  return <h1 className={cn("text-[28px] font-medium tracking-[-0.03em] text-ink sm:text-[34px]", className)}>Welcome to Datags</h1>;
}

/** The stage in words. `spoken` puts the title in Flowmate's speech bubble. */
function StageText({ stage, title, sub, spoken = false }: { stage: number; title: string; sub: string; spoken?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div aria-live="polite" className="mt-5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={stage} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }} transition={{ duration: 0.25 }}>
          <h2
            id="first-title"
            className={cn(
              "text-[22px] font-medium tracking-[-0.02em] text-ink",
              spoken && "relative mx-auto -mt-10 w-fit rounded-[16px] bg-data-50 px-5 py-2 before:absolute before:-top-1.5 before:left-1/2 before:size-3 before:-translate-x-1/2 before:rotate-45 before:rounded-tl-[3px] before:bg-data-50",
            )}
          >
            {title}
          </h2>
          <p className={cn("mx-auto max-w-[40ch] text-[14px] text-ink-3", spoken ? "mt-4" : "mt-1")}>{sub}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** `stacks` puts each label under its circle on phones, where the row is wider than the card. */
function Steps({ stage, stacks = false }: { stage: 0 | 1 | 2; stacks?: boolean }) {
  return (
    <ol className="mx-auto mt-6 flex max-w-[420px] items-center gap-2.5" aria-label="Progress">
      {STAGES.map((label, i) => {
        const done = i < stage || stage === 2;
        const now = i === stage && stage !== 2;
        return (
          <li key={label} aria-current={now ? "step" : undefined} className={cn("flex items-center gap-2", i < STAGES.length - 1 && "flex-1", stacks && "max-sm:relative max-sm:flex-1 max-sm:flex-col max-sm:gap-1.5")}>
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-300",
                done ? "bg-data text-on-data" : now ? "bg-surface shadow-[inset_0_0_0_1.5px_var(--color-data),0_0_0_3px_var(--color-data-100)]" : "bg-surface shadow-[inset_0_0_0_1px_var(--color-line-2)]",
              )}
            >
              {done ? <CheckIcon weight="bold" className="size-3" aria-hidden /> : now ? <span className="size-2 rounded-full bg-data motion-safe:animate-pulse" aria-hidden /> : null}
            </span>
            <span className={cn("whitespace-nowrap text-[13.5px]", now ? "font-medium text-ink" : done ? "text-ink-2" : "text-ink-3")}>
              {label}
              <span className="sr-only">{done ? " (done)" : now ? " (in progress)" : ""}</span>
            </span>
            {i < STAGES.length - 1 ? <span aria-hidden className={cn("h-px min-w-3 flex-1 transition-colors duration-300", done ? "bg-data-300" : "bg-line-2", stacks && "max-sm:absolute max-sm:left-[calc(50%+20px)] max-sm:right-[calc(-50%+10px)] max-sm:top-2.5")} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

function EmailNote({ email }: { email: string }) {
  return (
    <p className="mx-auto mt-7 flex w-fit max-w-full items-start gap-2.5 rounded-[14px] bg-data-50 px-4 py-3 text-left text-sm leading-[1.6] text-ink-2">
      <EnvelopeSimpleIcon className="mt-px size-[18px] shrink-0 text-data" aria-hidden />
      <span>
        You can leave this page. We’ll email <span className="font-medium text-ink">{email}</span> when it’s ready.
      </span>
    </p>
  );
}

export function FirstAssessmentView({ record, stage, onOpen }: ViewProps) {
  const reduce = useReducedMotion();
  const dark = useDarkTheme();
  const newLook = useNewLook();
  const [awake, setAwake] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // The words wait for Flowmate: the assessment is announced once Flowmate is there to say it.
  const shown = stage === 2 && !awake ? 1 : stage;

  useEffect(() => {
    if (!awake) return;
    let timer: ReturnType<typeof setTimeout>;
    const count = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => setLeaving(true), HOLD_MS);
    };
    count();
    document.addEventListener("visibilitychange", count);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", count);
    };
  }, [awake]);

  // Starts 73px up, behind the glass page header, like Ask me.
  return (
    <motion.div
      initial={false}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: reduce ? 0 : 0.35 }}
      onAnimationComplete={() => {
        if (leaving) onOpen();
      }}
      className="relative isolate -mt-[73px] min-h-dvh w-full overflow-hidden lg:min-h-[calc(100dvh-26px)] lg:rounded-[31px]"
    >
      {/* New look: stars across the whole page, behind the plain card. */}
      {newLook ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <Galaxy transparent lightMode={!dark} starColors={dark ? STARS_DARK : STARS_LIGHT} density={1.2} glowIntensity={0.4} starSpeed={0.4} rotationSpeed={0.04} mouseRepulsion={false} clickWarp={false} />
        </div>
      ) : null}
      <PageContainer className="flex flex-col pb-16 pt-[89px] sm:pt-[97px]">
        <Heading />
        <div className="relative isolate mx-auto mt-6 w-full max-w-[600px] sm:mt-10">
          {/* A very faint ASCII field behind the card, fading out at its edges. */}
          {newLook ? null : (
          <div aria-hidden className="pointer-events-none absolute -inset-x-[40vw] -inset-y-32 -z-10 opacity-50 [mask-image:radial-gradient(closest-side,#000_35%,transparent)]">
            <GradientASCII
              colors={dark ? ASCII_DARK : ASCII_LIGHT}
              shape="horizon"
              characters=" .:-=+x*#"
              cellSize={12}
              density={0.6}
              glyphOpacity={0.8}
              glow={0.05}
              flicker={0.1}
              softness={0.6}
              flow={0.3}
              speed={0.4}
              gradientOpacity={0.6}
              grain={0.02}
              intro
            />
          </div>
          )}
          {/* A gradient shadow behind the card that drifts side to side. It sits under the card's edge, so only its glow shows. */}
          {newLook ? null : (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-4 top-6 overflow-hidden rounded-[36px] opacity-60 blur-[28px] dark:opacity-40">
            <motion.div
              className="absolute inset-y-0 left-[-30%] right-[-30%] bg-[linear-gradient(90deg,var(--color-data),#ff9fcf,var(--color-data),#b38cff,var(--color-data))]"
              animate={reduce ? undefined : { x: ["-12%", "12%"] }}
              transition={{ duration: 8, repeat: Infinity, repeatType: "mirror", ease: EASE }}
            />
          </div>
          )}
          <section aria-labelledby="first-title" className="card relative px-6 pb-8 text-center sm:px-10 sm:pb-10">
            {/* The full width of the card, so the pixels can come in from its sides. */}
            <div className="-mx-6 grid h-[292px] place-items-center overflow-hidden rounded-t-[inherit] [container-type:size] sm:-mx-10">
              <GuideAvatar building={stage} onAwake={() => setAwake(true)} mood="wave" className="size-32" />
            </div>
            <StageText stage={shown} title={shown === 2 ? "Your assessment is ready" : COPY[shown].title} sub={COPY[shown].sub} spoken={shown === 2} />
            <Steps stage={shown} stacks />
            {shown === 2 ? <p className="mt-7 grid min-h-[68px] place-items-center text-sm text-ink-2">Taking you to Ask me</p> : <EmailNote email={record.email} />}
          </section>
        </div>
        {shown < 2 ? <p className="mx-auto mt-4 rounded-[14px] bg-page px-3 py-0.5 text-center text-[12.5px] text-ink-3">No backend yet: each stage takes a few seconds here.</p> : null}
      </PageContainer>
    </motion.div>
  );
}
