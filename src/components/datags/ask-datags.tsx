/*
  "Ask Flowmate" on the Ask me page: three cards that sum up where the company stands,
  then a chat box (Kokonut AI Prompt, restyled to DATAGS tokens) inviting a question.
  Each card offers a question that drops into the box, so the cards lead into the chat.
*/
import { useNewLook } from "@/lib/new-look";
import { useDarkTheme } from "@/lib/theme";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, CaretDownIcon, ChatCircleDotsIcon, ChartBarIcon, FileMagnifyingGlassIcon, TargetIcon, UsersIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import AI_Prompt, { type PromptCommand, type PromptModel } from "@/components/kokonutui/ai-prompt";
import AITextLoading from "@/components/kokonutui/ai-text-loading";
import { getKpiDetail, type Change } from "@/data/mock/kpi-api";
import { askDatags, type AskAnswer } from "@/data/mock/ask";
import { ChangeIndicator } from "./kpi/change";
import { CARD_ROW, SUGGESTIONS } from "./ask-layout";
import { Reveal } from "./overview-sections";
import { InlineError, LoadingLabel, Skeleton, type DataState } from "./states";
import { nextTurnId, useChatTurns } from "@/lib/chat-session";

const MODELS: PromptModel[] = [{ name: "Flowmate", description: "Answers from your filings and scores" }];

const COMMANDS: PromptCommand[] = [
  { id: "explain", label: "Explain", description: "A metric, in plain words", icon: <FileMagnifyingGlassIcon /> },
  { id: "compare", label: "Compare", description: "With similar companies", icon: <UsersIcon /> },
  { id: "plan", label: "Plan", description: "Steps to reach a target", icon: <TargetIcon /> },
  { id: "trend", label: "Trend", description: "How a metric moved over time", icon: <ChartBarIcon /> },
];

// Three, none repeating a card's own question ("Why did my score go up?" lives on the score card).
/* ---------------- Summary cards ----------------
   Kept to four things: metric name, value, change, and a question to ask about it. */

