/* What the Compliance screens say, rendered through Vite so the "@/" imports and TSX work without a test framework. */
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

let vite: ViteDevServer;
let ui: typeof import("../src/components/datags/kpi/compliance-records");
let data: typeof import("../src/data/mock/compliance");
let api: typeof import("../src/data/mock/kpi-api");
let runs: typeof import("../src/data/assessment-runs");
let lib: typeof import("../src/lib/compliance");
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true }, cacheDir: join(tmpdir(), "datags-tests-vite"), ssr: { noExternal: ["react-router-dom", "react-router"], resolve: { conditions: ["module-sync", "module", "import", "node", "development"] } } });
  const load = (p: string) => vite.ssrLoadModule(p) as Promise<never>;
  ui = await load("/src/components/datags/kpi/compliance-records.tsx");
  data = await load("/src/data/mock/compliance.ts");
  api = await load("/src/data/mock/kpi-api.ts");
  runs = await load("/src/data/assessment-runs.ts");
  lib = await load("/src/lib/compliance.ts");
});
after(() => vite.close());

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const page = () => {
  const groups = api.getKpiDetail("compliance")!.data.metricGroups;
  return groups
    .map((g) => renderToStaticMarkup(createElement(ui.MeasureCard, { name: g.name, measure: g.measure! })) + g.metrics.map((m) => `${m.definition} ${renderToStaticMarkup(createElement(ui.ComplianceRecords, { records: m.records! }))}`).join(""))
    .join("");
};

