/*
  KPI registry, derived from the KPI list response (src/data/mock/kpi-api.ts).
  The sidebar, KPI switcher, Overview, Metrics library and every per-KPI section read
  from here, so a new KPI only needs to appear in the API response.
*/
import { getKpiDetail, getKpiList, type MetricGroupDTO } from "@/data/mock/kpi-api";
import { measures } from "@/data/overview";

export interface KpiMetric {
  /** URL segment, e.g. "ccc" → /kpi/rfh/metrics/ccc */
  id: string;
  name: string;
}

export interface Kpi {
  /** URL segment and section id prefix, e.g. "rfh" */
  id: string;
  /** Short code shown in labels, e.g. "RFH" → "KPI RFH" */
  code: string;
  name: string;
  description: string;
  /** Coming-soon KPIs are listed (muted, "Soon") but not clickable. */
  enabled: boolean;
  /** An example KPI with illustrative data: shown on the Metrics page only, labelled as example data. */
  sample: boolean;
  groups: MetricGroupDTO[];
  metrics: KpiMetric[];
}

export const KPIS: Kpi[] = getKpiList().data.map((k) => {
  const groups = getKpiDetail(k.id)?.data.metricGroups ?? [];
  return {
    id: k.id,
    code: k.code,
    name: k.name,
    description: k.description,
    // Example KPIs carry data but stay out of the sidebar, Overview and Report.
    enabled: k.status === "live" && !k.sample,
    sample: Boolean(k.sample),
    groups,
    metrics: groups.flatMap((g) => g.metrics.map((m) => ({ id: m.id, name: m.name }))),
  };
});

export const ENABLED_KPIS = KPIS.filter((k) => k.enabled);
export const COMING_SOON_KPIS = KPIS.filter((k) => !k.enabled && !k.sample);

export function kpiPath(kpi: Pick<Kpi, "id">) {
  return `/kpi/${kpi.id}`;
}

export function metricPath(kpi: Pick<Kpi, "id">, metric: Pick<KpiMetric, "id">) {
  return `/kpi/${kpi.id}/metrics/${metric.id}`;
}

/**
 * Whether a metric has its own page at metricPath. Only Revenue & Financial Health has them so far:
 * MetricView reads the scored measures in data/overview. Other KPIs' metrics live on the KPI page only.
 */
export function hasMetricPage(kpi: Pick<Kpi, "id">, metric: Pick<KpiMetric, "id">) {
  return kpi.id === "rfh" && measures.some((m) => m.id.toLowerCase() === metric.id);
}

/** Section anchor for a metric on its KPI page, e.g. #metric-ccc */
export function metricAnchor(metric: Pick<KpiMetric, "id">) {
  return `metric-${metric.id}`;
}

/** "KPI RFH" — the label used in page titles and section headings. */
export function kpiLabel(kpi: Pick<Kpi, "code">) {
  return `KPI ${kpi.code}`;
}

export function findKpi(id: string | undefined) {
  return KPIS.find((k) => k.id === id);
}