export function SummaryCard({
  name,
  value,
  unit,
  change = null,
  note,
  askLabel,
  question,
  onAsk,
  state = "ready",
  onRetry,
}: {
  /** loading: skeleton · empty: not scored yet, asks how to get scored · error: inline error with Retry. */
  state?: DataState;
  onRetry?: () => void;
  /** Kept for callers; cards share one neutral surface. */
  tint?: string;
  tone?: string;
  name: string;
  value: string;
  unit?: string;
  change?: Change | null;
  /** Shown in place of the change, for a card that isn't a score. */
  note?: React.ReactNode;
  askLabel: string;
  question: string;
  onAsk: (q: string) => void;
}) {
  return (
    <li
      className={cn(
        "group/card flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] bg-surface ring-1 ring-ink/[0.08] shadow-[0_1px_2px_rgb(18_17_24/0.04)] transition-[box-shadow] hover:ring-ink/[0.14] sm:w-auto",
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
            <p className="mt-2 text-xs">{note ?? <ChangeIndicator change={change} />}</p>
          </>
        )}
      </div>
      {state === "loading" || state === "error" ? (
        <div className="flex min-h-11 items-center border-t border-ink/[0.06] px-5">
          {state === "loading" ? <Skeleton className="h-3 w-32" /> : <span className="text-xs text-ink-3">Ask unavailable</span>}
        </div>
      ) : (
      <button
        type="button"
        onClick={() => onAsk(question)}
        className="flex min-h-11 items-center gap-2 border-t border-ink/[0.06] px-5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"
      >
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

/** One card for each side of the company: its finances, its team and its compliance. */
function CompanyCards({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <ul className={CARD_ROW}>
      {[
        { id: "rfh", spoken: "financial" },
        { id: "talent-pool", spoken: "Talent Pool" },
        // Asks what to file rather than why the score moved: it's what a founder can act on.
        { id: "compliance", spoken: "Compliance", ask: { label: "What do I need to file?", question: "What do I need to file for compliance?" } },
      ].map(({ id, spoken, ask }) => {
        const d = getKpiDetail(id)!.data;
        const h = d.headline!;
        const way = h.change && h.change.direction !== "flat" ? h.change.direction : null;
        return (
          <SummaryCard
            key={id}
            name={d.name}
            value={h.value.display}
            unit={h.value.unit}
            change={h.change}
            askLabel={ask ? ask.label : way ? `Why did it go ${way}?` : "What’s behind it?"}
            question={ask ? ask.question : way ? `Why did my ${spoken} score go ${way}?` : `What’s behind my ${spoken} score?`}
            onAsk={onAsk}
          />
        );
      })}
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
            <p className="ml-auto max-w-[85%] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[14px] text-on-ink">{t.question}</p>
            <div className="max-w-[92%] rounded-[20px] rounded-bl-md border border-line bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink">
              {t.answer ? (
                <>
                  <p>{t.answer.text}</p>
                  {t.answer.missing ? (
                    <p className="mt-1.5 text-ink-2">
                      <span className="font-medium text-ink">What’s missing:</span> {t.answer.missing}
                    </p>
                  ) : null}
                  {t.answer.link ? (
                    <Link to={t.answer.link.to} className={cn(skiperUnderline, "mt-2 gap-1 text-[13px] font-medium text-action")}>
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
                  label="Flowmate is answering"
                  texts={["Reading your filings…", "Checking the metrics…", "Comparing with peers…"]}
                  interval={1100}
                  live={false}
                />
              )}
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

/* ---------------- Announcer ---------------- */

/**
 * One polite live region for the chat: says "Flowmate is answering" while it waits, then reads the finished reply
 * once. Turns restored from the session are not read out again.
 */
function ChatAnnouncer({ turns }: { turns: Turn[] }) {
  const [message, setMessage] = useState("");
  const seen = useRef<Map<number, string>>(new Map(turns.map((t) => [t.id, stateOf(t)])));
  useEffect(() => {
    const last = turns[turns.length - 1];
    if (!last) {
      seen.current.clear();
      return;
    }
    const state = stateOf(last);
    if (seen.current.get(last.id) === state) return;
    seen.current.set(last.id, state);
    if (state === "waiting") setMessage("Flowmate is answering.");
    else if (state === "answered") setMessage(`Flowmate: ${last.answer!.text}${last.answer!.missing ? ` What’s missing: ${last.answer!.missing}` : ""}`);
    else if (state === "failed") setMessage("Flowmate couldn’t answer that. Try again.");
    else setMessage("Stopped.");
  }, [turns]);
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </div>
  );
}

function stateOf(t: Turn) {
  return t.answer ? "answered" : t.failed ? "failed" : t.stopped ? "stopped" : "waiting";
}

/* ---------------- Section ---------------- */

/** Fills a fixed-height flex column (the Ask me <main>), so the page never scrolls.
    Before the first question: hero (flexes to fit) → cards → suggestions → chat box.
    Once a conversation starts, the hero gives its space to the conversation, which scrolls on its own. */
export function AskDatags({ hero }: { hero?: React.ReactNode }) {
  const newLook = useNewLook();
  const dark = useDarkTheme();
  const [draft, setDraft] = useState<{ text: string; send?: boolean } | undefined>();
  // The conversation is kept for the session, so it survives a change of page.
  const [turns, setTurns] = useChatTurns<Turn>();

  // Once a chat starts, the cards and suggestions fold behind one button.
  const [showMore, setShowMore] = useState(false);
  const moreId = useId();
  const chatting = turns.length > 0;
  const composer = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);

  const ask = (q: string) => {
    // A suggested question is sent on click. The button folds away with the rest, so focus moves to the
    // message box, or to the conversation on touch screens, where focusing the box would open the keyboard.
    setDraft({ text: q, send: true });
    setShowMore(false);
    window.setTimeout(() => {
      if (window.matchMedia("(pointer: coarse)").matches) thread.current?.focus({ preventScroll: true });
      else composer.current?.querySelector("textarea")?.focus({ preventScroll: true });
    }, 60);
  };

  const submit = async (value: string, _model: string, { signal }: { signal: AbortSignal }) => {
    const question = value.trim();
    if (!question) return;
    const id = nextTurnId(turns);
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

  const suggestions = (
    <ul aria-label="Suggested questions" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
      {SUGGESTIONS.map((s) => (
        <li key={s} className="shrink-0">
          <button
            type="button"
            onClick={() => ask(s)}
            className="min-h-10 whitespace-nowrap rounded-full border border-line-2 bg-surface px-4 text-[13px] text-ink-2 shadow-[0_1px_2px_rgb(18_17_24/0.02)] transition hover:border-action/40 hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            {s}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {turns.length ? null : hero}
      {/* The headline leaves with the hero; the page keeps a name. */}
      {chatting ? <h1 className="sr-only">Ask me</h1> : null}
      {chatting ? (
        <div className="mx-auto flex w-full max-w-[760px] shrink-0 items-center justify-between gap-3 pt-4 max-lg:pt-14">
          <button
            type="button"
            aria-expanded={showMore}
            aria-controls={showMore ? moreId : undefined}
            onClick={() => setShowMore((s) => !s)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-1 text-[13px] font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <CaretDownIcon className={cn("size-4 transition-transform", showMore && "rotate-180")} aria-hidden />
            {showMore ? "Hide scores and suggestions" : "Scores and suggestions"}
          </button>
          <button
            type="button"
            onClick={() => {
              setTurns([]);
              setDraft(undefined);
              setShowMore(false);
              composer.current?.querySelector("textarea")?.focus({ preventScroll: true });
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-ink/30"
          >
            <ChatCircleDotsIcon className="size-4" aria-hidden />
            New chat
          </button>
        </div>
      ) : null}
      {chatting && !showMore ? null : (
      <Reveal i={1} className={cn("shrink-0", chatting && "pt-3")}>
        <section aria-label="Where you stand" className="mx-auto w-full max-w-[760px]">
          {/* Keeps the outline h1 then h2 then h3 (the cards' names). */}
          <h2 className="sr-only">Where you stand</h2>
          <div id={chatting ? moreId : undefined}>
            <CompanyCards onAsk={ask} />
          </div>
        </section>
      </Reveal>
      )}

      <section aria-label="Ask Flowmate" className={cn("mx-auto flex w-full max-w-[760px] flex-col gap-3 pt-5", turns.length ? "min-h-0 flex-1" : "shrink-0")}>
        <h2 className="sr-only">Ask Flowmate</h2>
        <ChatAnnouncer turns={turns} />
        {/* Right after the cards, before a chat and inside the opened panel. */}
        {!(chatting && !showMore) ? suggestions : null}
        {turns.length ? (
          <div
            ref={thread}
            // Scrolls from the keyboard, and takes focus after a suggestion is sent on a touch screen.
            tabIndex={0}
            role="region"
            aria-label="Chat messages"
            className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-2 [scrollbar-width:thin]"
          >
            <Conversation turns={turns} onRetry={retry} />
          </div>
        ) : null}
      </section>

      {/* Chat box at the bottom of the screen, fixed 760px width. */}
      <div ref={composer} className="shrink-0 pb-4 pt-4 sm:pb-6">
        <div data-tour="composer" className="mx-auto w-full max-w-[760px]">
        <AI_Prompt
          className="mx-auto w-full max-w-[760px] py-0"
          models={MODELS}
          defaultModel={MODELS[0].name}
          headerText=""
          commands={COMMANDS}
          placeholder="Ask about your company…"
          draft={draft}
          hideSingleModel
          light={newLook ? (dark ? "#8e83ff" : "#6a55f2") : undefined}
          onSubmit={(value, model, { signal }) => submit(value, model, { signal })}
        />
        </div>
      </div>
    </>
  );
}
