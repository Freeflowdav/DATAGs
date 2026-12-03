/*
  One rupee formatter for the portal.
    under ₹1,00,000 → rupees with Indian grouping: ₹36,500, ₹2,810
    ₹1,00,000 or more → lakh with two decimals: ₹9.93L, ₹1.50L
  Negative amounts use a true minus sign (−₹8,900). Pair the output with the `tabular` class.
*/
const RUPEES = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const LAKH = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PLAIN = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 });

export const LAKH_IN_RUPEES = 100_000;

export function lakhToRupees(lakh: number): number {
  return Math.round(lakh * LAKH_IN_RUPEES);
}

/** ₹36,500 · ₹9.93L · −₹8,900. `signed` adds "+" to positive amounts. */
export function formatINR(rupees: number, { signed = false }: { signed?: boolean } = {}): string {
  const abs = Math.abs(rupees);
  const sign = rupees < 0 && Math.round(abs) !== 0 ? "−" : signed && rupees > 0 ? "+" : "";
  const body = abs < LAKH_IN_RUPEES ? RUPEES.format(Math.round(abs)) : `${LAKH.format(abs / LAKH_IN_RUPEES)}L`;
  return `${sign}₹${body}`;
}

/** A value on a "₹ lakh" axis whose title already names the unit: 9.93, −1.11, 0.365. `digits` fixes the decimals (+12.1). */
export function formatLakhValue(lakh: number, { signed = false, digits }: { signed?: boolean; digits?: number } = {}): string {
  const sign = lakh < 0 ? "−" : signed && lakh > 0 ? "+" : "";
  const abs = Math.abs(lakh);
  const body = digits === undefined ? PLAIN.format(abs) : abs.toFixed(digits);
  return `${sign}${body}`;
}

/** 68.3% · 4.1% */
export function formatPct(pct: number, digits = 1): string {
  return `${pct.toFixed(digits)}%`;
}
