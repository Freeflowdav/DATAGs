/*
  Metric-group styling for KPI pages.
  Every group uses the same primary (violet) so the page reads as one system; groups are told apart
  by their icon and heading, not by colour. The chart palette (primary + coral secondary) lives in
  metric-chart.tsx.
*/
import { ArrowsClockwiseIcon, BriefcaseIcon, ChartLineIcon, PercentIcon, TrendUpIcon, UsersIcon, UsersThreeIcon, WalletIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

export interface GroupAccent {
  /** Tailwind classes, spelled out so the compiler keeps them. */
  tint: string;
  tone: string;
  dot: string;
  hatch: string;
  /** CSS colour value (a theme variable) for SVG strokes and fills in charts. */
  color: string;
  icon: PhosphorIcon;
}

const PRIMARY = { tint: "bg-data-50", tone: "text-data", dot: "bg-data", hatch: "text-data/15", color: "var(--color-data)" };

const ICONS: Record<string, PhosphorIcon> = {
  revenue: TrendUpIcon,
  profitability: PercentIcon,
  cash: WalletIcon,
  customers: UsersIcon,
  team: UsersThreeIcon,
  hiring: BriefcaseIcon,
  retention: ArrowsClockwiseIcon,
};

export function groupAccent(groupId: string): GroupAccent {
  return { ...PRIMARY, icon: ICONS[groupId] ?? ChartLineIcon };
}
