/*
  Company: a profile of the company, then what each live KPI uses from it.

    Profile card     cover, identity and actions, the MCA record (About + facts) and the CIN decoded.
    Per live KPI     how the KPI classifies the company and where that puts it in its comparison group,
                     then filings and revenue by year with the latest year's figures.
    Coming soon      one line for KPIs that aren't live yet.
*/
import { useEffect } from "react";
import { COMING_SOON_KPIS, ENABLED_KPIS } from "@/config/kpis";
import { COMPANY_PROFILE, FILINGS } from "@/data/kpi-pages";
import { health } from "@/data/overview";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card } from "@/components/datags/primitives";
import { ComingSoonKpis, KpiSection } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";
import { CompanyProfileCard } from "@/components/datags/company/profile";
import { ClassificationCard, ComparisonCard, FilingsCard } from "@/components/datags/company/kpi-cards";
import { PageContainer } from "@/components/datags/page-container";

export function CompanyPage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Company · Datags";
  }, []);

  return (
    <PageContainer className="flex flex-col gap-10 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <CompanyProfileCard />
      </Reveal>

      {ENABLED_KPIS.map((kpi, i) => {
        const profile = COMPANY_PROFILE[kpi.id];
        return (
          <Reveal key={kpi.id} i={i + 1}>
            <KpiSection kpi={kpi}>
              {profile ? (
                <>
                  <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    <ClassificationCard code={kpi.code} fields={profile.fields} />
                    <ComparisonCard group={profile.group} score={health.score} />
                  </div>
                  <FilingsCard filings={FILINGS} />
                </>
              ) : (
                <Card className="p-6 text-sm text-ink-2">No company details for this KPI yet.</Card>
              )}
            </KpiSection>
          </Reveal>
        );
      })}

      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Company details" />
    </PageContainer>
  );
}
