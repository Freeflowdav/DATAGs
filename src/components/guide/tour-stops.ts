/*
  What Dot's tour says, in order: every page a founder uses, with what the page is for and what to pay attention to.

  A stop points at the first match for `target` that is on screen. When a page has no match (the summary cards are
  hidden during a chat, for example) the tour goes on to the next stop. Keep `body` to what the page does and `watch`
  to the one thing worth looking at; neither quotes this company's numbers, so both stay true as they change.
*/
export type Side = "right" | "left" | "above" | "below";

export interface Stop {
  id: string;
  path: string;
  /** CSS selectors, tried in order. */
  target: string[];
  /** Below 1024px, where the card covers more of the page: just the part that `watch` is about. */
  narrow?: string[];
  title: string;
  body: string;
  watch: string;
  sides: Side[];
}

export interface Chapter {
  /** The page's name, on the card and on its step of the progress bar. */
  page: string;
  path: string;
  stops: Omit<Stop, "path">[];
}

/** Beside the target when it is too tall to have the card under it. */
const DOWN: Side[] = ["below", "above", "left"];

export const CHAPTERS: Chapter[] = [
  {
    page: "Ask me",
    path: "/ask-me",
    stops: [
      {
        id: "score",
        target: ['[data-tour="score"]'],
        title: "Where you stand",
        body: "A card each for your finances, your team and your compliance. Tap the question on a card and I’ll explain it.",
        watch: "The amber text. It’s the thing that needs you soonest.",
        sides: ["above", "below"],
      },
      {
        id: "alerts",
        target: ['[data-tour="alerts"]'],
        title: "New filings and alerts",
        body: "The arrow asks MCA whether you have a new filing. The bell lists anything that went wrong. Both are on every page.",
        watch: "The number on the bell. It stays until the problem is fixed.",
        sides: ["below"],
      },
      {
        id: "nav",
        target: ['[data-tour="nav"]', '[data-tour="menu"]'],
        title: "Every page is in this menu",
        body: "We’ll go through them in order. KPIs hold your scores, and the other pages show where the scores come from.",
        watch: "The KPIs. Most weeks they’re the pages to open first.",
        sides: ["right", "below"],
      },
    ],
  },
  {
    page: "Revenue & Financial Health",
    path: "/kpi/rfh",
    stops: [
      {
        id: "rfh-head",
        target: ['[data-tour="kpi-head"]'],
        narrow: ['[data-tour="kpi-figures"]'],
        title: "How your money is doing",
        body: "One score out of 100 for revenue, margins and cash, worked out from your MCA filings.",
        watch: "The change, more than the score. A drop is worth a look even while the status says Healthy.",
        sides: DOWN,
      },
      {
        id: "rfh-breakdown",
        target: ['[data-tour="breakdown"]'],
        narrow: ['[aria-labelledby="extremes-title"]'],
        title: "What makes up the score",
        body: "The dial shows which band you’re in. Below it are your strongest and weakest measures.",
        watch: "The weakest measure. It’s where you have the most room to gain.",
        sides: DOWN,
      },
      {
        id: "rfh-moves",
        target: ["#next-moves"],
        title: "What to do about it",
        body: "Suggested actions, with the biggest effect on your operating income first.",
        watch: "Number 1. Open it to read the reasoning and the figures in your report.",
        sides: DOWN,
      },
      {
        id: "rfh-measure",
        target: ["#metric-ar"],
        title: "How to read a measure",
        body: "Each one shows today’s value, how it changed, its target and a chart of how it got there.",
        watch: "The label under the value. Filed is straight from your filings. Inferred is worked out from them.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Talent Pool",
    path: "/kpi/talent-pool",
    stops: [
      {
        id: "tp-head",
        target: ['[data-tour="kpi-head"]'],
        narrow: ['[data-tour="kpi-figures"]'],
        title: "Whether you have the right team",
        body: "This score covers your founders’ experience, the roles you’ve filled, your hiring and who stays.",
        watch: "“Ahead of”. It compares you with similar companies. The target under your score is a separate goal.",
        sides: DOWN,
      },
      {
        id: "tp-founders",
        target: ["#metric-ff"],
        narrow: ['#metric-ff [data-tour="no-founder"]'],
        title: "Founder fit",
        body: "Compares the founders’ past work with the skills your sector and product need.",
        watch: "Skills that no founder has. Those are the ones to hire or partner for.",
        sides: DOWN,
      },
      {
        id: "tp-roles",
        target: ["#metric-rc"],
        narrow: ['#metric-rc [data-tour="needs-someone"]'],
        title: "Role coverage",
        body: "Lists the departments your company needs, and whether anyone works in each one.",
        watch: "A Critical department under “Needs someone”. Close that gap first.",
        sides: DOWN,
      },
      {
        id: "tp-retention",
        target: ["#metric-ret"],
        narrow: ['#metric-ret [data-tour="who-left"]'],
        title: "Retention",
        body: "Shows who stayed and who left, quarter by quarter.",
        watch: "People leaving close together. Find out why before you hire again.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Metrics",
    path: "/metrics",
    stops: [
      {
        id: "metrics",
        target: ['[data-tour="metrics"]'],
        title: "Look up any measure",
        body: "Every measure from every KPI in one list. Search by name or filter by group, then open a row for its chart.",
        watch: "Rows marked “Not scored”. Your score leaves them out until there’s enough data.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Assessment history",
    path: "/assessments",
    stops: [
      {
        id: "runs-now",
        target: ['[data-tour="runs-now"]'],
        narrow: ['[data-tour="runs-open"]'],
        title: "What’s holding a score back",
        body: "Your latest scores. The bar on top lists any measure we couldn’t score: click it for the reasons.",
        watch: "The links inside it. Each one goes to the document that would fix it.",
        sides: DOWN,
      },
      {
        id: "runs-list",
        target: ['[data-tour="runs-list"]'],
        narrow: ['[data-run="failed"]'],
        title: "Why a score moved",
        body: "Each time a score is recalculated it’s listed here, with what started it. Open a run to see every measure before and after.",
        watch: "Failed runs. Your earlier score is kept, and the row says what went wrong.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Company",
    path: "/company",
    stops: [
      {
        id: "company",
        target: ['[data-tour="company-facts"]'],
        title: "Your company record",
        body: "Your company as MCA has it, with your founders below. It can’t be edited here.",
        watch: "Your industry and who you sell to. Check they still describe the company.",
        sides: DOWN,
      },
      {
        id: "documents",
        target: ["#documents"],
        title: "Keep your documents current",
        body: "Add one pitch deck and one MIS for each financial year. A filing we couldn’t read can be replaced here too.",
        watch: "Amber labels. A missing document can leave a measure without a score.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Report",
    path: "/report",
    stops: [
      {
        id: "report",
        target: ['[data-tour="report-summary"]'],
        title: "The full story, for you and investors",
        body: "Two findings: how far you are above break-even, and whether your deck’s market claims hold up. You can print it or save it as a PDF.",
        watch: "“Start here” under each finding. It’s the first thing to act on.",
        sides: DOWN,
      },
    ],
  },
  {
    page: "Ask me",
    path: "/ask-me",
    stops: [
      {
        id: "composer",
        target: ['[data-tour="composer"]'],
        title: "Ask when something isn’t clear",
        body: "Type any question about your company, such as why a number moved. To see this tour again, open your profile menu.",
        watch: "When I can’t answer, I’ll say what’s missing and where to add it.",
        sides: ["above"],
      },
    ],
  },
];

export const STOPS: (Stop & { chapter: number })[] = CHAPTERS.flatMap((c, chapter) => c.stops.map((s) => ({ ...s, path: c.path, chapter })));
/** Pages the tour visits. Ask me opens and closes it, so it counts once. */
export const PAGE_COUNT = new Set(CHAPTERS.map((c) => c.path)).size;
