/*
  "Ask Datags" on Overview: three cards that sum up where the company stands,
  then a chat box (Kokonut AI Prompt, restyled to DATAGS tokens) inviting a question.
  Each card offers a question that drops into the box, so the cards lead into the chat.
*/
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, FileSearch, Sparkles, Target, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import AI_Prompt, { type PromptCommand, type PromptModel } from "@/components/kokonutui/ai-prompt";
import AITextLoading from "@/components/kokonutui/ai-text-loading";
import { getKpiDetail, type Change, type MetricDTO } from "@/data/mock/kpi-api";
import { askDatags, type AskAnswer } from "@/data/mock/ask";
import { ChangeIndicator } from "./kpi/change";

const MODELS: PromptModel[] = [{ name: "Datags Analyst", description: "Answers from your filings and scores" }];

const COMMANDS: PromptCommand[] = [
  { id: "explain", label: "Explain", description: "A metric, in plain words", icon: <FileSearch /> },
  { id: "compare", label: "Compare", description: "With similar companies", icon: <Users /> },
  { id: "plan", label: "Plan", description: "Steps to reach a target", icon: <Target /> },
  { id: "trend", label: "Trend", description: "How a metric moved over time", icon: <BarChart3 /> },
];

const SUGGESTIONS = [
  "Why did my score go up?",
  "How do I compare with similar companies?",
  "How are my margins holding up?",
  "What should I fix first?",
];

/* ---------------- Overview cards ----------------
   Kept to four things: metric name, value, change, and a question to ask about it. */

function OverviewCard({
  tint,
  tone,
  name,
  value,
  unit,
  change,
  askLabel,
  question,
  onAsk,
}: {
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
        "group/card flex flex-col overflow-hidden rounded-[24px] border border-white/90 shadow-[inset_0_1px_0_#fff,0_12px_32px_-24px_rgb(60_40_140/0.5)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_#fff,0_20px_40px_-24px_rgb(60_40_140/0.55)]",
        tint,
      )}
    >
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[13px] font-medium text-ink-2">{name}</h3>
        <p className="mt-3 flex items-baseline gap-1.5">
          <span className="tabular text-[32px] font-medium leading-none tracking-[-0.04em] text-ink">{value}</span>
          {unit ? <span className="text-sm text-ink-3">{unit}</span> : null}
        </p>
        <p className="mt-2.5 text-[13px]"><ChangeIndicator change={change} /></p>
      </div>
      <button
        type="button"
        onClick={() => onAsk(question)}
        className="flex min-h-12 items-center gap-2 border-t border-white/80 bg-white/55 px-5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-data"
      >
        <Sparkles aria-hidden className={cn("size-3.5 shrink-0", tone)} />
        <span className="flex-1">
          {askLabel}
          <span className="sr-only">: {question}</span>
        </span>
        <ArrowRight aria-hidden className="size-4 shrink-0 text-ink-3 transition-transform group-hover/card:translate-x-0.5" />
      </button>
    </li>
  );
}

function OverviewCards({ onAsk }: { onAsk: (q: string) => void }) {
  const d = getKpiDetail("rfh")!.data;
  const h = d.headline!;
  const scored = d.metricGroups.flatMap((g) => g.metrics).filter((m): m is MetricDTO & { score: number } => m.score !== null);
  const best = [...scored].sort((a, b) => b.score - a.score)[0];
  const worst = [...scored].sort((a, b) => a.score - b.score)[0];

  return (
    <ul className="grid gap-4 md:grid-cols-3">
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

interface Turn {
  id: number;
  question: string;
  answer: AskAnswer | null;
  stopped?: boolean;
}

function Conversation({ turns }: { turns: Turn[] }) {
  if (!turns.length) return null;
  return (
    <ol aria-label="Conversation" className="flex flex-col gap-4">
      <AnimatePresence initial={false}>
        {turns.map((t) => (
          <motion.li
            key={t.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-col gap-2.5"
          >
            <p className="ml-auto max-w-[85%] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[14px] text-white">{t.question}</p>
            <div className="max-w-[92%] rounded-[20px] rounded-bl-md border border-line bg-white px-4 py-3 text-[14px] leading-relaxed text-ink">
              {t.answer ? (
                <>
                  <p>{t.answer.text}</p>
                  {t.answer.link ? (
                    <Link to={t.answer.link.to} className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-data hover:underline">
                      {t.answer.link.label}
                      <ArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  ) : null}
                </>
              ) : t.stopped ? (
                <p className="text-ink-3">Stopped.</p>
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

export function AskDatags() {
  const [draft, setDraft] = useState<{ text: string } | undefined>();
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  const ask = (q: string) => {
    setDraft({ text: q });
    box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async (value: string, _model: string, { signal }: { signal: AbortSignal }) => {
    const question = value.trim();
    if (!question) return;
    const id = ++nextId.current;
    setTurns((t) => [...t, { id, question, answer: null }]);
    try {
      const answer = await askDatags(question, signal);
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, answer } : x)));
    } catch {
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, stopped: true } : x)));
    }
  };

  return (
    <section aria-label="Ask Datags" className="flex flex-col gap-6">
      <OverviewCards onAsk={ask} />

      <div ref={box} className="mx-auto flex w-full max-w-[760px] flex-col gap-3 pt-6">
        <Conversation turns={turns} />

        <ul aria-label="Suggested questions" className="flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((s) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => ask(s)}
                className="min-h-9 rounded-full border border-line bg-white/70 px-3.5 text-[13px] text-ink-2 transition hover:border-data/30 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>

        <AI_Prompt
          className="max-w-none py-0"
          models={MODELS}
          defaultModel={MODELS[0].name}
          headerText=""
          commands={COMMANDS}
          placeholder="Ask about your company…"
          draft={draft}
          onSubmit={(value, model, { signal }) => submit(value, model, { signal })}
        />

      </div>
    </section>
  );
}
