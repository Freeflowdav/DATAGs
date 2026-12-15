/* Helpers the KPI and report charts share that aren't components (kept apart so the chart files stay hot-reloadable). */
import type { ClaimAnalysisDTO, ClaimCheckDTO, ClaimType, ClaimVerdict, DeckClaimDTO } from "@/data/mock/kpi-api";
import { FLAGGED, VERDICT_ORDER, primaryCheck } from "@/data/mock/claims";
import { EASE } from "../report/financial-gap/motion";

/** A mark that pops in once its chart scrolls into view (straight away with reduced motion). */
export const pop = (drawn: boolean, instant: boolean, delay: number) => ({
  initial: { opacity: 0, scale: 0.4 },
  animate: drawn ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 },
  transition: instant ? { duration: 0 } : { duration: 0.35, ease: EASE, delay },
});

/* ---------- Market claims (the RFH report's section 02): claims grouped by outcome ---------- */

/** Off the data (a flag), fits, compared with no limit tested, or couldn't be checked at all. */
export type Outcome = "off" | "fits" | "untested" | "gap";
/** A claim, the check that decides its verdict, and its other readings (other groups, the counted parent). */
export interface ClaimRow {
  claim: DeckClaimDTO;
  primary: ClaimCheckDTO;
  others: ClaimCheckDTO[];
}

const CONTEXT: ClaimType[] = ["target_customer_text", "geography"];
const TIERS = ["tam", "sam", "som", "unlabelled"];
const ORDER: Outcome[] = ["off", "fits", "untested", "gap"];

/** Which group a claim falls in, from the verdict of the check that decides it. */
export const outcomeFor = (v: ClaimVerdict): Outcome =>
  FLAGGED.includes(v) ? "off" : v === "fits" ? "fits" : v === "lower_bound" || v === "comparison_only" ? "untested" : "gap";
const outcomeOf = (c: ClaimCheckDTO): Outcome => outcomeFor(c.verdict);

/** Every claim with a number, one row each, grouped by outcome with problems first. Empty groups are left out. */
export function claimRows(a: ClaimAnalysisDTO): { outcome: Outcome; rows: ClaimRow[] }[] {
  const rows: (ClaimRow & { outcome: Outcome })[] = [];
  for (const claim of a.claims) {
    if (CONTEXT.includes(claim.type)) continue;
    const checks = a.checks.filter((k) => k.claimId === claim.id);
    const primary = primaryCheck(checks);
    if (!primary) continue;
    // The same market figure read twice (a pool and the counted parent of an estimate) is shown once.
    const key = (k: ClaimCheckDTO) => (k.market ? `${k.market.value}|${k.market.basis}` : `gap|${k.id}`);
    const seen = new Set([key(primary)]);
    const others = [...checks.filter((k) => k !== primary), ...(primary.reference ? [primary.reference] : [])].filter((k) => {
      if (seen.has(key(k))) return false;
      seen.add(key(k));
      return true;
    });
    rows.push({ claim, primary, others, outcome: outcomeOf(primary) });
  }
  const sort = (x: ClaimRow, y: ClaimRow) =>
    VERDICT_ORDER.indexOf(x.primary.verdict) - VERDICT_ORDER.indexOf(y.primary.verdict) || TIERS.indexOf(x.claim.tier) - TIERS.indexOf(y.claim.tier);
  return ORDER.map((outcome) => ({ outcome, rows: rows.filter((r) => r.outcome === outcome).sort(sort) })).filter((g) => g.rows.length);
}
