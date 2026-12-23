/*
  Assessments: a top-level page whose content is grouped by KPI, one KpiSection per entry in the KPI config.
  (Documents moved to the Company page.)
*/
import { COMING_SOON_KPIS, ENABLED_KPIS } from "@/config/kpis";
import { HISTORY } from "@/data/kpi-pages";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card, Pill } from "@/components/datags/primitives";
import { ComingSoonKpis, KpiSection, PageTitle } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";
import { PageContainer } from "@/components/datags/page-container";
import { useV2 } from "@/lib/v2";
import { cn } from "@/lib/utils";

function PageShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  useHashScroll();
  return (
    <PageContainer className="flex flex-col gap-10 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title={title} sub={sub} />
      </Reveal>
      {children}
    </PageContainer>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <Card className="p-6 text-sm text-ink-2">{children}</Card>;
}

/* ---------- Assessments ---------- */

export function AssessmentsPage() {
  const v2 = useV2();
  return (
    <PageShell title="Assessments">
      {ENABLED_KPIS.map((kpi, i) => {
        const rows = HISTORY[kpi.id] ?? [];
        return (
          <Reveal key={kpi.id} i={i + 1}>
            <KpiSection kpi={kpi}>
              {rows.length === 0 ? (
                <Empty>No assessments yet.</Empty>
              ) : (
                <>
                {/* v2 (2.9): phones get one labelled card per assessment, so no column is cut off. */}
                {v2 ? (
                  <ul aria-label={`Assessments for ${kpi.name}`} className="flex flex-col gap-3 sm:hidden">
                    {rows.map((r, idx) => (
                      <li key={idx}>
                        <Card className="p-4">
                          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-sm">
                            <dt className="text-xs text-ink-3">Date</dt>
                            <dd className="tabular text-ink">{r.date}</dd>
                            <dt className="text-xs text-ink-3">Based on filings up to</dt>
                            <dd className="text-ink-2">{r.basis}</dd>
                            <dt className="text-xs text-ink-3">Status</dt>
                            <dd>{r.status === "ready" ? <Pill tone="healthy">Ready</Pill> : <Pill tone="na">Retried</Pill>}</dd>
                            <dt className="text-xs text-ink-3">What changed</dt>
                            <dd className="text-ink-2">{r.change}</dd>
                          </dl>
                        </Card>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Card
                  className={cn("overflow-x-auto p-2 sm:p-3", v2 && "hidden sm:block")}
                  {...(v2 ? { tabIndex: 0, role: "region", "aria-label": `Assessments for ${kpi.name}` } : {})}
                >
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="sr-only">Assessments for {kpi.name}</caption>
                    <thead className="text-xs text-ink-3">
                      <tr className="border-b border-line">
                        <th scope="col" className="px-4 py-3 font-normal">Date</th>
                        <th scope="col" className="px-4 py-3 font-normal">Based on filings up to</th>
                        <th scope="col" className="px-4 py-3 font-normal">Status</th>
                        <th scope="col" className="px-4 py-3 font-normal">What changed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {rows.map((r, idx) => (
                        <tr key={idx}>
                          <td className="tabular px-4 py-3.5 text-ink">{r.date}</td>
                          <td className="px-4 py-3.5 text-ink-2">{r.basis}</td>
                          <td className="px-4 py-3.5">
                            {r.status === "ready" ? <Pill tone="healthy">Ready</Pill> : <Pill tone="na">Retried</Pill>}
                          </td>
                          <td className="px-4 py-3.5 text-ink-2">{r.change}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
                </>
              )}
            </KpiSection>
          </Reveal>
        );
      })}
      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Assessments" />
    </PageShell>
  );
}
