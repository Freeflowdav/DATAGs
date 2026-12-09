/** One icon per metric on the Metrics page, falling back to its group's icon. */
import {
  ArrowsClockwiseIcon,
  ChartPieSliceIcon,
  CurrencyInrIcon,
  FireIcon,
  GraduationCapIcon,
  PercentIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  TargetIcon,
  TrendUpIcon,
  UserCheckIcon,
  UserPlusIcon,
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
  fc: SealCheckIcon,
  rc: TargetIcon,
  ed: GraduationCapIcon,
  hv: UserPlusIcon,
  ret: UserCheckIcon,
};

export const metricIcon = (metricId: string, fallback: PhosphorIcon) => METRIC_ICONS[metricId] ?? fallback;