test("two measures are scored and the four metrics inside them aren't", () => {
  const groups = api.getKpiDetail("compliance")!.data.metricGroups;
  assert.deepEqual(groups.map((g) => [g.name, g.metrics.length]), [["Statutory filings", 2], ["Governance", 2]]);
  for (const g of groups) {
    assert.ok(g.measure!.score! >= 0 && g.measure!.score! <= 100);
    assert.ok(g.metrics.every((m) => m.score === null && m.partOf === g.name));
  }
});
test("an overdue filing is flagged with the serious colour and its delay", () => {
  const html = page();
  assert.match(html, /data-filing="overdue"[\s\S]*?text-neg[\s\S]*?Not filed, 7 days overdue/);
  assert.match(text(html), /Annual accounts \(AOC-4\) for FY 2025-26 not filed/);
});
test("filings that don't apply or aren't settled never read as filed", () => {
  const html = page();
  for (const status of ["not_applicable", "unconfirmed", "not_due"]) {
    const row = html.split(`data-filing="${status}"`)[1]!.split(/<\/li>|data-filing=/)[0]!;
    assert.doesNotMatch(row, /Filed|text-pos/);
  }
  assert.doesNotMatch(text(html), /DPT-3|CHG-1/);
});
test("nothing on the page gives away weights, points or a formula", () => {
  assert.doesNotMatch(text(page()), /weight|formula|average|percentile|points? (each|for|per)|out of 3|×|÷/i);
});
test("no filing or meeting is recorded twice, and each form is named once in a list", () => {
  const { filings, governance } = data.COMPLIANCE_NOW;
  const unique = (xs: string[]) => assert.equal(new Set(xs).size, xs.length);
  unique(data.FILINGS.map((f) => `${f.kind}|${f.about}`));
  unique(data.MEETINGS.map((m) => m.date));
  for (const [view, list] of [["status", filings.current], ["timing", filings.history]] as const) {
    const html = renderToStaticMarkup(createElement(ui.ComplianceRecords, { records: { view, filings: list } }));
    unique([...html.matchAll(/<h4[^>]*>(.*?)<\/h4>/g)].map((m) => m[1]!));
    assert.equal(html.match(/data-filing=/g)!.length, list.length);
  }
  assert.equal(governance.years.length, 2);
});
test("the delay graph marks every filing the right number of days from its deadline", () => {
  const { history } = data.COMPLIANCE_NOW.filings;
  const html = renderToStaticMarkup(createElement(ui.ComplianceRecords, { records: { view: "timing", filings: history } }));
  const marks = [...html.matchAll(/data-filing="(\w+)"[\s\S]*?data-delay="(-?\d+)"/g)].map((m) => [m[1], Number(m[2])] as const);
  assert.equal(marks.length, history.length);
  assert.ok(marks.every(([status, at]) => (status === "on_time" ? at <= 0 : at > 0)));
  assert.deepEqual(marks.filter(([status]) => status !== "on_time").map(([, at]) => at).sort((a, b) => a - b), [7, 12, 17]);
});
test("the board heat map has every day of each year, its meetings and the days between them", () => {
  const { years } = data.COMPLIANCE_NOW.governance;
  for (const y of years) {
    const html = renderToStaticMarkup(createElement(ui.MeetingYears, { years: [y], minGapDays: 90, start: "heat" }));
    const count = (heat: string) => html.split(`data-heat="${heat}"`).length - 1;
    assert.equal(html.match(/data-heat=/g)!.length, y.year % 4 === 0 ? 366 : 365);
    assert.equal(count("full") + count("partial"), y.meetings.length);
    assert.equal(count("partial"), y.meetings.filter((m) => m.absent.length).length);
    assert.equal(count("between"), y.gapDays! - 1);
  }
});
test("the dates view puts every meeting in its quarter, and says what a year that fell short needed", () => {
  const quarters = (y: import("../src/lib/compliance").BoardYear) => {
    const html = renderToStaticMarkup(createElement(ui.ComplianceRecords, { records: { view: "meetings", years: [y], minGapDays: 90 } }));
    const cells = html.split('data-quarter="').slice(1).map((c) => [c.slice(0, 2), [...c.matchAll(/data-meeting="([\d-]+)"/g)].map((m) => m[1])]);
    return { cells, words: text(html) };
  };
  const [y2024, y2023] = data.COMPLIANCE_NOW.governance.years.map(quarters);
  assert.deepEqual(y2024!.cells, [["Q1", []], ["Q2", ["2024-06-18"]], ["Q3", ["2024-08-30"]], ["Q4", []]]);
  assert.match(y2024!.words, /73 days apart, at least 90 expected/);
  assert.match(y2024!.words, /on or after 16 Sep 2024/);
  assert.match(y2023!.words, /160 days apart/);
  assert.match(y2023!.words, /1 of 2 directors/);
  assert.doesNotMatch(y2023!.words, /on or after/);
  const none = quarters(lib.assessYear(2022, []));
  assert.match(none.words, /0 meetings/);
  assert.match(none.words, /Needs a meeting in each half/);
  const edges = quarters(lib.assessYear(2022, ["2022-03-31", "2022-04-01", "2022-09-30", "2022-10-01"].map((date) => ({ id: date, date, directors: ["A", "B"], present: ["A", "B"] }))));
  assert.deepEqual(edges.cells.map(([, d]) => d!.length), [1, 1, 1, 1]);
});
test("the card shows each metric as a tile that opens the details, not the records themselves", () => {
  for (const g of api.getKpiDetail("compliance")!.data.metricGroups) {
    const html = renderToStaticMarkup(createElement(ui.MeasureCard, { name: g.name, measure: g.measure!, metrics: g.metrics }));
    assert.equal(html.match(/View details/g)!.length, 2);
    assert.doesNotMatch(html, /data-filing=/);
  }
});
test("a missing annual return shows in both measures", () => {
  const filings = data.FILINGS.map((f) => (f.id === "return-2025" ? { ...f, record: { state: "unavailable" as const } } : f));
  const r = lib.assessCompliance(filings, data.MEETINGS, "2026-11-06");
  const f = data.filingsMeasure(r, null);
  const g = data.governanceMeasure(r, null);
  assert.match(f.findings.map((x) => x.text).join(" "), /Annual return \(MGT-7A\) for FY 2024-25 not filed/);
  const html = text(renderToStaticMarkup(createElement(ui.MeasureCard, { name: "Governance", measure: g })));
  assert.match(html, /Not scored/);
  assert.match(html, /We don’t have your FY 2024-25 annual return/);
});
test("Assessment history has both measures, what changed and why", () => {
  const run = runs.RUNS.find((r) => r.id === "run-11")!;
  const { scoreBefore, measures } = runs.changesFor(run);
  assert.deepEqual(measures.map((m) => m.name), ["Statutory filings", "Governance"]);
  assert.equal(run.score, api.getKpiDetail("compliance")!.data.headline!.value.raw);
  assert.equal(scoreBefore, data.COMPLIANCE_BEFORE.score);
  assert.match(measures[0]!.why!, /AOC-4/);
  assert.equal(runs.measureAnchor("compliance", "filings"), "group-filings");
});
