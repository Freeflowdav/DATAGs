/*
  Mock inputs for Talent Pool, run through the skill pipeline (lib/skill-fit.ts) the way the backend will.

    PROFILE    what Samparkisu is and sells → the skills and departments it needs
    FOUNDERS   the two directors on the MCA register, with made-up careers (placeholders, not real records)
    PEOPLE     every employee, with the department they work in and the quarter they joined and left

  Everything Talent Pool shows (founder fit, critical skills, department coverage, hires, who stayed and who left)
  is worked out from these three, so the metrics can't disagree with each other.

  The story they tell: two founders strong in teaching, school sales, operations and finance, with no product or
  engineering background. Product & tech was covered by hires (a developer from Q3 FY23, a tech lead from Q3 FY24);
  both left in FY 2024-25, as did the only marketer, and nobody has joined those departments since.
*/
import type { SeriesPoint } from "./kpi-api";
import {
  blendFounders,
  criticalSkills,
  departmentsFor,
  requirementsFor,
  skillName,
  sourceName,
  formatMonths,
  FULL_MONTHS,
  RELEVANT_MONTHS,
  type DepartmentId,
  type Founder,
  type StartupProfile,
} from "@/lib/skill-fit";

export const PROFILE: StartupProfile = {
  sector: "edtech",
  offerings: ["school-programmes", "online-classes", "teacher-training", "learning-kits", "csr-funded"],
  model: "B2B",
  stage: "early",
};

export const FOUNDERS: (Founder & { departments: DepartmentId[] })[] = [
  {
    id: "ak",
    name: "Aditiya Kashyap",
    role: "CEO",
    departments: ["teaching", "sales"],
    career: [
      { title: "Mathematics teacher", org: "CBSE school, Mysuru", months: 54, skills: ["teaching"] },
      { title: "Curriculum lead", org: "Learning-content company", months: 30, skills: ["teaching", "content"] },
      { title: "School partnerships manager", org: "Edtech company, Bengaluru", months: 36, skills: ["sales", "partnerships"], business: true },
    ],
  },
  {
    id: "rs",
    name: "Raghav Shetty",
    role: "COO",
    departments: ["operations", "finance"],
    career: [
      { title: "Chartered accountant", org: "Audit firm, Bengaluru", months: 40, skills: ["finance"] },
      { title: "Operations manager", org: "Logistics startup", months: 34, skills: ["operations", "people"], business: true },
      { title: "Co-founder", org: "Tutoring marketplace, closed 2020", months: 26, skills: ["operations", "sales", "marketing", "finance"], business: true, founded: true },
    ],
  },
];

/** Quarter ends, FY 2022-23 to FY 2024-25 (April to March). Index 0 is Q1 FY23. */
export const QUARTERS: { period: string; date: string }[] = [22, 23, 24].flatMap((y) => [
  { period: `Q1 FY${y + 1}`, date: `20${y}-06-30` },
  { period: `Q2 FY${y + 1}`, date: `20${y}-09-30` },
  { period: `Q3 FY${y + 1}`, date: `20${y}-12-31` },
  { period: `Q4 FY${y + 1}`, date: `20${y + 1}-03-31` },
]);

/** Employees (founders aren't here). `left` is the quarter they left during; they're gone by its end. */
const PEOPLE: { role: string; dept: DepartmentId; joined: number; left?: number }[] = [
  { role: "Teacher", dept: "teaching", joined: 0, left: 5 },
  { role: "Developer", dept: "product-tech", joined: 2, left: 10 },
  { role: "Teacher", dept: "teaching", joined: 3 },
  { role: "Operations coordinator", dept: "operations", joined: 4 },
  { role: "Teacher", dept: "teaching", joined: 5 },
  { role: "Tech lead", dept: "product-tech", joined: 6, left: 9 },
  { role: "Marketer", dept: "marketing", joined: 6, left: 8 },
  { role: "Teacher", dept: "teaching", joined: 7 },
  { role: "Teacher", dept: "teaching", joined: 8 },
  { role: "Sales executive", dept: "sales", joined: 8 },
  { role: "Teacher", dept: "teaching", joined: 9 },
  { role: "Teacher", dept: "teaching", joined: 9 },
  { role: "Operations coordinator", dept: "operations", joined: 10 },
  { role: "Teacher", dept: "teaching", joined: 11 },
  { role: "Teacher", dept: "teaching", joined: 11 },
  { role: "Sales executive", dept: "sales", joined: 11 },
];

