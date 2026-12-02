/*
  "Ask Datags" on Overview: three cards that sum up where the company stands,
  then a chat box (Kokonut AI Prompt, restyled to DATAGS tokens) inviting a question.
  Each card offers a question that drops into the box, so the cards lead into the chat.
*/
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ChartBarIcon, FileMagnifyingGlassIcon, SparkleIcon, TargetIcon, UsersIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import AI_Prompt, { type PromptCommand, type PromptModel } from "@/components/kokonutui/ai-prompt";
import AITextLoading from "@/components/kokonutui/ai-text-loading";
import { getKpiDetail, type Change, type MetricDTO } from "@/data/mock/kpi-api";
import { askDatags, type AskAnswer } from "@/data/mock/ask";
import { ChangeIndicator } from "./kpi/change";
import { Reveal } from "./overview-sections";
import { InlineError, LoadingLabel, Skeleton, type DataState } from "./states";

const MODELS: PromptModel[] = [{ name: "Datags Analyst", description: "Answers from your filings and scores" }];

const COMMANDS: PromptCommand[] = [
  { id: "explain", label: "Explain", description: "A metric, in plain words", icon: <FileMagnifyingGlassIcon /> },
  { id: "compare", label: "Compare", description: "With similar companies", icon: <UsersIcon /> },
  { id: "plan", label: "Plan", description: "Steps to reach a target", icon: <TargetIcon /> },
  { id: "trend", label: "Trend", description: "How a metric moved over time", icon: <ChartBarIcon /> },
];

// Three, none repeating a card's own question ("Why did my score go up?" lives on the score card).
const SUGGESTIONS = [
  "How do I compare with similar companies?",
  "How are my margins holding up?",
  "What should I fix first?",
];

/* ---------------- Overview cards ----------------
   Kept to four things: metric name, value, change, and a question to ask about it. */

export function OverviewCard({
  tint,
  tone,
  name,
  value,
  unit,
  change,
  askLabel,
  question,
  onAsk,
  state = "ready",
  onRetry,
}: {
  /** loading: skeleton · empty: not scored yet, asks how to get scored · error: inline error with Retry. */
  state?: DataState;
  onRetry?: () => void;
  tint: string;
  tone: string;
  name: string;
  value: string;
  unit?: string;
  change: Change | null;
  askLabel: string;
  question: string;
  onAsk: (q: string) => void;
}) {
  return (
    <li
      className={cn(
        "group/card flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] ring-1 ring-ink/[0.07] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(40_30_90/0.05),0_8px_20px_-14px_rgb(60_40_140/0.22)] transition-shadow hover:shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(40_30_90/0.06),0_12px_28px_-14px_rgb(60_40_140/0.3)] sm:w-auto",
        tint,
      )}
    >
      <div className="flex flex-1 flex-col px-5 pb-4 pt-4" aria-busy={state === "loading" || undefined}>
        <h3 className="truncate text-[13px] font-medium text-ink-2">{name}</h3>
        {state === "loading" ? (
          <>
            <LoadingLabel>Loading {name}</LoadingLabel>
            <Skeleton className="mt-2 h-5 w-20" />
            <Skeleton className="mt-2 h-3 w-28" />
          </>
        ) : state === "error" ? (
          <div className="mt-2.5"><InlineError onRetry={onRetry}>Couldn’t load this.</InlineError></div>
        ) : state === "empty" ? (
          <>
            <p className="mt-2.5 text-[24px] font-medium leading-none tracking-[-0.03em] text-ink-3">—</p>
            <p className="mt-2 text-xs text-ink-2">Not scored yet</p>
          </>
        ) : (
          <>
            <p className="mt-2.5 flex items-baseline gap-1">
              <span className="tabular text-[24px] font-medium leading-none tracking-[-0.03em] text-ink">{value}</span>
              {unit ? <span className="text-[13px] text-ink-2">{unit}</span> : null}
            </p>
            <p className="mt-2 text-xs"><ChangeIndicator change={change} /></p>
          </>
        )}
      </div>
      {state === "loading" || state === "error" ? (
        <div className="flex min-h-11 items-center border-t border-ink/[0.06] bg-white/50 px-5">
          {state === "loading" ? <Skeleton className="h-3 w-32" /> : <span className="text-xs text-ink-3">Ask unavailable</span>}
        </div>
      ) : (
      <button
        type="button"
        onClick={() => onAsk(question)}
        className="flex min-h-11 items-center gap-2 border-t border-ink/[0.06] bg-white/60 px-5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-data"
      >
        <SparkleIcon aria-hidden weight="fill" className={cn("size-3.5 shrink-0", tone)} />
        <span className="min-w-0 flex-1 truncate">
          {askLabel}
          <span className="sr-only">: {question}</span>
        </span>
        <ArrowRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-2 transition-transform group-hover/card:translate-x-0.5" />
      </button>
      )}
    </li>
  );
}

function OverviewCards({ onAsk }: { onAsk: (q: string) => void }) {
  const d = getKpiDetail("rfh")!.data;
  const h = d.headline!;
  const scored = d.metricGroups.flatMap((g) => g.metrics).filter((m): m is MetricDTO & { score: number } => m.score !== null);
  const best = [...scored].sort((a, b) => b.score - a.score)[0];
  const worst = [...scored].sort((a, b) => a.score - b.score)[0];

  // Phones: a swipeable row, so the page still fits one screen. sm+: three columns.
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
      <OverviewCard
        tint="bg-tint-violet"
        tone="text-tone-violet"
        name={d.name}
        value={h.value.display}
        unit={h.value.unit}
        change={h.change}
        askLabel="Why did it go up?"
        question="Why did my score go up?"
        onAsk={onAsk}
      />
      <OverviewCard
        tint="bg-tint-sky"
        tone="text-tone-sky"
        name={best.name}
        value={best.value.display}
        change={best.change}
        askLabel={`What’s behind ${best.name.toLowerCase()}?`}
        question={`What’s behind my ${best.name.toLowerCase()} score?`}
        onAsk={onAsk}
      />
      <OverviewCard
        tint="bg-tint-rose"
        tone="text-tone-rose"
        name={worst.name}
        value={worst.value.display}
        change={worst.change}
        askLabel={`How do I get to ${worst.target?.display}?`}
        question={`How can I bring ${worst.name.toLowerCase()} under ${worst.target?.display ?? "target"}?`}
        onAsk={onAsk}
      />
    </ul>
  );
}

