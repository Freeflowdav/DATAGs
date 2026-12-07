/*
  Founder registration, in the portal's light theme: one white glass card centred over a violet glow that rises from
  the bottom of the screen (assets/register-bg.webp), with the dotted waves running through it. The card's edge is a
  thin silver ring with a slow sheen (shine-border in index.css). The note under the card sits on its own frosted
  panel, because the lower half of the glow is dark.

    Work email, then a code    one screen for sign-in and sign-up; an existing account goes straight to the portal
    Verify you're a director   1 Find your company  →  2 Pick your name   →  3 Enter the code
    Set up your company        1 Confirm your company → 2 Business type → 3 Documents
    → Overview, showing the first assessment being prepared

  No backend: lookups and codes resolve from data/mock/registry.ts, and progress is kept in sessionStorage so a
  reload lands on the same step. The step is also in the URL (?step=business), so Back / Forward work; a link to a
  step you haven't reached falls back to the furthest one you can open, and verification can't be reopened once done.

  One authored moment: each heading assembles word by word (SplitText, blur-in). Everything else is quiet: the card
  resizes smoothly, content cross-fades, and all of it is instant under reduced motion.
*/
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import SplitText from "@/components/SplitText";
import { DottedWaves } from "@/components/backgrounds/DottedWaves";
import { Logo } from "@/components/datags/nav";
import { PhaseStepper } from "@/components/register/stepper";
import { AccountStep, CodeStep, CompanyStep, DirectorStep, SUPPORT_HREF, type ReportCopy, type StepCopy } from "@/components/register/steps-verify";
import { BusinessStep, ConfirmStep, DocumentsStep } from "@/components/register/steps-setup";
import { INLINE_LINK } from "@/components/register/fields";
import { EMPTY, clearState, loadState, phaseOf, resolveStep, saveState, type RegState, type StepId } from "@/components/register/flow";
import { wait } from "@/data/mock/registry";
import { startFirstAssessment } from "@/lib/first-assessment";
import registerBg from "@/assets/register-bg.webp";

const EASE = [0.16, 1, 0.3, 1] as const;

