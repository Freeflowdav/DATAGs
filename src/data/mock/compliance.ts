/*
  Sample records behind the Compliance KPI. Known: the incorporation date, who the directors are, and that the
  FY 2025-26 accounts are due (highlights.ts). Every other date is made up until MCA filings are connected, so every
  Compliance metric is flagged isSample. The results come from lib/compliance.ts; nothing below is a score.
*/
import { BOARD_RULE, LOAN_FILING } from "@/config/compliance-scoring";
import { days, fmtDay } from "@/lib/day";
import { assessCompliance, inc20aDue, pas3Due, type BoardMeeting, type ComplianceAssessment, type Filing } from "@/lib/compliance";
import type { Change, FindingDTO, HealthTone, MeasureDTO } from "./kpi-api";

const ASSESSED_ON = "2026-11-06";
const PREVIOUSLY = "2026-08-18";
const INCORPORATED = "2021-12-11";
const ALLOTTED = "2026-02-10";
const filed = (on: string) => ({ state: "filed" as const, on });
const fy = (end: number) => `FY ${end - 1}-${String(end).slice(2)}`;

const accounts = (end: number, dueOn: string, record: Filing["record"]): Filing => ({ id: `accounts-${end}`, kind: "accounts", form: "AOC-4", name: "Annual accounts", about: fy(end), fyEnd: end, applies: true, dueOn, record });
const annualReturn = (end: number, dueOn: string, record: Filing["record"]): Filing => ({ id: `return-${end}`, kind: "annual-return", form: "MGT-7A", name: "Annual return", about: fy(end), fyEnd: end, applies: true, dueOn, record });

export const FILINGS: Filing[] = [
  accounts(2026, "2026-10-30", { state: "none" }),
  accounts(2025, "2025-10-30", filed("2025-10-24")),
  accounts(2024, "2024-10-30", filed("2024-11-11")),
  accounts(2023, "2023-10-30", filed("2023-10-30")),
  annualReturn(2026, "2026-11-29", { state: "none" }),
  annualReturn(2025, "2025-11-29", filed("2025-11-20")),
  annualReturn(2024, "2024-11-29", filed("2024-11-27")),
  annualReturn(2023, "2023-11-29", filed("2023-11-18")),
  { id: "allotment", kind: "allotment", form: "PAS-3", name: "Share allotment", about: `Private placement on ${fmtDay(ALLOTTED)}`, applies: true, arisesOn: ALLOTTED, dueOn: pas3Due(ALLOTTED, true), record: filed("2026-03-14") },
  { id: "commencement", kind: "commencement", form: "INC-20A", name: "Start of business", about: "One time, after incorporation", applies: true, arisesOn: INCORPORATED, dueOn: inc20aDue(INCORPORATED), record: filed("2022-05-20") },
  { id: "directors", kind: "directors", form: "DIR-12", name: "Director changes", about: "Appointment, departure or role change", applies: false, reason: "No director has joined, left or changed role", dueOn: null, record: { state: "none" } },
  { id: "loan", kind: "loan", form: LOAN_FILING.form, name: "Loans and charges", about: "When the company borrows or gives security", applies: "unconfirmed", reason: "We’re still confirming which form covers this", dueOn: null, record: { state: "none" } },
];

const BOARD = ["Aditiya Kashyap", "Raghav Shetty"];
export const MEETINGS: BoardMeeting[] = [
  { id: "2023-1", date: "2023-04-14", directors: BOARD, present: BOARD },
  { id: "2023-2", date: "2023-09-21", directors: BOARD, present: ["Aditiya Kashyap"] },
  { id: "2024-1", date: "2024-06-18", directors: BOARD, present: BOARD },
  { id: "2024-2", date: "2024-08-30", directors: BOARD, present: BOARD },
];

export const COMPLIANCE_NOW = assessCompliance(FILINGS, MEETINGS, ASSESSED_ON);
export const COMPLIANCE_BEFORE = assessCompliance(FILINGS, MEETINGS, PREVIOUSLY);

/* ---------------- Results in words, as the API would send them. Never weights, points or a formula. ---------------- */

const health = (score: number | null): MeasureDTO["health"] => {
  if (score === null) return { tone: "not_scored", label: "Not scored" };
  const [tone, label]: [HealthTone, string] =
    score >= 80 ? ["strong", "Strong"] : score >= 60 ? ["healthy", "Healthy"] : score >= 40 ? ["developing", "Developing"] : score >= 20 ? ["weak", "Weak"] : ["critical", "Critical"];
  return { tone, label };
};

