/*
  Mock for the top of Ask me: the line under the greeting, and which annual filings are due.

  Proposed routes, neither exists yet:

    GET /api/highlights → { data: HighlightDTO[] }
      What matters most about the company right now, in words, at most two and most important first. The backend
      ranks across every KPI, not only finance: the biggest mover (the KPI or measure that changed most) and the
      most significant event (a filing due, a new filing read, a director or shareholding change).

    GET /api/compliance → ComplianceDTO
      Which annual filings are due. The Compliance KPI (compliance.ts) and Ask me's answer both read it. Its score and
      measures are in the KPI response, like any other KPI.

  The highlight texts are placeholders. They are kept general on purpose, and agree with the sample scores
  (Revenue & Financial Health up, Talent Pool down by less) and with the latest filing in the report (FY 2024-25).
*/
export interface HighlightDTO {
  kind: "mover" | "event";
  /** good: green. attention: amber, something to act on. */
  tone: "good" | "attention";
  /** Movers only: which way it went. */
  direction?: "up" | "down";
  /** One full sentence, shown as it is. */
  text: string;
}

export interface ComplianceDTO {
  name: string;
  /** Annual filings MCA doesn't have yet, oldest first. */
  due: { form: string; what: string; period: string }[];
  /** The latest year filed. */
  latest: string;
}

const HIGHLIGHTS: HighlightDTO[] = [
  { kind: "mover", tone: "good", direction: "up", text: "Your scores are up overall." },
  { kind: "event", tone: "attention", text: "Your FY 2025-26 accounts are still due." },
];

const COMPLIANCE: ComplianceDTO = {
  name: "Compliance",
  due: [{ form: "AOC-4", what: "accounts", period: "FY 2025-26" }],
  latest: "FY 2024-25",
};

/* ---------------- Accessors (swap for fetch calls) ---------------- */

export function getHighlights(): HighlightDTO[] {
  return HIGHLIGHTS;
}

export function getCompliance(): ComplianceDTO {
  return COMPLIANCE;
}
