/*
  Metric-group styling.
  On KPI pages every group uses the same primary (violet) so the page reads as one system; groups are told
  apart by their icon and heading. The Metrics page uses one tile for every group: violet. The chart palette
  (primary + coral secondary) lives in metric-chart.tsx and stays the same everywhere.
*/
import { ArrowsClockwiseIcon, BriefcaseIcon, ChartLineIcon, FileTextIcon, HandshakeIcon, PercentIcon, ScalesIcon, TrendUpIcon, UsersIcon, UsersThreeIcon, WalletIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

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

/** Every group shares one neutral tile: groups are told apart by icon and name, never by colour. */
const NEUTRAL: Hue = { tint: "bg-canvas", tone: "text-ink-2", ring: "ring-ink/[0.08]", swatch: "bg-ink-3", stroke: "var(--color-data)", aura: "var(--color-aura-violet)" };

const PRIMARY = { tint: "bg-action-50", tone: "text-action", dot: "bg-action", hatch: "text-data/15", color: "var(--color-data)" };

const ICONS: Record<string, PhosphorIcon> = {
  revenue: TrendUpIcon,
  profitability: PercentIcon,
  cash: WalletIcon,
  customers: UsersIcon,
  founders: HandshakeIcon,
  strength: UsersThreeIcon,
  hiring: BriefcaseIcon,
  retention: ArrowsClockwiseIcon,
  filings: FileTextIcon,
  governance: ScalesIcon,
};

/**
 * Talent Pool is the KPI about people, so its page carries colour. Each group has one of the four soft hues, on
 * its icon tile, its dot in "On this page" and a faint wash in the corner of its cards. Charts stay violet and coral.
 */
const TALENT_HUES: Record<string, Hue> = { founders: HUES.violet, strength: HUES.sky, hiring: HUES.peach, retention: HUES.rose };

export function groupHue(kpiId: string, groupId: string): Hue | undefined {
  return kpiId === "talent-pool" ? TALENT_HUES[groupId] : undefined;
}

export function groupAccent(groupId: string): GroupAccent {
  return { ...PRIMARY, icon: ICONS[groupId] ?? ChartLineIcon, hue: NEUTRAL };
}
