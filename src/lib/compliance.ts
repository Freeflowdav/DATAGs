/*
  Compliance: from filings and board meetings to two scores, Statutory filings and Governance.

    1 Each filing      does it apply, was it due, and how many days late is it on the assessment date   assessFiling
    2 Filings score    the latest accounts, the latest annual return, and the event-based filings       scoreFilings
    3 Governance       board meetings and who attended, for the latest calendar year whose annual
                       returns were due                                                                 assessGovernance

  The annual return (MGT-7 or MGT-7A) is the source for board meetings. When one is missing past its deadline it counts
  as overdue in 2 and leaves 3 unscored, both from the same record. Dates are ISO days. Weights: config/compliance-scoring.ts.
*/
import {
  BOARD_RULE,
  FILING_WEIGHTS,
  GOVERNANCE_WEIGHTS,
  INC_20A_DAYS,
  PAS_3_DAYS,
  SPACING_MISSED_POINTS,
  ZERO_AT_DAYS_LATE,
} from "../config/compliance-scoring.ts";

const DAY = 86_400_000;
const at = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const daysBetween = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY);
export const addDays = (iso: string, days: number) => new Date(at(iso) + days * DAY).toISOString().slice(0, 10);

export const inc20aDue = (incorporatedOn: string) => addDays(incorporatedOn, INC_20A_DAYS);
export const pas3Due = (allottedOn: string, privatePlacement: boolean) =>
  addDays(allottedOn, privatePlacement ? PAS_3_DAYS.privatePlacement : PAS_3_DAYS.other);

/* ---------- 1 Filings ---------- */

export type FilingKind = "accounts" | "annual-return" | "directors" | "commencement" | "allotment" | "loan";
const ANNUAL: FilingKind[] = ["accounts", "annual-return"];

export interface Filing {
  id: string;
  kind: FilingKind;
  /** Null while it isn't settled which form applies. */
  form: string | null;
  name: string;
  /** The year or event it's for. */
  about: string;
  /** Annual returns: the year the fiscal year ends in, 2025 for FY 2024-25. */
  fyEnd?: number;
  /** Annual filings always apply, whatever this says. */
  applies: boolean | "unconfirmed";
  /** Why it doesn't apply, or what still has to be settled. */
  reason?: string;
  /** When it became due to be filed, for an event. Before this day it isn't listed. */
  arisesOn?: string;
  dueOn: string | null;
  /** "none": checked, and not filed. "unavailable": the source couldn't be checked. */
  record: { state: "filed"; on: string } | { state: "none" } | { state: "unavailable" };
}

export type FilingStatus = "on_time" | "late" | "overdue" | "not_due" | "not_applicable" | "unconfirmed" | "unavailable";

export interface AssessedFiling extends Omit<Filing, "record"> {
  status: FilingStatus;
  filedOn: string | null;
  /** 0 when on time; null when there's nothing to measure. */
  daysLate: number | null;
}

export function assessFiling({ record, ...f }: Filing, asOf: string): AssessedFiling {
  const as = (status: FilingStatus, filedOn: string | null = null, daysLate: number | null = null): AssessedFiling => ({ ...f, status, filedOn, daysLate });
  if (!ANNUAL.includes(f.kind)) {
    if (f.applies === "unconfirmed" || (f.applies && !f.form)) return as("unconfirmed");
    if (!f.applies) return as("not_applicable");
  }
  if (!f.dueOn) return as("unavailable");
  if (record.state === "filed" && record.on <= asOf) {
    const late = Math.max(0, daysBetween(f.dueOn, record.on));
    return as(late ? "late" : "on_time", record.on, late);
  }
  if (asOf <= f.dueOn) return as("not_due");
  // An annual return we don't have counts as not filed; any other filing we couldn't check is left out and said so.
  if (record.state === "unavailable" && f.kind !== "annual-return") return as("unavailable");
  return as("overdue", null, daysBetween(f.dueOn, asOf));
}

export const isDue = (f: AssessedFiling) => f.daysLate !== null;
const latest = (list: AssessedFiling[]) => [...list].sort((a, b) => (b.dueOn ?? "").localeCompare(a.dueOn ?? ""))[0];

export interface FilingsAssessment {
  /** Null when nothing due could be checked. */
  score: number | null;
  /** The filings the score is about, with the ones not due, not applicable or not assessed yet. */
  current: AssessedFiling[];
  /** Every filing that has fallen due, newest first. */
  history: AssessedFiling[];
  /** A filing that applies couldn't be checked, so the score rests on the others. */
  incomplete: boolean;
}

const pointsFor = (f: AssessedFiling) => Math.max(0, 100 * (1 - f.daysLate! / ZERO_AT_DAYS_LATE));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

function weighted(parts: { weight: number; points: number }[]) {
  const total = parts.reduce((n, p) => n + p.weight, 0);
  return total ? Math.round(parts.reduce((n, p) => n + p.points * p.weight, 0) / total) : null;
}

