/** One icon per metric on the Metrics page, falling back to its group's icon. */
import {
  ArrowsClockwiseIcon,
  ChartPieSliceIcon,
  CoinsIcon,
  CurrencyInrIcon,
  FireIcon,
  HandshakeIcon,
  PercentIcon,
  ShieldCheckIcon,
  SignOutIcon,
  TargetIcon,
  TimerIcon,
  TrendUpIcon,
  UsersThreeIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

const METRIC_ICONS: Record<string, PhosphorIcon> = {
  ar: CurrencyInrIcon,
  growth: TrendUpIcon,
  gm: PercentIcon,
  safe: ShieldCheckIcon,
  burn: FireIcon,
  ccc: ArrowsClockwiseIcon,
  conc: ChartPieSliceIcon,
  hc: UsersThreeIcon,
  rpe: CoinsIcon,
  tth: TimerIcon,
  oar: HandshakeIcon,
  attr: SignOutIcon,
  cover: TargetIcon,
};

export const metricIcon = (metricId: string, fallback: PhosphorIcon) => METRIC_ICONS[metricId] ?? fallback;
