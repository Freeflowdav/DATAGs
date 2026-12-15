/*
  The skill pipeline behind Founder fit and Expert density (Talent Pool).

    1 Skills the startup needs   sector + what it sells → skills from the static list, each with an importance
                                 (1 useful, 2 critical, 3 core) and a weight in the score       requirementsFor
    2 Each founder's experience  career history → months of experience per skill, months running a business,
                                 companies founded before                                       experienceOf
    3 Founder fit                each founder scored on their own: the needed skills they bring, their business
                                 experience (its weight depends on the startup), and a reward for having
                                 founded before                                                 scoreFounder
                                 then the founders' scores blended into one                     blendFounders
    4 Expert density             the critical skills (importance 2 or more), and whether at least one founder
                                 has RELEVANT_MONTHS of each                                    criticalSkills

  The skill list is static. Sub-skills (school sales under Sales, say) are a later step, and so are employees:
  only founders' careers are read today.

  The constants below are method settings, not goals: FULL_MONTHS is where more experience stops adding to a
  skill's share of the score, and RELEVANT_MONTHS is how much counts as having a skill at all.
*/

export const SKILLS = [
  { id: "teaching", name: "Teaching & curriculum" },
  { id: "product", name: "Product management" },
  { id: "engineering", name: "Software engineering" },
  { id: "data", name: "Data & analytics" },
  { id: "design", name: "Design" },
  { id: "sales", name: "Sales" },
  { id: "partnerships", name: "Partnerships" },
  { id: "marketing", name: "Marketing & growth" },
  { id: "customer", name: "Customer success" },
  { id: "operations", name: "Operations" },
  { id: "finance", name: "Finance & fundraising" },
  { id: "people", name: "Hiring & people" },
  { id: "regulation", name: "Regulation & compliance" },
  { id: "content", name: "Content production" },
] as const;

export type SkillId = (typeof SKILLS)[number]["id"];
export const skillName = (id: SkillId) => SKILLS.find((s) => s.id === id)?.name ?? id;

/** 1 useful · 2 critical · 3 core. */
export type Importance = 1 | 2 | 3;
type Needs = Partial<Record<SkillId, Importance>>;

/** What a sector needs whatever the product. */
const SECTOR_NEEDS: Record<string, Needs> = {
  edtech: { teaching: 3, product: 2, content: 1 },
  fintech: { engineering: 3, regulation: 3, finance: 2, product: 2 },
  healthtech: { regulation: 3, engineering: 2, product: 2, partnerships: 1 },
  saas: { engineering: 3, product: 3, sales: 2, customer: 2 },
  d2c: { marketing: 3, operations: 3, design: 2, finance: 1 },
};

/** What each kind of offering adds. */
const OFFERING_NEEDS: Record<string, Needs> = {
  "school-programmes": { sales: 3, partnerships: 2, operations: 2, customer: 1 },
  "online-classes": { engineering: 3, product: 2, teaching: 2, marketing: 1 },
  "teacher-training": { teaching: 3 },
  "learning-kits": { operations: 2 },
  "csr-funded": { partnerships: 2, finance: 2 },
  marketplace: { engineering: 2, marketing: 3, operations: 2 },
  "mobile-app": { engineering: 3, design: 2, product: 2 },
};

/** How sectors and offerings are named on screen, for "needed for". */
export const sourceName = (id: string) => SOURCE_NAMES[id] ?? id;
const SOURCE_NAMES: Record<string, string> = {
  edtech: "Edtech",
  fintech: "Fintech",
  healthtech: "Healthtech",
  saas: "SaaS",
  d2c: "D2C",
  "school-programmes": "School programmes",
  "online-classes": "Online classes",
  "teacher-training": "Teacher training",
  "learning-kits": "Learning kits",
  "csr-funded": "CSR funding",
  marketplace: "Marketplace",
  "mobile-app": "Mobile app",
};

export interface StartupProfile {
  sector: keyof typeof SECTOR_NEEDS;
  offerings: (keyof typeof OFFERING_NEEDS)[];
  model: "B2B" | "B2C" | "B2B2C";
  stage: "pre-revenue" | "early" | "growth";
}

export interface SkillNeed {
  skill: SkillId;
  importance: Importance;
  /** Share of the founder score this skill carries (0–1). */
  weight: number;
  /** The sector and offerings that call for it, sector first, as shown on screen. */
  from: string[];
}

export interface Requirements {
  skills: SkillNeed[];
  /** Share of the founder score that business experience carries (0–1), set per startup. */
  businessWeight: number;
}

