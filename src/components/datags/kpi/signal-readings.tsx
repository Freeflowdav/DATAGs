/*
  "Reading the signals together": what two or more metrics say when read side by side, in words. The charts stay
  observational, so this card is where the KPI page joins them up (coverage falling in the same quarters people
  left, say). Each reading links down to the metrics it draws on.
*/
import { ArrowDownIcon } from "@phosphor-icons/react";
import { metricAnchor } from "@/config/kpis";
import type { MetricDTO, ReadingDTO } from "@/data/mock/kpi-api";
import { Card, CardTitle } from "../primitives";

export function SignalReadings({ readings, metrics }: { readings: ReadingDTO[]; metrics: Map<string, MetricDTO> }) {
  if (!readings.length) return null;
  return (
    <Card className="p-6 sm:p-8" aria-labelledby="readings-title">
      <CardTitle id="readings-title" title="Reading the signals together" sub="What your metrics say side by side. The charts below show each one on its own." />
      <ol className="mt-6 grid gap-x-10 gap-y-6 border-t border-line pt-6 lg:grid-cols-2">
        {readings.map((r) => (
          <li key={r.id} className="flex flex-col gap-2">
            <h3 className="text-base font-medium tracking-[-0.01em] text-ink">{r.title}</h3>
            <p className="max-w-[68ch] text-[13px] leading-[1.6] text-ink-2">{r.body}</p>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {r.metricIds.map((id) => {
                const m = metrics.get(id);
                if (!m) return null;
                return (
                  <a
                    key={id}
                    href={`#${metricAnchor(m)}`}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink"
                  >
                    {m.name}
                    <ArrowDownIcon aria-hidden className="size-3.5" />
                  </a>
                );
              })}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