const Q = QUARTERS.length;
const LAST = Q - 1;
const here = (p: (typeof PEOPLE)[number], q: number) => p.joined <= q && (p.left === undefined || p.left > q);
const series = (values: number[]): SeriesPoint[] => QUARTERS.map((q, i) => ({ ...q, value: values[i] }));
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/* ---------- Founder fit and critical skills ---------- */

export const REQUIREMENTS = requirementsFor(PROFILE);
const BLEND = blendFounders(REQUIREMENTS, FOUNDERS);
const CRITICAL = criticalSkills(REQUIREMENTS, FOUNDERS);

const careerSummary = (f: Founder) => {
  const e = BLEND.founders.find((s) => s.founder.id === f.id)!.experience;
  const top = (Object.entries(e.months) as [Parameters<typeof skillName>[0], number][])
    .filter(([s]) => REQUIREMENTS.skills.some((n) => n.skill === s))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([s, m]) => `${formatMonths(m)} ${skillName(s).toLowerCase()}`);
  return [...top, e.foundedBefore ? "founded before" : "first company"].join(" · ");
};

/** Founder fit, as the API returns it: per founder, per needed skill, and the blend. */
export const FOUNDER_FIT = {
  founders: BLEND.founders.map((s) => ({
    id: s.founder.id,
    name: s.founder.name,
    role: s.founder.role,
    summary: careerSummary(s.founder),
    score: s.score,
    foundedBefore: s.experience.foundedBefore > 0,
    // The roles the months come from, with the needed skills each one counted towards.
    career: s.founder.career.map((r) => ({
      title: r.title,
      org: r.org,
      months: r.months,
      counts: [
        ...r.skills.filter((k) => REQUIREMENTS.skills.some((n) => n.skill === k)).map(skillName),
        ...(r.business ? ["Business experience"] : []),
        ...(r.founded ? ["Founded it"] : []),
      ],
    })),
  })),
  skills: REQUIREMENTS.skills.map((n, i) => ({
    id: n.skill,
    name: skillName(n.skill),
    importance: n.importance,
    weightPct: Math.round(n.weight * 100),
    from: n.from,
    months: BLEND.founders.map((s) => s.experience.months[n.skill] ?? 0),
    best: BLEND.best[i].months,
    points: BLEND.skillPoints[i],
    maxPoints: n.weight * 100,
  })),
  business: {
    weightPct: Math.round(REQUIREMENTS.businessWeight * 100),
    months: BLEND.founders.map((s) => s.experience.businessMonths),
    best: BLEND.bestBusinessMonths,
    points: BLEND.businessPoints,
    maxPoints: REQUIREMENTS.businessWeight * 100,
  },
  /** Where the needs come from: the sector and each offering, as named on screen. */
  needsFrom: { sector: sourceName(PROFILE.sector), offerings: PROFILE.offerings.map(sourceName) },
  foundedPoints: BLEND.foundedPoints,
  foundedBy: BLEND.founders.filter((s) => s.experience.foundedBefore > 0).map((s) => s.founder.name),
  blended: BLEND.score,
  fullMonths: FULL_MONTHS,
  relevantMonths: RELEVANT_MONTHS,
};

/** The critical skills and who on the founding team has them. */
export const CRITICAL_SKILLS = CRITICAL.map((c) => ({
  id: c.skill,
  name: skillName(c.skill),
  core: c.importance === 3,
  covered: c.covered,
  by: c.by ? { name: FOUNDERS.find((f) => f.id === c.by!.founderId)!.name, months: c.by.months } : null,
}));
export const CRITICAL_COVERED = CRITICAL_SKILLS.filter((c) => c.covered).length;