/**
 * Step 1. A skill's importance is the highest any source gives it. Weights split what's left after business
 * experience in proportion to importance. Business experience weighs more where selling means contracts with
 * organisations (B2B) and once there's revenue to manage.
 */
export function requirementsFor(p: StartupProfile): Requirements {
  const merged: Needs = { ...SECTOR_NEEDS[p.sector] };
  const from: Partial<Record<SkillId, string[]>> = {};
  for (const skill of Object.keys(merged) as SkillId[]) from[skill] = [SOURCE_NAMES[p.sector] ?? p.sector];
  for (const o of p.offerings) {
    for (const [skill, imp] of Object.entries(OFFERING_NEEDS[o]) as [SkillId, Importance][]) {
      merged[skill] = Math.max(merged[skill] ?? 0, imp) as Importance;
      (from[skill] ??= []).push(SOURCE_NAMES[o] ?? o);
    }
  }
  const businessWeight = 0.1 + (p.model === "B2C" ? 0 : 0.05) + (p.stage === "pre-revenue" ? 0 : 0.05);
  const entries = Object.entries(merged) as [SkillId, Importance][];
  const total = entries.reduce((n, [, imp]) => n + imp, 0);
  return {
    businessWeight,
    skills: entries
      .map(([skill, importance]) => ({ skill, importance, weight: ((1 - businessWeight) * importance) / total, from: from[skill] ?? [] }))
      .sort((a, b) => b.importance - a.importance || SKILLS.findIndex((s) => s.id === a.skill) - SKILLS.findIndex((s) => s.id === b.skill)),
  };
}

/** One role in a founder's career, as read from their profile. */
export interface CareerRole {
  title: string;
  /** Kind of organisation, never a name: e.g. "CBSE school, Mysuru". */
  org: string;
  months: number;
  /** Skills the role used. One role can count towards several. */
  skills: SkillId[];
  /** The role ran a team, a budget or a P&L. */
  business?: boolean;
  /** The person founded this organisation. */
  founded?: boolean;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  career: CareerRole[];
}

export interface Experience {
  months: Partial<Record<SkillId, number>>;
  businessMonths: number;
  foundedBefore: number;
}

/** Step 2. Months per skill, summed across roles. */
export function experienceOf(f: Founder): Experience {
  const months: Partial<Record<SkillId, number>> = {};
  let businessMonths = 0;
  let foundedBefore = 0;
  for (const r of f.career) {
    for (const s of r.skills) months[s] = (months[s] ?? 0) + r.months;
    if (r.business) businessMonths += r.months;
    if (r.founded) foundedBefore += 1;
  }
  return { months, businessMonths, foundedBefore };
}

/** Five years: past this, more months in a skill don't add to its share. */
export const FULL_MONTHS = 60;
/** Two years in a skill counts as having it, for Expert density. */
export const RELEVANT_MONTHS = 24;
/** Points added for having founded a company before. */
export const FOUNDED_BEFORE_POINTS = 8;

const depth = (months = 0) => Math.min(1, months / FULL_MONTHS);

export interface FounderScore {
  founder: Founder;
  experience: Experience;
  /** Points from each needed skill (weight × depth × 100), in the order of the requirements. */
  skillPoints: number[];
  businessPoints: number;
  foundedPoints: number;
  score: number;
}

/** Step 3, one founder. */
export function scoreFounder(req: Requirements, f: Founder): FounderScore {
  const experience = experienceOf(f);
  const skillPoints = req.skills.map((n) => n.weight * depth(experience.months[n.skill]) * 100);
  const businessPoints = req.businessWeight * depth(experience.businessMonths) * 100;
  const foundedPoints = experience.foundedBefore > 0 ? FOUNDED_BEFORE_POINTS : 0;
  const total = skillPoints.reduce((a, b) => a + b, 0) + businessPoints + foundedPoints;
  return { founder: f, experience, skillPoints, businessPoints, foundedPoints, score: Math.min(100, Math.round(total)) };
}

export interface BlendedFit {
  founders: FounderScore[];
  /** Per needed skill: the most months any founder has, and who. */
  best: { months: number; by: string | null }[];
  bestBusinessMonths: number;
  skillPoints: number[];
  businessPoints: number;
  foundedPoints: number;
  score: number;
}

/**
 * Step 3, the founding team. Founders cover for each other, so the blend takes each part of the score from the
 * founder strongest in it: a skill counts once, at the deepest experience on the team; business experience
 * likewise; the founded-before points once if anyone has founded before. A solo founder's blend is their own score.
 */
