/*
  Founder registration, in the portal's light theme, as a split screen:
    left 60%    the login story (components/register/login-story.tsx, storyboard in docs/login-story-storyboard.md):
                a 10-second loop over the indigo glow showing how Datags reads, compares, scores and reports, with the
                dotted field lifting under the pointer; sticky while a long step scrolls, hidden below 1024px so the
                form comes first on tablets and phones
    right 40%   the logo, then the form column on white. The form parts respond to the column's width (container
                queries), not the screen's, so a narrow column at 1024px gets the compact layouts.

    Work email, then a code    one screen for sign-in and sign-up; an existing account goes straight to the portal
    Verify you're a director   1 Find your company  →  2 Pick your name   →  3 Enter the code
    Set up your company        1 Confirm your company → 2 Business type → 3 Documents
    → Ask me, showing the first assessment being prepared

  No backend: lookups and codes resolve from data/mock/registry.ts, and progress is kept in sessionStorage so a
  reload lands on the same step. The step is also in the URL (?step=business), so Back / Forward work; a link to a
  step you haven't reached falls back to the furthest one you can open, and verification can't be reopened once done.

  Motion: the story on the left, and each heading assembling word by word (SplitText, blur-in). Everything else is
  quiet: content cross-fades, and all of it is instant under reduced motion.
*/
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import SplitText from "@/components/SplitText";
import { Logo } from "@/components/datags/nav";
import { LoginStory } from "@/components/register/login-story";
import { markSignedIn } from "@/lib/session";
import { useLightOnly } from "@/lib/theme";
import { PhaseStepper } from "@/components/register/stepper";
import { AccountStep, CodeStep, CompanyStep, DirectorStep, SUPPORT_HREF, type ReportCopy, type StepCopy } from "@/components/register/steps-verify";
import { BusinessStep, ConfirmStep, DocumentsStep } from "@/components/register/steps-setup";
import { INLINE_LINK } from "@/components/register/fields";
import { useV2 } from "@/lib/v2";
import { EMPTY, clearState, loadState, phaseOf, resolveStep, saveState, type RegState, type StepId } from "@/components/register/flow";
import { wait } from "@/data/mock/registry";
import { startFirstAssessment } from "@/lib/first-assessment";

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

/** v2: a note on the first screen, so people know what to have ready before they start. */
const WELCOME = {
  title: "What to have ready",
  body: "New here? Have your company’s CIN ready, and the email or mobile number you filed with MCA, where we send a code. You can add your pitch deck and MIS now or later.",
};

export default function RegisterPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [state, setState] = useState<RegState>(loadState);
  const [override, setOverride] = useState<{ step: StepId; copy: StepCopy } | null>(null);
  const reduce = useReducedMotion();
  const v2 = useV2();
  // Registration is drawn for the light theme only (its login story frames are fixed light images), so it stays
  // light whatever the person picked.
  useLightOnly();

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
    markSignedIn();
    navigate("/ask-me");
  };

  // The email already has an account: the code signed them in.
  const signIn = () => {
    clearState();
    markSignedIn();
    navigate("/ask-me");
  };

  const later = () => {
    clearState();
    markSignedIn();
    navigate("/ask-me");
  };

  const at = phaseOf(step);
  const base = copyFor(step, state);
  const own = override?.step === step ? override.copy : null;
  const title = own?.title ?? base.title;
  const sub = own && "sub" in own ? own.sub : base.sub;
  const aside = at ? ASIDE[at.phase.id] : v2 ? WELCOME : null;

  return (
    <div className="grid min-h-dvh grid-rows-[auto_auto_1fr] bg-white text-ink lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
      {/* The form column (the right 40% on wide screens) is the header and the main block below. A press in either
          never sends a ripple through the dotted field. */}
      <div data-no-splash className="min-w-0 px-6 sm:px-10 lg:col-start-2 lg:row-start-1">
        <header className="mx-auto flex w-full max-w-[440px] items-center justify-between gap-4 pt-6 sm:pt-8">
          <Link to="/register" className="rounded-[10px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-action">
            <Logo height={40} />
          </Link>
          {state.account && step !== "account" ? (
            <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
              <span className="truncate text-ink-3 max-sm:hidden">{state.account.email}</span>
              <span aria-hidden className="text-ink-3 max-sm:hidden">·</span>
              <button type="button" onClick={logOut} className="shrink-0 rounded-full font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
                Log out
              </button>
            </div>
          ) : null}
        </header>
      </div>

      {/* The login story. Wide screens: the left 60%, sticky, so it stays put while a long step scrolls. Narrower
          screens: a shorter panel under the logo on the first step, kept out of the way on the steps after it. */}
      <div
        className={`row-start-2 h-[clamp(320px,50svh,520px)] px-3 pt-5 sm:px-6 sm:pt-6 lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-dvh lg:self-start lg:p-4 xl:p-5 ${step === "account" ? "" : "max-lg:hidden"}`}
      >
        <LoginStory className="mx-auto max-w-[760px] rounded-[24px] lg:max-w-none lg:rounded-[28px]" />
      </div>

      <div data-no-splash className="row-start-3 flex min-w-0 flex-col px-6 sm:px-10 lg:col-start-2 lg:row-start-2">
        <main className="flex flex-1 flex-col justify-center py-10">
          <div className="mx-auto w-full max-w-[440px]">
            <section aria-labelledby="register-title" className="@container">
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
            </section>

            <AnimatePresence initial={false} mode="wait">
              {aside ? (
                <motion.aside
                  key={aside.title}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-10 border-t border-line pt-5 text-[13px] leading-relaxed text-ink-2"
                >
                  <h2 className="font-medium text-ink">{aside.title}</h2>
                  <p className="mt-1 text-pretty">{aside.body}</p>
                  {at ? (
                    <a href={SUPPORT_HREF} className={`${INLINE_LINK} mt-1.5 inline-block`}>
                      Contact support
                    </a>
                  ) : null}
                </motion.aside>
              ) : null}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
