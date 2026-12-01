/*
  Pastel accents for metric groups, so long KPI pages are easier to scan.
  Each accent is a pale tint (surfaces) plus a deep tone that passes 4.5:1 on that tint.
  Known groups get a fixed colour; new groups cycle through the set.
*/
import { ChartLineIcon, PercentIcon, TrendUpIcon, UsersIcon, WalletIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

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

const VIOLET = { tint: "bg-tint-violet", tone: "text-tone-violet", dot: "bg-tone-violet", hatch: "text-tone-violet/15", color: "var(--color-tone-violet)" };
const ROSE = { tint: "bg-tint-rose", tone: "text-tone-rose", dot: "bg-tone-rose", hatch: "text-tone-rose/15", color: "var(--color-tone-rose)" };
const PEACH = { tint: "bg-tint-peach", tone: "text-tone-peach", dot: "bg-tone-peach", hatch: "text-tone-peach/15", color: "var(--color-tone-peach)" };
const SKY = { tint: "bg-tint-sky", tone: "text-tone-sky", dot: "bg-tone-sky", hatch: "text-tone-sky/15", color: "var(--color-tone-sky)" };

const KNOWN: Record<string, GroupAccent> = {
  revenue: { ...VIOLET, icon: TrendUpIcon },
  profitability: { ...ROSE, icon: PercentIcon },
  cash: { ...PEACH, icon: WalletIcon },
  customers: { ...SKY, icon: UsersIcon },
};

const CYCLE = [VIOLET, ROSE, PEACH, SKY];

export function groupAccent(groupId: string, index: number): GroupAccent {
  return KNOWN[groupId] ?? { ...CYCLE[index % CYCLE.length], icon: ChartLineIcon };
}
