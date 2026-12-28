/* The Compliance rules. Scores are checked by comparison, not by exact value, because the weights are provisional. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, assessCompliance, assessFiling, assessGovernance, assessYear, daysBetween, inc20aDue, pas3Due, scoreFilings, type BoardMeeting, type Filing } from "../src/lib/compliance.ts";
import { LOAN_FILING } from "../src/config/compliance-scoring.ts";

const ASOF = "2025-12-31";
const on = (date: string) => ({ state: "filed" as const, on: date });
const accounts = (record: Filing["record"], dueOn = "2025-10-30"): Filing => ({ id: "a", kind: "accounts", form: "AOC-4", name: "Accounts", about: "FY 2024-25", fyEnd: 2025, applies: true, dueOn, record });
const ret = (fyEnd: number, record: Filing["record"], form = "MGT-7A"): Filing => ({ id: `r${fyEnd}`, kind: "annual-return", form, name: "Annual return", about: "", fyEnd, applies: true, dueOn: `${fyEnd}-11-29`, record });
const event = (over: Partial<Filing> = {}): Filing => ({ id: "e", kind: "directors", form: "DIR-12", name: "Director changes", about: "", applies: true, dueOn: "2025-06-30", record: on("2025-06-20"), ...over });
const good = [accounts(on("2025-10-20")), ret(2024, on("2024-11-20")), ret(2025, on("2025-11-20"))];
const D = ["A", "B"];
const meet = (date: string, present = D, directors = D): BoardMeeting => ({ id: date, date, directors, present });
const spaced = [meet("2024-03-01"), meet("2024-09-01")];

test("filing on or before its deadline has no delay", () => {
  for (const day of ["2025-10-20", "2025-10-30"]) {
    const f = assessFiling(accounts(on(day)), ASOF);
    assert.equal(f.status, "on_time");
    assert.equal(f.daysLate, 0);
  }
});
test("late filing counts the days after its deadline", () => {
  const f = assessFiling(accounts(on("2025-11-04")), ASOF);
  assert.deepEqual([f.status, f.daysLate], ["late", 5]);
});
test("unfiled past its deadline is overdue, counted to the assessment date", () => {
  const f = assessFiling(accounts({ state: "none" }), "2025-11-09");
  assert.deepEqual([f.status, f.daysLate], ["overdue", 10]);
});
test("unfiled before its deadline isn't due, and isn't scored", () => {
  assert.equal(assessFiling(accounts({ state: "none" }), "2025-10-30").status, "not_due");
  assert.equal(scoreFilings([accounts({ state: "none" })], "2025-10-30").score, null);
});
test("a filing made after the assessment date doesn't count yet", () => {
  assert.equal(assessFiling(accounts(on("2025-11-20")), "2025-11-09").status, "overdue");
});
test("the longer the delay, the lower the score", () => {
  const score = (day: string) => scoreFilings([accounts(on(day)), ...good.slice(1)], ASOF).score!;
  assert.ok(score("2025-10-30") > score("2025-11-05") && score("2025-11-05") > score("2025-11-15"));
});

test("annual filings always apply, MGT-7 as well as MGT-7A", () => {
  assert.equal(assessFiling({ ...accounts({ state: "none" }), applies: false }, ASOF).status, "overdue");
  assert.equal(assessFiling({ ...ret(2025, { state: "none" }, "MGT-7"), applies: false }, ASOF).status, "overdue");
});
test("an event-based filing counts only when it applies", () => {
  const late = event({ record: on("2025-07-20") });
  assert.ok(scoreFilings([...good, late], ASOF).score! < 100);
  const none = scoreFilings([...good, { ...late, applies: false }], ASOF);
  assert.equal(none.score, 100);
  assert.equal(none.current.find((f) => f.id === "e")!.status, "not_applicable");
  assert.equal(none.current.find((f) => f.id === "e")!.daysLate, null);
});
test("with no event-based filing, the group has no weight", () => {
  const annual = [accounts(on("2025-11-09")), ...good.slice(1)];
  const plain = scoreFilings(annual, ASOF).score;
  assert.equal(scoreFilings([...annual, event({ applies: false })], ASOF).score, plain);
  assert.notEqual(scoreFilings([...annual, event()], ASOF).score, plain);
});
test("an event that hasn't happened yet isn't listed", () => {
  assert.ok(!scoreFilings([...good, event({ arisesOn: "2026-01-05" })], ASOF).current.some((f) => f.id === "e"));
});
test("the loan or charge form is unsettled and never scored", () => {
  assert.equal(LOAN_FILING.form, null);
  const loan = event({ id: "loan", kind: "loan", form: LOAN_FILING.form, record: { state: "none" } });
  const r = scoreFilings([...good, loan], ASOF);
  assert.equal(r.current.find((f) => f.id === "loan")!.status, "unconfirmed");
  assert.equal(r.score, 100);
});
test("a filing that couldn't be checked is left out and marked, never on time", () => {
  const r = scoreFilings([accounts({ state: "unavailable" }), ...good.slice(1)], ASOF);
  assert.equal(r.current[0]!.status, "unavailable");
  assert.equal(r.incomplete, true);
  assert.equal(scoreFilings([accounts({ state: "unavailable" })], ASOF).score, null);
});

test("INC-20A is due 180 days after incorporation", () => {
  assert.equal(inc20aDue("2021-12-11"), "2022-06-09");
  assert.equal(daysBetween("2021-12-11", inc20aDue("2021-12-11")), 180);
});
test("PAS-3 is due in 15 days for a private placement, otherwise 30", () => {
  assert.equal(pas3Due("2026-02-10", true), "2026-02-25");
  assert.equal(pas3Due("2026-02-10", false), "2026-03-12");
  assert.equal(addDays("2024-02-28", 2), "2024-03-01");
});

test("two meetings, one in each half and 90 days apart, meet the rule", () => {
  const y = assessYear(2024, [meet("2024-06-01"), meet("2024-08-30")]);
  assert.deepEqual([y.gapDays, y.meetingsMet], [90, true]);
});
test("under 90 days apart misses the rule", () => {
  const y = assessYear(2024, [meet("2024-06-02"), meet("2024-08-30")]);
  assert.deepEqual([y.gapDays, y.halves, y.meetingsMet], [89, [true, true], false]);
});
test("one meeting, none, or two in the same half miss the rule", () => {
  assert.equal(assessYear(2024, []).meetingsMet, false);
  assert.equal(assessYear(2024, [meet("2024-03-01")]).meetingsMet, false);
  assert.deepEqual(assessYear(2024, [meet("2024-01-05"), meet("2024-06-20")]).halves, [true, false]);
});
test("extra meetings don't break the spacing", () => {
  assert.equal(assessYear(2024, [meet("2024-02-01"), meet("2024-06-20"), meet("2024-07-10"), meet("2024-11-01")]).meetingsMet, true);
});
test("each meeting needs two directors", () => {
  const y = assessYear(2024, [meet("2024-03-01"), meet("2024-09-01", ["A"])]);
  assert.equal(y.attendanceMet, false);
  assert.deepEqual(y.meetings[1]!.absent, ["B"]);
  assert.ok(assessGovernance(good, y.meetings, ASOF).score! < assessGovernance(good, spaced, ASOF).score!);
});
test("with more than two directors, a gap is kept even when enough attended", () => {
  const y = assessYear(2024, [meet("2024-03-01", ["A", "C"], ["A", "B", "C"]), meet("2024-09-01", ["A"], ["A", "B", "C"])]);
  assert.deepEqual([y.meetings[0]!.quorate, y.meetings[0]!.absent], [true, ["B"]]);
  assert.deepEqual([y.meetings[1]!.quorate, y.meetings[1]!.absent], [false, ["B", "C"]]);
});

test("a missing annual return lowers filings and leaves governance unscored", () => {
  for (const record of [{ state: "none" as const }, { state: "unavailable" as const }]) {
    for (const [i, year] of [[2, "FY 2024-25"]] as const) {
      const filings = good.map((f, n) => (n === i ? { ...f, record } : f));
      const r = assessCompliance(filings, spaced, ASOF);
      assert.ok(r.filings.score! < 100);
      assert.equal(r.governance.score, null);
      assert.deepEqual(r.governance.missing, [year]);
    }
  }
});
test("an older year's meetings never stand in for a missing return", () => {
  const filings = [ret(2023, on("2023-11-20")), ret(2024, on("2024-11-20")), ret(2025, { state: "none" })];
  const g = assessGovernance(filings, [meet("2023-03-01"), meet("2023-09-01"), ...spaced], ASOF);
  assert.equal(g.score, null);
  assert.deepEqual(g.years.map((y) => y.year), [2023]);
});
test("a return that isn't due yet isn't missing", () => {
  const g = assessGovernance([...good, ret(2026, { state: "none" })], spaced, ASOF);
  assert.equal(g.year!.year, 2024);
  assert.equal(g.score, 100);
});
test("a new company's first year doesn't need a return from before it existed", () => {
  assert.deepEqual(assessGovernance([ret(2025, on("2025-11-20"))], spaced, ASOF).missing, []);
});