/* ---------------- Conversation ---------------- */

export interface Turn {
  id: number;
  question: string;
  answer: AskAnswer | null;
  /** The user pressed Stop. */
  stopped?: boolean;
  /** The answer failed to load. */
  failed?: boolean;
}

export function Conversation({ turns, onRetry }: { turns: Turn[]; onRetry?: (turn: Turn) => void }) {
  if (!turns.length) return null;
  return (
    <ol aria-label="Conversation" className="flex flex-col gap-4">
      <AnimatePresence initial={false}>
        {turns.map((t) => (
          <motion.li
            key={t.id}
            id={`turn-${t.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="flex scroll-mb-2 flex-col gap-2.5"
          >
            <p className="ml-auto max-w-[85%] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[14px] text-white">{t.question}</p>
            <div className="max-w-[92%] rounded-[20px] rounded-bl-md border border-line bg-white px-4 py-3 text-[14px] leading-relaxed text-ink">
              {t.answer ? (
                <>
                  <p>{t.answer.text}</p>
                  {t.answer.link ? (
                    <Link to={t.answer.link.to} className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-data hover:underline">
                      {t.answer.link.label}
                      <ArrowRightIcon aria-hidden className="size-3.5" />
                    </Link>
                  ) : null}
                </>
              ) : t.failed ? (
                <InlineError onRetry={onRetry ? () => onRetry(t) : undefined}>I couldn’t answer that just now. Check your connection and try again.</InlineError>
              ) : t.stopped ? (
                <p className="text-ink-3">Stopped. Ask again or pick a suggestion.</p>
              ) : (
                <AITextLoading
                  className="justify-start text-[14px] font-medium text-ink-3"
                  label="Datags is answering"
                  texts={["Reading your filings…", "Checking the metrics…", "Comparing with peers…"]}
                  interval={1100}
                />
              )}
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

/* ---------------- Section ---------------- */

/** Fills a fixed-height flex column (the Overview <main>), so the page never scrolls.
    Before the first question: hero (flexes to fit) → cards → suggestions → chat box.
    Once a conversation starts, the hero gives its space to the conversation, which scrolls on its own. */
export function AskDatags({ hero }: { hero?: React.ReactNode }) {
  const [draft, setDraft] = useState<{ text: string } | undefined>();
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(0);

  const ask = (q: string) => setDraft({ text: q });

  const submit = async (value: string, _model: string, { signal }: { signal: AbortSignal }) => {
    const question = value.trim();
    if (!question) return;
    const id = ++nextId.current;
    setTurns((t) => [...t, { id, question, answer: null }]);
    // Bring the new question into view above the pinned box.
    requestAnimationFrame(() => document.getElementById(`turn-${id}`)?.scrollIntoView({ behavior: "smooth", block: "end" }));
    try {
      const answer = await askDatags(question, signal);
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, answer } : x)));
      requestAnimationFrame(() => document.getElementById(`turn-${id}`)?.scrollIntoView({ behavior: "smooth", block: "end" }));
    } catch (e) {
      // Stop (abort) and a failed request look different: only a failure offers Retry.
      const aborted = e instanceof DOMException && e.name === "AbortError";
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, ...(aborted ? { stopped: true } : { failed: true }) } : x)));
    }
  };

  const retry = (turn: Turn) => {
    setTurns((t) => t.filter((x) => x.id !== turn.id));
    void submit(turn.question, MODELS[0].name, { signal: new AbortController().signal });
  };

  return (
    <>
      {turns.length ? null : hero}
      <Reveal i={1} className="shrink-0">
        <section aria-label="Where you stand" className="mx-auto w-full max-w-[760px]">
          <OverviewCards onAsk={ask} />
        </section>
      </Reveal>

      <section aria-label="Ask Datags" className={cn("mx-auto flex w-full max-w-[760px] flex-col gap-3 pt-5", turns.length ? "min-h-0 flex-1" : "shrink-0")}>
        {turns.length ? (
          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-2 [scrollbar-width:thin]">
            <Conversation turns={turns} onRetry={retry} />
          </div>
        ) : null}

        <ul aria-label="Suggested questions" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {SUGGESTIONS.map((s) => (
            <li key={s} className="shrink-0">
              <button
                type="button"
                onClick={() => ask(s)}
                className="min-h-10 whitespace-nowrap rounded-full border border-line-2 bg-white px-4 text-[13px] text-ink-2 shadow-[0_1px_2px_rgb(40_30_90/0.04)] transition hover:border-data/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Chat box at the bottom of the screen, fixed 760px width. */}
      <div className="shrink-0 pb-4 pt-4 sm:pb-6">
        <AI_Prompt
          className="mx-auto w-full max-w-[760px] py-0"
          models={MODELS}
          defaultModel={MODELS[0].name}
          headerText=""
          commands={COMMANDS}
          placeholder="Ask about your company…"
          draft={draft}
          onSubmit={(value, model, { signal }) => submit(value, model, { signal })}
        />
      </div>
    </>
  );
}
