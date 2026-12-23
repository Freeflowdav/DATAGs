/*
  Mock "Ask Datags" answers.

  Matches the question against a few topics and answers from the RFH mock data,
  so the Ask me chat feels real before the analyst API exists. Swap
  `askDatags` for a streaming call to the API when it's ready:

    POST /api/ask  { question, kpiId? }  → AskAnswer
*/
import { getCompliance } from "./highlights";
import { getKpiDetail, type MetricDTO } from "./kpi-api";
import { COVERED_SERIES, DEPARTMENTS, RETENTION_LATEST, RETENTION_PREVIOUS } from "./talent";

export interface AskAnswer {
  text: string;
  /** Where to read more, when the answer points at one page. */
  link?: { label: string; to: string };
  /** Set when the question can't be answered: what we'd need. `link` then goes to where it is or can be added. */
  missing?: string;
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

/** `strict` replaces `test` in v2, where a loose match would answer a question nobody asked ("why is the sky blue"). */
const TOPICS: { test: RegExp; strict?: RegExp; answer: () => AskAnswer }[] = [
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
    strict: /score|\bup\b|improv|target|\b80\b/i,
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

/**
 * v2 (4.6): questions we can't answer, tested before the topics above so a near match doesn't answer something else.
 * Each says what is missing and links to the page that has it, or to where it can be uploaded.
 */
const UPLOAD = "/company#documents";
const GAPS: { test: RegExp; answer: () => AskAnswer }[] = [
  // The questions on the Talent Pool and Compliance cards. These two have answers, and come first so that the
  // general team question below doesn't catch them.
  {
    test: /talent pool.*(score|\bup\b|down)|(score|\bup\b|down).*talent pool/i,
    answer: () => {
      const h = getKpiDetail("talent-pool")!.data.headline!;
      const total = DEPARTMENTS.length;
      const empty = DEPARTMENTS.filter((d) => !d.covered[d.covered.length - 1]).map((d) => d.name);
      return {
        text: `Your Talent Pool score is ${h.value.display}${h.value.unit}${h.change ? `, ${h.change.display} on ${h.change.comparedTo}` : ""}. People left and weren’t replaced: staffed departments went from ${COVERED_SERIES[7].value} of ${total} to ${COVERED_SERIES[COVERED_SERIES.length - 1].value} of ${total}, and retention from ${RETENTION_PREVIOUS.rate}% to ${RETENTION_LATEST.rate}%.${empty.length ? ` No one works in ${empty.join(" or ")} today.` : ""}`,
        link: { label: "Open Talent Pool", to: "/kpi/talent-pool" },
      };
    },
  },
  {
    test: /complian|aoc-?4|need to file|filings? (is |are )?(due|pending)/i,
    answer: () => {
      const { due, latest } = getCompliance();
      return {
        text: due.length
          ? `Your ${due.map((f) => `${f.period} ${f.what} (${f.form})`).join(" and ")} ${due.length > 1 || due[0].what.endsWith("s") ? "are" : "is"} still to be filed with MCA. The latest we have is ${latest}. Once it’s filed, check for new filings at the top of this page and your scores will use the new year.`
          : `Nothing is due. Your annual filings are in up to ${latest}.`,
        missing: "A Compliance score. For now I only follow your annual filings.",
        link: { label: "See what’s missing in the report", to: "/report#rfh-financial-gap" },
      };
    },
  },
  {
    test: /runway|cash balance|cash (left|in (the )?bank)|how long .*(cash|money|last)|weak months?/i,
    answer: () => ({
      text: "I can’t work out how long your cash will last yet.",
      missing: "Your closing cash and monthly costs. They’re in your MIS, not in your MCA filings.",
      link: { label: "Upload your MIS", to: UPLOAD },
    }),
  },
  {
    test: /(top|biggest|largest|main) customers?|customer (share|concentration)|concentration/i,
    answer: () => ({
      text: "I can’t tell how much you depend on your biggest customers yet.",
      missing: "Revenue from your top three customers. Filings don’t list it, so it has to come from your MIS.",
      link: { label: "Upload your MIS", to: UPLOAD },
    }),
  },
  {
    test: /by stream|each stream|revenue (split|streams?|mix)|(online classes|kits|teacher training|csr)/i,
    answer: () => ({
      text: "I can’t split your revenue by stream yet.",
      missing: "Monthly revenue for each stream. Your filings only give one total for the year.",
      link: { label: "Upload your MIS", to: UPLOAD },
    }),
  },
  {
    test: /growth on track|fy ?(20)?21|four years/i,
    answer: () => ({
      text: "I can’t score Growth on track yet.",
      missing: "A readable copy of your FY 2021-22 filing. We need four years, and that one couldn’t be read.",
      link: { label: "Upload the FY 2021-22 filing", to: "/company#filing-fy2122" },
    }),
  },
  {
    test: /founders?|team|hiring|hire|staff|employees?|retention|talent/i,
    answer: () => ({
      text: "I can’t go into your team here yet. I can only explain your Talent Pool score as a whole.",
      missing: "Your team scores in this chat. You can read founder fit, hiring and retention on the Talent Pool page.",
      link: { label: "Open Talent Pool", to: "/kpi/talent-pool" },
    }),
  },
  {
    test: /deck|\btam\b|\bsam\b|\bsom\b|market size|valuation/i,
    answer: () => ({
      text: "I can’t answer questions about your pitch deck or its market size here yet.",
      missing: "Your deck’s claims in this chat. The report checks each one against our data.",
      link: { label: "Open the claims in the report", to: "/report#rfh-claims" },
    }),
  },
];

const CANT_ANSWER = (): AskAnswer => ({
  text: "I can’t answer that from what I have.",
  missing: "Anything outside your MCA filings, your scores and how you compare with similar companies. The Metrics page lists everything I can explain.",
  link: { label: "See your metrics", to: "/metrics" },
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

export async function askDatags(question: string, signal: AbortSignal, { gaps = false } = {}): Promise<AskAnswer> {
  await wait(1400, signal);
  if (gaps) return (GAPS.find((t) => t.test.test(question)) ?? TOPICS.find((t) => (t.strict ?? t.test).test(question)))?.answer() ?? CANT_ANSWER();
  return (TOPICS.find((t) => t.test.test(question))?.answer ?? FALLBACK)();
}
