export const chartCenterContainerClassName =
  "@container/chart-center size-full min-w-0";

/**
 * Primary stat — ~30% of center width, clamped between text-sm and 3.5rem.
 * DATAGS: light weight and tight tracking to match the page's large numerals.
 */
export const chartCenterValueClassName =
  "font-normal tabular-nums leading-none tracking-[-0.04em] text-ink text-[clamp(0.75rem,30cqw,3.5rem)]";

/** Supporting label — ~9% of center width, clamped between 10px and 13px. */
export const chartCenterLabelClassName =
  "max-w-full truncate leading-tight text-ink-3 text-[clamp(0.625rem,9cqw,0.8125rem)]";