export function scoreChange(now: number | null, before: number | null, comparedTo = fmtDay(PREVIOUSLY)): Change | null {
  if (now === null || before === null) return null;
  const by = now - before;
  if (!by) return { direction: "flat", isPositive: null, display: "No change", comparedTo };
  return { direction: by > 0 ? "up" : "down", isPositive: by > 0, display: `${by > 0 ? "+" : "−"}${Math.abs(by)} pts`, comparedTo };
}

const RANK: FindingDTO["tone"][] = ["serious", "missing", "attention", "good"];
const ranked = (list: FindingDTO[]) => [...list].sort((a, b) => RANK.indexOf(a.tone) - RANK.indexOf(b.tone));
const join = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function filingsMeasure(on: ComplianceAssessment, before: ComplianceAssessment | null): MeasureDTO {
  const { score, current } = on.filings;
  const due = current.filter((f) => f.daysLate !== null);
  const onTime = due.filter((f) => f.status === "on_time");
  const findings = current.flatMap((f): FindingDTO[] => {
    const what = `${f.name}${f.form ? ` (${f.form})` : ""}${f.fyEnd ? ` for ${f.about}` : ""}`;
    if (f.status === "overdue") return [{ id: f.id, tone: "serious", text: `${what} not filed. The deadline was ${fmtDay(f.dueOn!)}, ${days(f.daysLate!)} ago.` }];
    if (f.status === "late") return [{ id: f.id, tone: "attention", text: `${what} filed ${days(f.daysLate!)} late.` }];
    if (f.status === "unavailable") return [{ id: f.id, tone: "missing", text: `${what} couldn’t be checked, so it isn’t part of this score.` }];
    return [];
  });
  if (onTime.length) findings.push({ id: "on-time", tone: "good", text: `${join(onTime.map((f) => f.name))} filed on time.` });
  return {
    score,
    health: health(score),
    change: scoreChange(score, before?.filings.score ?? null),
    figure: `${due.filter((f) => f.filedOn).length} of ${due.length} filed`,
    findings: ranked(findings),
    ...(score === null ? { unscored: { reason: "None of your filings could be checked.", next: "We’ll try again on the next run." } } : {}),
  };
}

export function governanceMeasure(on: ComplianceAssessment, before: ComplianceAssessment | null): MeasureDTO {
  const { score, year, missing } = on.governance;
  const base = {
    score,
    health: health(score),
    change: scoreChange(score, before?.governance.score ?? null),
    assumption: `Checked against what we expect of a small company: one board meeting in each half of the calendar year, at least ${BOARD_RULE.minGapDays} days apart, with at least ${BOARD_RULE.minDirectors} directors at each. Meetings come from your annual returns.`,
  };
  if (!year) {
    const reason = missing.length
      ? `We don’t have your ${join(missing)} annual return, which is where your board meetings are recorded.`
      : "No annual return has fallen due yet, and that’s where your board meetings are recorded.";
    const next = missing.length ? "File it with MCA or upload a copy, and Governance is scored on its own." : "Nothing for you to do. Governance is scored after your first one.";
    return { ...base, figure: "Not scored", findings: [{ id: "missing", tone: "missing", text: reason }], unscored: { reason, next } };
  }
  const findings: FindingDTO[] = [];
  const halves = year.halves.flatMap((ok, i) => (ok ? [] : [i ? "July to December" : "January to June"]));
  if (halves.length) findings.push({ id: "meetings", tone: "serious", text: `No board meeting from ${halves.join(" or from ")} ${year.year}.` });
  else if (!year.spacedOut) findings.push({ id: "meetings", tone: "attention", text: `The board met in both halves of ${year.year}, but only ${days(year.gapDays!)} apart. At least ${BOARD_RULE.minGapDays} are expected.` });
  else findings.push({ id: "meetings", tone: "good", text: `The board met in both halves of ${year.year}, ${days(year.gapDays!)} apart.` });
  for (const m of year.meetings) {
    if (!m.quorate) findings.push({ id: m.id, tone: "serious", text: `Only ${m.present.length} of ${m.directors.length} directors attended on ${fmtDay(m.date)}. ${join(m.absent)} ${m.absent.length === 1 ? "was" : "were"} absent.` });
    else if (m.absent.length) findings.push({ id: m.id, tone: "attention", text: `${join(m.absent)} missed the meeting on ${fmtDay(m.date)}. Enough directors were there.` });
  }
  if (year.attendanceMet && year.meetings.every((m) => !m.absent.length)) findings.push({ id: "attendance", tone: "good", text: `Every director attended every meeting in ${year.year}.` });
  return { ...base, figure: `${Number(year.meetingsMet) + Number(year.attendanceMet)} of 2 checks met`, findings: ranked(findings) };
}
