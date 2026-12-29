/*
  What Flowmate's tour says, in order: it opens each page, says in one line what the page is for, and goes on. One stop a
  page, and no detail about what is on it.

  A stop lights the first match for `target` that is on screen. When a page has no match the tour goes on to the next
  stop. `body` doesn't quote this company's numbers, so it stays true as they change.
*/
export interface Stop {
  /** The page's name, as in the menu. */
  page: string;
  path: string;
  /** A CSS selector: the part of the page that shows best what it is about. */
  target: string;
  body: string;
}

export const STOPS: Stop[] = [
  {
    page: "Revenue & Financial Health",
    path: "/kpi/rfh",
    target: '[data-tour="kpi-head"]',
    body: "How your money is doing: revenue, margins and cash in one score.",
  },
  {
    page: "Talent Pool",
    path: "/kpi/talent-pool",
    target: '[data-tour="kpi-head"]',
    body: "Whether you have the right team: founders, roles, hiring and who stays.",
  },
  {
    page: "Compliance",
    path: "/kpi/compliance",
    target: '[data-tour="kpi-head"]',
    body: "Whether your filings and board meetings are up to date.",
  },
  {
    page: "Metrics",
    path: "/metrics",
    target: '[data-tour="metrics"]',
    body: "Every measure from every KPI, in one list you can search.",
  },
  {
    page: "Report",
    path: "/report",
    target: '[data-tour="report-summary"]',
    body: "The full story, ready to print or share with investors.",
  },
  {
    page: "Assessment history",
    path: "/assessments",
    target: '[data-tour="runs-now"]',
    body: "Every time your scores were worked out, and what changed.",
  },
];