export function blendFounders(req: Requirements, founders: Founder[]): BlendedFit {
  const scored = founders.map((f) => scoreFounder(req, f));
  const best = req.skills.map((n) =>
    scored.reduce<{ months: number; by: string | null }>(
      (acc, s) => ((s.experience.months[n.skill] ?? 0) > acc.months ? { months: s.experience.months[n.skill] ?? 0, by: s.founder.id } : acc),
      { months: 0, by: null },
    ),
  );
  const skillPoints = scored.length ? req.skills.map((_, i) => Math.max(...scored.map((s) => s.skillPoints[i]))) : [];
  const businessPoints = Math.max(0, ...scored.map((s) => s.businessPoints));
  const foundedPoints = Math.max(0, ...scored.map((s) => s.foundedPoints));
  const total = skillPoints.reduce((a, b) => a + b, 0) + businessPoints + foundedPoints;
  return {
    founders: scored,
    best,
    bestBusinessMonths: Math.max(0, ...scored.map((s) => s.experience.businessMonths)),
    skillPoints,
    businessPoints,
    foundedPoints,
    score: Math.min(100, Math.round(total)),
  };
}

export interface CriticalSkill {
  skill: SkillId;
  importance: Importance;
  covered: boolean;
  /** The founder with the most months in it, when anyone has any. */
  by: { founderId: string; months: number } | null;
}

/** Step 4. The critical skills, and whether at least one founder has RELEVANT_MONTHS of each. */
export function criticalSkills(req: Requirements, founders: Founder[]): CriticalSkill[] {
  const exp = founders.map((f) => ({ id: f.id, e: experienceOf(f) }));
  return req.skills
    .filter((n) => n.importance >= 2)
    .map((n) => {
      const top = exp.reduce<{ founderId: string; months: number } | null>((acc, x) => {
        const m = x.e.months[n.skill] ?? 0;
        return m > (acc?.months ?? 0) ? { founderId: x.id, months: m } : acc;
      }, null);
      return { skill: n.skill, importance: n.importance, covered: (top?.months ?? 0) >= RELEVANT_MONTHS, by: top };
    });
}

/*
  Departments, for Role coverage. Each needed skill belongs to one department, so the departments a startup needs
  come from the same requirements, and a department is critical when any of its skills is (importance 2 or more).
  `cover` is how a company could get someone into it when it's empty: shown for a critical department only, and it
  names ways to cover the work, never a number of people to hire.
*/
export const DEPARTMENTS = [
  { id: "teaching", name: "Teaching & curriculum", skills: ["teaching", "content"], cover: "Experienced teachers on contract, or a curriculum lead, could cover it." },
  { id: "product-tech", name: "Product & tech", skills: ["product", "engineering", "data", "design"], cover: "A technical co-founder, a fractional CTO or a contract team could cover it." },
  { id: "sales", name: "Sales & partnerships", skills: ["sales", "partnerships", "customer"], cover: "A founder taking on sales, or a first sales hire, could cover it." },
  { id: "marketing", name: "Marketing", skills: ["marketing"], cover: "A freelancer or an agency could cover it until it needs its own owner." },
  { id: "operations", name: "Operations", skills: ["operations"], cover: "A founder taking it on, or an operations coordinator, could cover it." },
  { id: "finance", name: "Finance & admin", skills: ["finance", "people", "regulation"], cover: "A part-time accountant or an outsourced finance firm could cover it." },
] as const satisfies readonly { id: string; name: string; skills: readonly SkillId[]; cover: string }[];

export type DepartmentId = (typeof DEPARTMENTS)[number]["id"];

/** The departments a startup needs, each with whether it's critical and a way to cover it. */
export function departmentsFor(req: Requirements): { id: DepartmentId; name: string; critical: boolean; cover: string }[] {
  return DEPARTMENTS.flatMap((d) => {
    const needs = req.skills.filter((n) => (d.skills as readonly SkillId[]).includes(n.skill));
    return needs.length ? [{ id: d.id, name: d.name, critical: needs.some((n) => n.importance >= 2), cover: d.cover }] : [];
  });
}

/** "7 yrs", "2.5 yrs", "8 mo": months as people say them. */
export function formatMonths(m: number) {
  if (m <= 0) return "None";
  if (m < 12) return `${m} mo`;
  const yrs = Math.round(m / 6) / 2;
  return `${yrs} ${yrs === 1 ? "yr" : "yrs"}`;
}