/* ---------- Departments ---------- */

const NEEDED_DEPTS = departmentsFor(REQUIREMENTS);

/** Covered at each quarter's end: at least one founder or employee working in it. */
export const DEPARTMENTS = NEEDED_DEPTS.map((d) => {
  const covered = QUARTERS.map((_, q) => FOUNDERS.some((f) => f.departments.includes(d.id)) || PEOPLE.some((p) => p.dept === d.id && here(p, q)));
  const lastChange = covered.findLastIndex((c, q) => q > 0 && c !== covered[q - 1]);
  // Who caused the last change: the first person in, or the last one out.
  const changedBy = lastChange > 0 ? PEOPLE.find((p) => p.dept === d.id && (covered[lastChange] ? p.joined === lastChange : p.left === lastChange)) : undefined;
  return {
    id: d.id,
    name: d.name,
    critical: d.critical,
    cover: d.cover,
    covered,
    /** The quarter it last changed, e.g. "Q3 FY25", for "not covered since". */
    since: lastChange > 0 ? QUARTERS[lastChange].period : null,
    byFounder: FOUNDERS.some((f) => f.departments.includes(d.id)),
    founders: FOUNDERS.filter((f) => f.departments.includes(d.id)).map((f) => f.name),
    /** Everyone the company hired into it, by quarter index. */
    people: PEOPLE.filter((p) => p.dept === d.id).map((p) => ({ role: p.role, joined: p.joined, left: p.left ?? null })),
    lastChange: changedBy && lastChange > 0 ? { index: lastChange, kind: covered[lastChange] ? ("joined" as const) : ("left" as const), role: changedBy.role } : null,
  };
});
export const COVERED_SERIES = series(QUARTERS.map((_, q) => DEPARTMENTS.filter((d) => d.covered[q]).length));

/* ---------- Hiring and retention ---------- */

export const HIRES_SERIES = series(QUARTERS.map((_, q) => PEOPLE.filter((p) => p.joined === q).length));
const fyHires = (fy: number) => PEOPLE.filter((p) => p.joined >= fy * 4 && p.joined < fy * 4 + 4);
export const HIRES_LATEST_YEAR = fyHires(2).length;
export const HIRES_PREVIOUS_YEAR = fyHires(1).length;
export const HIRES_BY_DEPT = NEEDED_DEPTS.map((d) => ({ label: d.name, value: fyHires(2).filter((p) => p.dept === d.id).length }));

/** Per quarter: of the people here at its start, how many stayed through it and how many left during it. */
export const FLOW = QUARTERS.map((qt, q) => {
  const atStart = q === 0 ? 0 : PEOPLE.filter((p) => here(p, q - 1)).length;
  const left = PEOPLE.filter((p) => p.left === q).length;
  return { period: qt.period, date: qt.date, stayed: atStart - left, left };
});

/** Of the people here at the start of fiscal year `fy` (0 = FY23), the share still here at its end. */
function yearRetention(fy: number) {
  const start = fy * 4 - 1;
  const end = fy * 4 + 3;
  const cohort = PEOPLE.filter((p) => here(p, start));
  const stayed = cohort.filter((p) => here(p, end));
  return { start: cohort.length, stayed: stayed.length, rate: pct(stayed.length, cohort.length) };
}
export const RETENTION_LATEST = yearRetention(2);
export const RETENTION_PREVIOUS = yearRetention(1);

/** Team size at the end of the latest quarter, founders included. */
export const TEAM_NOW = PEOPLE.filter((p) => here(p, LAST)).length + FOUNDERS.length;
/** Who left in FY 2024-25, in the order they went. */
export const LEFT_LATEST_YEAR = PEOPLE.filter((p) => p.left !== undefined && p.left >= 8 && p.left < 12).sort((a, b) => a.left! - b.left!);
