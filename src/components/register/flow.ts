/*
  The registration journey and the state it collects. No backend: state lives in sessionStorage.

    account                                   Work email, then a code (before either phase)
    Verify you're a director   company → director → code
    Set up your company        confirm → business → documents
    then the portal's Ask me page, which shows the first assessment being prepared (lib/first-assessment.ts)
*/
import type { MockCompany, MockDirector } from "@/data/mock/registry";

export const PHASES = [
  {
    id: "verify",
    label: "Verify you’re a director",
    steps: [
      { id: "company", label: "Find your company" },
      { id: "director", label: "Pick your name" },
      { id: "code", label: "Enter the code" },
    ],
  },
  {
    id: "setup",
    label: "Set up your company",
    steps: [
      { id: "confirm", label: "Confirm your company" },
      { id: "business", label: "Business type" },
      { id: "documents", label: "Documents" },
    ],
  },
] as const;

export type Phase = (typeof PHASES)[number];
export type StepId = "account" | Phase["steps"][number]["id"];

export const ORDER: StepId[] = ["account", "company", "director", "code", "confirm", "business", "documents"];
const VERIFY_STEPS: StepId[] = ["company", "director", "code"];

export const BUSINESS_TYPES = [
  { id: "B2B", hint: "To businesses" },
  { id: "B2C", hint: "To consumers" },
  { id: "D2C", hint: "Own brand, direct" },
  { id: "C2C", hint: "Between consumers" },
  { id: "C2B", hint: "Consumers to firms" },
  { id: "B2G", hint: "To government" },
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number]["id"];

export interface DocMeta {
  name: string;
  size: number;
  /** Short format label, e.g. PDF. */
  kind: string;
}

export interface RegState {
  account: { email: string } | null;
  company: MockCompany | null;
  director: MockDirector | null;
  verified: boolean;
  confirmed: boolean;
  business: BusinessType | null;
  consent: boolean;
  deck: DocMeta | null;
  mis: DocMeta | null;
  /** Month (1–12) and year the deck's figures are from. */
  asOf: { month: number | null; year: number | null };
}

export const EMPTY: RegState = {
  account: null,
  company: null,
  director: null,
  verified: false,
  confirmed: false,
  business: null,
  consent: false,
  deck: null,
  mis: null,
  asOf: { month: null, year: null },
};

/** The furthest step this state allows; a deep link past it falls back here. */
export function furthest(s: RegState): StepId {
  if (!s.account) return "account";
  if (!s.company) return "company";
  if (!s.director) return "director";
  if (!s.verified) return "code";
  if (!s.confirmed) return "confirm";
  if (!s.business || !s.consent) return "business";
  return "documents";
}

/** The step to show for a requested one: never past the furthest, and never back into verification once verified. */
export function resolveStep(asked: string | null, s: RegState): StepId {
  const max = furthest(s);
  if (!asked || !ORDER.includes(asked as StepId)) return max;
  const step = asked as StepId;
  if (s.verified && (step === "account" || VERIFY_STEPS.includes(step))) return "confirm";
  return ORDER.indexOf(step) <= ORDER.indexOf(max) ? step : max;
}

export function phaseOf(step: StepId): { phase: Phase; index: number } | null {
  for (const phase of PHASES) {
    const index = phase.steps.findIndex((s) => s.id === step);
    if (index >= 0) return { phase, index };
  }
  return null;
}

const KEY = "datags-register";

export function loadState(): RegState {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<RegState>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function saveState(s: RegState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: progress just isn't kept across reloads */
  }
}

export function clearState() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
