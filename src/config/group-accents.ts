/*
  Metric-group styling.
  On KPI pages every group uses the same primary (violet) so the page reads as one system; groups are told
  apart by their icon and heading. The Metrics page adds a `hue` per group (violet, sky, peach, rose, from the
  theme's tint/tone/aura tokens) to colour its cards, icons and summary graphics. The chart palette
  (primary + coral secondary) lives in metric-chart.tsx and stays the same everywhere.
*/
import { ArrowsClockwiseIcon, BriefcaseIcon, ChartLineIcon, HandshakeIcon, PercentIcon, TrendUpIcon, UsersIcon, UsersThreeIcon, WalletIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

export interface GroupAccent {
  /** Tailwind classes, spelled out so the compiler keeps them. */
  tint: string;
  tone: string;
  dot: string;
  hatch: string;
  /** CSS colour value (a theme variable) for SVG strokes and fills in charts. */
  color: string;
  icon: PhosphorIcon;
  hue: Hue;
}

/** A group's colour on the Metrics page. Classes spelled out so Tailwind keeps them. */
export interface Hue {
  /** Pale fill for icon tiles and chips. */
  tint: string;
  /** Text colour on the tint (AA on white and on the tint). */
  tone: string;
  /** Inset ring for tiles. */
  ring: string;
  /** Solid swatch (dots, bars). */
  swatch: string;
  /** CSS colours for SVG: strong line and pale wash. */
  stroke: string;
  aura: string;
}

export const HUES = {
  violet: { tint: "bg-tint-violet", tone: "text-tone-violet", ring: "ring-tone-violet/15", swatch: "bg-tone-violet", stroke: "var(--color-tone-violet)", aura: "var(--color-aura-violet)" },
  sky: { tint: "bg-tint-sky", tone: "text-tone-sky", ring: "ring-tone-sky/15", swatch: "bg-tone-sky", stroke: "var(--color-tone-sky)", aura: "var(--color-aura-sky)" },
  peach: { tint: "bg-tint-peach", tone: "text-tone-peach", ring: "ring-tone-peach/15", swatch: "bg-tone-peach", stroke: "var(--color-tone-peach)", aura: "var(--color-aura-peach)" },
  rose: { tint: "bg-tint-rose", tone: "text-tone-rose", ring: "ring-tone-rose/15", swatch: "bg-tone-rose", stroke: "var(--color-tone-rose)", aura: "var(--color-aura-rose)" },
} satisfies Record<string, Hue>;

const GROUP_HUES: Record<string, Hue> = {
  revenue: HUES.violet,
  profitability: HUES.sky,
  cash: HUES.peach,
  customers: HUES.rose,
  founders: HUES.violet,
  strength: HUES.sky,
  hiring: HUES.peach,
  retention: HUES.rose,
};

const PRIMARY = { tint: "bg-data-50", tone: "text-data", dot: "bg-data", hatch: "text-data/15", color: "var(--color-data)" };

const ICONS: Record<string, PhosphorIcon> = {
  revenue: TrendUpIcon,
  profitability: PercentIcon,
  cash: WalletIcon,
  customers: UsersIcon,
  founders: HandshakeIcon,
  strength: UsersThreeIcon,
  hiring: BriefcaseIcon,
  retention: ArrowsClockwiseIcon,
};

export function groupAccent(groupId: string): GroupAccent {
  return { ...PRIMARY, icon: ICONS[groupId] ?? ChartLineIcon, hue: GROUP_HUES[groupId] ?? HUES.violet };
}
