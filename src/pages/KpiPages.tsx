/*
  Assessments and Documents: top-level pages whose content is grouped by KPI,
  one KpiSection per entry in the KPI config.
*/
import { COMING_SOON_KPIS, ENABLED_KPIS } from "@/config/kpis";
import { DOCUMENTS, HISTORY } from "@/data/kpi-pages";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Button, Card, Pill } from "@/components/datags/primitives";
import { ComingSoonKpis, KpiSection, PageTitle } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";
import { PageContainer } from "@/components/datags/page-container";

function PageShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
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
  return (
    <PageShell title="Assessments" sub="Every assessment we have run, grouped by KPI.">
      {ENABLED_KPIS.map((kpi, i) => {
        const rows = HISTORY[kpi.id] ?? [];
        return (
          <Reveal key={kpi.id} i={i + 1}>
            <KpiSection kpi={kpi}>
              {rows.length === 0 ? (
                <Empty>No assessments yet.</Empty>
              ) : (
                <Card className="overflow-x-auto p-2 sm:p-3">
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
              )}
            </KpiSection>
          </Reveal>
        );
      })}
      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Assessments" />
    </PageShell>
  );
}

/* ---------- Documents ---------- */

export function DocumentsPage() {
  return (
    <PageShell title="Documents" sub="The files each KPI is assessed on. One pitch deck and one MIS per fiscal year.">
      {ENABLED_KPIS.map((kpi, i) => {
        const years = DOCUMENTS[kpi.id] ?? [];
        return (
          <Reveal key={kpi.id} i={i + 1}>
            <KpiSection kpi={kpi}>
              {years.length === 0 ? (
                <Empty>No documents yet.</Empty>
              ) : (
                years.map((y) => (
                  <Card key={y.fy} className="p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[17px] font-medium tracking-[-0.01em] text-ink">{y.fy}</h3>
                      {y.current ? <Pill tone="accent">Current</Pill> : null}
                    </div>
                    <ul className="mt-4 divide-y divide-line border-t border-line">
                      {y.slots.map((slot) => (
                        <li key={slot.name} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-[15px] font-medium text-ink">
                              {slot.name}
                              {slot.required && !slot.file ? <span className="ml-2 text-xs font-normal text-warn">Required</span> : null}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-3">{slot.file ?? slot.formats}</p>
                          </div>
                          {slot.file ? <Button>Download</Button> : <Button variant="primary">Choose file</Button>}
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))
              )}
            </KpiSection>
          </Reveal>
        );
      })}
      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Documents" />
    </PageShell>
  );
}