export function scoreFilings(filings: Filing[], asOf: string): FilingsAssessment {
  const all = filings.filter((f) => !f.arisesOn || f.arisesOn <= asOf).map((f) => assessFiling(f, asOf));
  const annual = (kind: FilingKind) => {
    const mine = all.filter((f) => f.kind === kind);
    return { last: latest(mine.filter((f) => f.status !== "not_due")), next: latest(mine.filter((f) => f.status === "not_due")) };
  };
  const accounts = annual("accounts");
  const annualReturn = annual("annual-return");
  const events = all.filter((f) => !ANNUAL.includes(f.kind));
  const eventsDue = events.filter(isDue);

  const parts: { weight: number; points: number }[] = [];
  if (accounts.last && isDue(accounts.last)) parts.push({ weight: FILING_WEIGHTS.accounts, points: pointsFor(accounts.last) });
  if (annualReturn.last && isDue(annualReturn.last)) parts.push({ weight: FILING_WEIGHTS.annualReturn, points: pointsFor(annualReturn.last) });
  if (eventsDue.length) parts.push({ weight: FILING_WEIGHTS.events, points: mean(eventsDue.map(pointsFor)) });

  const current = [accounts.last, annualReturn.last, ...events, accounts.next, annualReturn.next].filter((f): f is AssessedFiling => !!f);
  return {
    score: weighted(parts),
    current,
    history: all.filter(isDue).sort((a, b) => b.dueOn!.localeCompare(a.dueOn!)),
    incomplete: current.some((f) => f.status === "unavailable"),
  };
}

/* ---------- 3 Governance ---------- */

export interface BoardMeeting {
  id: string;
  date: string;
  /** Everyone who was a director that day. */
  directors: string[];
  present: string[];
}

export interface AssessedMeeting extends BoardMeeting {
  half: 1 | 2;
  absent: string[];
  /** Enough directors attended. */
  quorate: boolean;
}

export interface BoardYear {
  year: number;
  meetings: AssessedMeeting[];
  /** A meeting in each half. Null where there wasn't one. */
  halves: [boolean, boolean];
  /** The widest gap between a first-half and a second-half meeting. Null without one of each. */
  gapDays: number | null;
  spacedOut: boolean;
  meetingsMet: boolean;
  /** Every meeting had enough directors. False when none was held. */
  attendanceMet: boolean;
}

export function assessYear(year: number, meetings: BoardMeeting[]): BoardYear {
  const held = meetings
    .filter((m) => m.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m): AssessedMeeting => {
      const present = m.directors.filter((d) => m.present.includes(d));
      return { ...m, present, half: Number(m.date.slice(5, 7)) <= 6 ? 1 : 2, absent: m.directors.filter((d) => !m.present.includes(d)), quorate: present.length >= BOARD_RULE.minDirectors };
    });
  const first = held.filter((m) => m.half === 1);
  const second = held.filter((m) => m.half === 2);
  // Meetings are in date order, so the widest gap is from the first of one half to the last of the other.
  const gapDays = first.length && second.length ? daysBetween(first[0]!.date, second[second.length - 1]!.date) : null;
  const spacedOut = gapDays !== null && gapDays >= BOARD_RULE.minGapDays;
  return {
    year,
    meetings: held,
    halves: [first.length > 0, second.length > 0],
    gapDays,
    spacedOut,
    meetingsMet: spacedOut,
    attendanceMet: held.length > 0 && held.every((m) => m.quorate),
  };
}

export interface GovernanceAssessment {
  score: number | null;
  /** The year scored. Null when it can't be. */
  year: BoardYear | null;
  /** The year scored, then earlier years whose returns we also have. */
  years: BoardYear[];
  /** The annual returns that are missing, as "FY 2024-25", when that's why there is no score. */
  missing: string[];
}

export const fyLabel = (end: number) => `FY ${end - 1}-${String(end).slice(2)}`;

export function assessGovernance(filings: Filing[], meetings: BoardMeeting[], asOf: string): GovernanceAssessment {
  const returns = new Map(filings.filter((f) => f.kind === "annual-return" && f.fyEnd).map((f) => [f.fyEnd!, assessFiling(f, asOf)]));
  // January to March of a calendar year sit in one fiscal year's return, the rest in the next one's.
  const covering = (year: number) => [year, year + 1];
  const have = (fy: number) => !!returns.get(fy)?.filedOn;
  const ends = [...returns.values()].filter(isDue).map((f) => f.fyEnd!);
  if (!ends.length) return { score: null, year: null, years: [], missing: [] };

  // The latest year whose last return has fallen due, filed or not: an older year never stands in for a missing one.
  const target = Math.max(...ends) - 1;
  const years = [...new Set(ends)]
    .map((end) => end - 1)
    .sort((a, b) => b - a)
    .filter((y) => y === target || covering(y).every(have))
    .map((y) => assessYear(y, meetings));
  // Years before the first return we expect (the company didn't exist yet) aren't missing.
  const firstExpected = Math.min(...returns.keys());
  const missing = covering(target).filter((fy) => fy >= firstExpected && !have(fy)).map(fyLabel);
  if (missing.length) return { score: null, year: null, years: years.filter((y) => y.year !== target), missing };

  const year = years[0]!;
  const meetingPoints = year.spacedOut ? 100 : year.gapDays !== null ? SPACING_MISSED_POINTS : 0;
  const attendancePoints = year.meetings.length ? (100 * year.meetings.filter((m) => m.quorate).length) / year.meetings.length : 0;
  return {
    score: weighted([
      { weight: GOVERNANCE_WEIGHTS.meetings, points: meetingPoints },
      { weight: GOVERNANCE_WEIGHTS.attendance, points: attendancePoints },
    ]),
    year,
    years,
    missing: [],
  };
}

/* ---------- Both ---------- */

export function assessCompliance(filings: Filing[], meetings: BoardMeeting[], asOf: string) {
  const f = scoreFilings(filings, asOf);
  const g = assessGovernance(filings, meetings, asOf);
  const scores = [f.score, g.score].filter((s): s is number => s !== null);
  return { asOf, filings: f, governance: g, score: scores.length ? Math.round(mean(scores)) : null };
}
export type ComplianceAssessment = ReturnType<typeof assessCompliance>;
