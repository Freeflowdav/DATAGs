import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { findKpi, hasMetricPage, kpiLabel, kpiPath, metricPath } from "@/config/kpis";
import { bandLabel, measures, peerLabel } from "@/data/overview";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card, PeerBar, Pill, ScoreNumber, TextLink } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/kpi-section";
import { MeasureDetail, Reveal } from "@/components/datags/overview-sections";
import NotBuilt from "./NotBuilt";
import { PageContainer } from "@/components/datags/page-container";

/** Direct view of one metric, reachable from the nav: /kpi/:kpiId/metrics/:metricId */
export default function MetricView() {
  useHashScroll();
  const { kpiId, metricId } = useParams();
  const kpi = findKpi(kpiId);
  const index = kpi?.metrics.findIndex((m) => m.id === metricId) ?? -1;
  const metric = kpi && index >= 0 ? kpi.metrics[index] : undefined;
  const measure = measures.find((m) => m.id.toLowerCase() === metricId);
  if (!kpi || !kpi.enabled || !metric || !measure || !hasMetricPage(kpi, metric)) return <NotBuilt />;

  const prev = kpi.metrics[index - 1];
  const next = kpi.metrics[index + 1];

  return (
    <PageContainer className="flex flex-col gap-5 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <PageTitle
          title={measure.name}
          docTitle={`${measure.name} · ${kpiLabel(kpi)}`}
          sub={measure.description}
          eyebrow={
            <div className="flex flex-wrap items-center gap-3">
              <Pill tone="accent">{kpiLabel(kpi)}</Pill>
              <Link to={kpiPath(kpi)} className={cn(skiperUnderline, "text-[13px] text-ink-2")}>
                {kpi.name}
              </Link>
              <span aria-hidden className="text-ink-3">/</span>
              <span className="text-[13px] text-ink-3">Metric</span>
            </div>
          }
        />
      </Reveal>

      <Reveal i={1}>
        <Card className="p-6 sm:p-8">
          {measure.kind === "scored" ? (
            <>
              <div className="grid gap-6 sm:grid-cols-3 sm:divide-x sm:divide-line">
                <div>
                  <p className="text-[13px] text-ink-3">Score</p>
                  <div className="mt-1 flex flex-wrap items-end gap-3">
                    <ScoreNumber value={measure.score} size="lg" />
                    <Pill tone={measure.band} className="mb-1.5">{bandLabel(measure.band)}</Pill>
                  </div>
                </div>
                <div className="sm:pl-6">
                  <p className="text-[13px] text-ink-3">Your figure</p>
                  <p className="tabular mt-1 text-[28px] tracking-[-0.03em] text-ink">{measure.figure}</p>
                </div>
                <div className="sm:pl-6">
                  <p className="text-[13px] text-ink-3">Compared with similar companies</p>
                  <p className="mt-1 text-[15px] font-medium text-ink">{peerLabel(measure.peerShare)}</p>
                  <PeerBar share={measure.peerShare} className="mt-3" />
                </div>
              </div>
              <div className="-mx-3 mt-8 border-t border-line pt-6 sm:-mx-4">
                <MeasureDetail m={measure} />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <Pill tone="na" className="self-start">Not scored</Pill>
              <p className="max-w-[62ch] text-[15px] text-ink-2">{measure.reason}</p>
              <TextLink href="/company#documents" className="self-start">{measure.fixLabel}</TextLink>
            </div>
          )}
        </Card>
      </Reveal>

      <nav aria-label="Other metrics" className="flex items-center justify-between gap-4 text-[13px]">
        {prev ? (
          <Link to={metricPath(kpi, prev)} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
            <ArrowLeftIcon className="size-3.5" aria-hidden /> {prev.name}
          </Link>
        ) : <span />}
        {next ? (
          <Link to={metricPath(kpi, next)} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
            {next.name} <ArrowRightIcon className="size-3.5" aria-hidden />
          </Link>
        ) : <span />}
      </nav>
    </PageContainer>
  );
}
