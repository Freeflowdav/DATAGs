/*
  Settings for the Compliance scores (lib/compliance.ts).

  PROVISIONAL. No weights or formula have been agreed, so these are stand-ins: equal weights, and points lost evenly
  as days late grow. Replace the values here when the real method arrives. Nothing in this file may be shown in the UI.
  The filing rules come from product discussion and haven't been checked by a legal owner.
*/
export const FILING_WEIGHTS = {
  accounts: 1, // AOC-4
  annualReturn: 1, // MGT-7 or MGT-7A
  /** Every applicable event-based filing together. Left out altogether when none applies. */
  events: 1,
};

/** Days late at which a filing earns nothing. */
export const ZERO_AT_DAYS_LATE = 30;

/** What each of the two governance inputs counts for. */
export const GOVERNANCE_WEIGHTS = { meetings: 1, attendance: 1 };
/** Meetings held in both halves of the year but too close together. */
export const SPACING_MISSED_POINTS = 50;

/** One-time INC-20A: days after incorporation. */
export const INC_20A_DAYS = 180;
/** PAS-3: days after allotment. */
export const PAS_3_DAYS = { privatePlacement: 15, other: 30 };

/** The current assumption for a small company, not a rule for every company category. */
export const BOARD_RULE = {
  /** One meeting in each half of the calendar year, at least this many days apart. */
  minGapDays: 90,
  minDirectors: 2,
};

/**
 * UNRESOLVED: which form covers a loan or a charge. DPT-3 and CHG-1 were both raised. While `form` is null the filing
 * is listed as not assessed and never scored.
 */
export const LOAN_FILING: { form: "DPT-3" | "CHG-1" | null } = { form: null };
