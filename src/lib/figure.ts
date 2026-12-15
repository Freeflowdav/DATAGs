/**
 * A figure and its unit apart, so the unit can be set smaller: "72 / 100" gives "72" and "/ 100", "−2 departments"
 * gives "−2" and "departments". Anything that doesn't start with a number stays whole.
 */
export function splitFigure(display: string): [string, string | null] {
  const m = display.match(/^([+\-−]?[₹$€£]?\d[\d,.]*%?)(?:\s+(.+))?$/);
  return m ? [m[1], m[2] ?? null] : [display, null];
}
