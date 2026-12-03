/* Break-even maths for the Financial gap section. All inputs come from the payload. */
import type { FinancialGap } from "@/data/report";
import { lakhToRupees, LAKH_IN_RUPEES } from "@/lib/format-inr";

/** Cushion above break-even: (revenue − break-even) as rupees and as a share of revenue. */
export function cushion(gap: FinancialGap) {
  const lakh = gap.revenueLakh - gap.breakEven.breakEvenRevenueLakh;
  return { rupees: lakhToRupees(lakh), pct: (lakh / gap.revenueLakh) * 100 };
}

/**
 * Revenue and operating income after losing `lossRupees` of revenue:
 *   x = loss / 1,00,000 · revenue = revenue − x · operating income = operating income − contribution margin × x
 */
export function scenario(gap: FinancialGap, lossRupees: number) {
  const x = lossRupees / LAKH_IN_RUPEES;
  const revenueLakh = gap.revenueLakh - x;
  const operatingIncomeRupees = lakhToRupees(gap.operatingIncomeLakh - (gap.breakEven.contributionMarginPct / 100) * x);
  return { revenueLakh, operatingIncomeRupees, below: revenueLakh < gap.breakEven.breakEvenRevenueLakh };
}

/**
 * Split 100 into whole parts in proportion to `values` (largest remainder), for "of every ₹100" pictograms.
 * FY25: fixed 8.48, variable 1.11, operating income 0.365 of 9.93 → 85, 11, 4.
 */
export function shareOf100(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  const raw = values.map((v) => (v / total) * 100);
  const parts = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < 100 - parts.reduce((a, b) => a + b, 0); k++) parts[order[k % order.length][1]] += 1;
  return parts;
}
