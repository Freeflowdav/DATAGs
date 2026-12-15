/*
  Mock "Ask Datags" answers.

  Matches the question against a few topics and answers from the RFH mock data,
  so the Ask me chat feels real before the analyst API exists. Swap
  `askDatags` for a streaming call to the API when it's ready:

    POST /api/ask  { question, kpiId? }  → AskAnswer
*/
import { getKpiDetail, type MetricDTO } from "./kpi-api";

export interface AskAnswer {
  text: string;
  /** Where to read more, when the answer points at one page. */
  link?: { label: string; to: string };
}

function rfh() {
  return getKpiDetail("rfh")!.data;
}

function allMetrics(): MetricDTO[] {
  return rfh().metricGroups.flatMap((g) => g.metrics);
}

function metric(id: string) {
  return allMetrics().find((m) => m.id === id)!;
}

const TOPICS: { test: RegExp; answer: () => AskAnswer }[] = [
  {
    test: /cash conversion|ccc|days|collect|invoice|working capital/i,
    answer: () => {
      const m = metric("ccc");
      return {
        text: `Cash conversion is ${m.value.display}, down 8 days on ${m.change?.comparedTo}. The target is ${m.target?.display}. Getting there mostly means collecting invoices faster: shorter payment terms for new schools and a reminder at day 15 would close most of the gap.`,
        link: { label: "Open Cash conversion", to: "/kpi/rfh/metrics/ccc" },
      };
    },
  },
  {
    test: /revenue|sales|grow/i,
    answer: () => {
      const m = metric("ar");
      return {
        text: `Adjusted revenue is ${m.value.display}, ${m.change?.display} on ${m.change?.comparedTo}. Most of the rise came in the second half of the year. Growth on track can’t be scored yet: it needs four years of filings, so uploading FY 2021-22 would unlock it.`,
        link: { label: "Open Adjusted revenue", to: "/kpi/rfh/metrics/ar" },
      };
    },
  },
  {
    test: /peer|compare|similar|ahead|rank|benchmark/i,
    answer: () => {
      const d = rfh();
      return {
        text: `You’re ahead of ${Math.round(d.peers.aheadOfShare * 100)}% of ${d.peers.groupSize} similar companies on Revenue & Financial Health. Margins and burn are where you lead most; cash conversion is closest to the group average.`,
        link: { label: "Open Revenue & Financial Health", to: "/kpi/rfh" },
      };
    },
  },
  {
    test: /margin|profit|ebitda|burn|cost/i,
    answer: () => {
      const gm = metric("gm");
      const burn = metric("burn");
      return {
        text: `Margins are ${gm.value.display}, above the ${gm.target?.display} target, though ${gm.change?.display} on last year. Burn is ${burn.value.display.toLowerCase()}: EBITDA turned positive and grew each quarter of FY 2024-25.`,
        link: { label: "Open Profitability", to: "/kpi/rfh#group-profitability" },
      };
    },
  },
  {
    test: /fix|first|priorit|next|focus|should i/i,
    answer: () => ({
      text: "Start with cash conversion: at 41 days it’s your lowest-scoring metric, and getting under 30 days adds the most points. Next, upload your FY 2021-22 filing; it unlocks Growth on track, which isn’t scored yet. Customer concentration needs your top-customer share from your MIS.",
      link: { label: "See the financial gap in the report", to: "/report#rfh-financial-gap" },
    }),
  },
  {
    test: /score|why|\bup\b|change|improv|target|80/i,
    answer: () => {
      const h = rfh().headline!;
      return {
        text: `Your score is ${h.value.display}${h.value.unit}${h.change ? `, ${h.change.display} on ${h.change.comparedTo}` : ""}, rated ${h.health.label}. The jump came from revenue (${metric("ar").change?.display}) and turning cash-positive. ${h.target.value - (h.value.raw ?? 0)} more points takes you to Strong (${h.target.value}); cash conversion is the quickest lever.`,
        link: { label: "See the score breakdown", to: "/kpi/rfh" },
      };
    },
  },
];

const FALLBACK = (): AskAnswer => ({
  text: "I can answer questions about your Revenue & Financial Health score, its metrics and how you compare with similar companies. Try asking why your score changed, or how to improve cash conversion.",
});

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new DOMException("Stopped", "AbortError"));
      },
      { once: true },
    );
  });

export async function askDatags(question: string, signal: AbortSignal): Promise<AskAnswer> {
  await wait(1400, signal);
  return (TOPICS.find((t) => t.test.test(question))?.answer ?? FALLBACK)();
}