/** MCA names are upper case; in running text they read better in title case. */
function inText(name: string | undefined, fallback: string) {
  if (!name) return fallback;
  return name.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

function copyFor(step: StepId, s: RegState): { title: string; sub: ReactNode | null } {
  switch (step) {
    case "account":
      return { title: "Get your company’s Revenue & Financial Health score", sub: "Sign in or create an account with your work email." };
    case "company":
      return { title: "Enter your company’s CIN", sub: "The 21-character Corporate Identification Number on your Certificate of Incorporation." };
    case "director":
      return { title: "Which director are you?", sub: `Current directors on MCA for ${inText(s.company?.name, "your company")}.` };
    case "code":
      return { title: "Enter the code we sent", sub: null };
    case "confirm":
      return { title: "Confirm your company", sub: "From your MCA record. You can’t edit this." };
    case "business":
      return { title: "Who do you sell to?", sub: "We compare you with companies that sell the same way." };
    case "documents":
      return {
        title: "Add two documents",
        sub: `Along with your MCA filings, we read your latest pitch deck and MIS to see where ${inText(s.company?.name, "your company")} is today. You add them once each fiscal year.`,
      };
  }
}

const ASIDE: Record<"verify" | "setup", { title: string; body: string }> = {
  verify: {
    title: "Why we check",
    body: "Only a current director can register a company on Datags. We match you against the director list your company filed with MCA.",
  },
  setup: {
    title: "What we read",
    body: "Your MCA annual filings, plus the pitch deck and MIS from step\u00a03.",
  },
};

export default function RegisterPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [state, setState] = useState<RegState>(loadState);
  const [override, setOverride] = useState<{ step: StepId; copy: StepCopy } | null>(null);
  const reduce = useReducedMotion();

  const step = useMemo(() => resolveStep(params.get("step"), state), [params, state]);

  useEffect(() => {
    document.title = "Register · Datags";
  }, []);

  useEffect(() => saveState(state), [state]);

  // Keep the URL honest when it asked for a step that isn't reachable.
  useEffect(() => {
    if (params.get("step") !== step) setParams({ step }, { replace: true });
  }, [params, step, setParams]);

  const report = useCallback<ReportCopy>((s, copy) => setOverride(copy ? { step: s, copy } : null), []);
  const patch = useCallback((p: Partial<RegState>) => setState((prev) => ({ ...prev, ...p })), []);

  const go = (next: StepId, p?: Partial<RegState>) => {
    if (p) patch(p);
    setParams({ step: next });
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const logOut = () => {
    clearState();
    setState(EMPTY);
    setParams({ step: "account" });
  };

  const finish = async () => {
    await wait(900);
    if (state.company && state.account) startFirstAssessment({ company: state.company.name, cin: state.company.cin, email: state.account.email });
    clearState();
    navigate("/overview");
  };

  // The email already has an account: the code signed them in.
  const signIn = () => {
    clearState();
    navigate("/overview");
  };

  const later = () => {
    clearState();
    navigate("/overview");
  };

  const at = phaseOf(step);
  const base = copyFor(step, state);
  const own = override?.step === step ? override.copy : null;
  const title = own?.title ?? base.title;
  const sub = own && "sub" in own ? own.sub : base.sub;
  const aside = at ? ASIDE[at.phase.id] : null;

  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-[#f8f7fc] text-ink">
      {/* Background: the violet glow, anchored to the bottom so the dome always rises behind the card. Fixed, so it
          stays put while a long step scrolls. The page colour matches the image's top edge.
          Over it, the dotted waves (the Customize panel's settings: Aurora, noise, circles coloured by position from
          #5b48ef to #fa3141) on a clear ground, added as light (plus-lighter): the dots glow and ripple through the dark dome and
          fade into the white above it. Moving the pointer leaves a wake; pressing outside the card sends a ripple. */}
      <div aria-hidden className="fixed inset-0 -z-10">
        <img src={registerBg} alt="" draggable={false} className="absolute inset-0 size-full select-none object-cover object-bottom" />
        <div className="absolute inset-0 mix-blend-plus-lighter">
          <DottedWaves background="transparent" />
        </div>
      </div>

      <header className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6">
        <Link to="/register" className="rounded-[10px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-data">
          <Logo height={30} />
        </Link>
        {state.account && step !== "account" ? (
          <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
            <span className="truncate text-ink-3 max-sm:hidden">{state.account.email}</span>
            <span aria-hidden className="text-ink-3 max-sm:hidden">·</span>
            <button type="button" onClick={logOut} className="shrink-0 rounded-full font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data">
              Log out
            </button>
          </div>
        ) : null}
      </header>

      <main className="mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-[1400px] flex-col items-center justify-center px-4 pb-12 pt-6 sm:px-8 sm:pt-5">
        <motion.section
          data-no-splash
          layout={!reduce}
          transition={{ layout: { duration: 0.45, ease: EASE } }}
          aria-labelledby="register-title"
          className="relative w-full max-w-[480px] overflow-hidden rounded-[24px] bg-[linear-gradient(180deg,rgb(255_255_255/0.96),rgb(255_255_255/0.92))] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(20_10_80/0.08),0_40px_90px_-40px_rgb(20_10_90/0.55)] backdrop-blur-xl"
        >
          <span aria-hidden className="shine-border" />
          <div className="relative p-6 sm:px-8 sm:py-7">
            {at ? (
              <motion.div layout={!reduce ? "position" : false} className="mb-6">
                <PhaseStepper phase={at.phase} current={at.index} />
              </motion.div>
            ) : null}

            <motion.div layout={!reduce ? "position" : false} id="register-title" className="mb-6">
              <SplitText
                key={title}
                text={title}
                tag="h1"
                splitType="words"
                effect="blur"
                trigger="load"
                delay={45}
                duration={0.9}
                textAlign="left"
                className="block text-balance text-[23px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[26px]"
              />
              {sub ? <p className="mt-2 max-w-[46ch] text-balance text-[14px] leading-relaxed text-ink-2">{sub}</p> : null}
            </motion.div>

            <p className="sr-only" aria-live="polite">
              {at ? `${at.phase.label}. Step ${at.index + 1} of ${at.phase.steps.length}: ${at.phase.steps[at.index].label}.` : "Sign in or create an account."}
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
              >
                {step === "account" ? (
                  <AccountStep initial={state.account} onCopy={report} onDone={(account, existing) => (existing ? signIn() : go("company", { account }))} />
                ) : null}
                {step === "company" ? (
                  <CompanyStep initial={state.company} onCopy={report} onDone={(company) => go("director", { company, director: null, verified: false })} />
                ) : null}
                {step === "director" && state.company ? (
                  <DirectorStep company={state.company} initial={state.director} onBack={() => go("company")} onDone={(director) => go("code", { director, verified: false })} />
                ) : null}
                {step === "code" && state.director ? (
                  <CodeStep director={state.director} onCopy={report} onWrongCompany={() => go("company")} onDone={() => go("confirm", { verified: true })} />
                ) : null}
                {step === "confirm" && state.company ? <ConfirmStep company={state.company} onDone={() => go("business", { confirmed: true })} /> : null}
                {step === "business" ? (
                  <BusinessStep
                    initial={state.business}
                    initialConsent={state.consent}
                    onBack={() => go("confirm")}
                    onDone={(business, consent) => go("documents", { business, consent })}
                  />
                ) : null}
                {step === "documents" ? <DocumentsStep deck={state.deck} mis={state.mis} asOf={state.asOf} onChange={patch} onStart={finish} onLater={later} /> : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        <AnimatePresence initial={false} mode="wait">
          {aside ? (
            <motion.aside
              key={aside.title}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-3 w-full max-w-[480px] rounded-[18px] border border-white/60 bg-white/90 px-5 py-3.5 text-[13px] leading-relaxed text-ink-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_20px_50px_-30px_rgb(20_10_90/0.5)] backdrop-blur-xl sm:px-6"
            >
              <h2 className="font-medium text-ink">{aside.title}</h2>
              <p className="mt-1 text-pretty">{aside.body}</p>
              <a href={SUPPORT_HREF} className={`${INLINE_LINK} mt-1.5 inline-block`}>
                Contact support
              </a>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
