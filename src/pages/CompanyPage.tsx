/*
  Company: everything about the company itself, for the founder. Nothing here is per KPI.

    Profile card          cover, identity and actions, the MCA record (About, what it sells, facts) and the CIN decoded.
    Founders              who started it, what they did before, and the team size.
    Documents             the pitch deck and MIS for each financial year (#documents; /documents redirects here).
*/
import { useEffect } from "react";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Reveal } from "@/components/datags/overview-sections";
import { CompanyProfileCard } from "@/components/datags/company/profile";
import { FoundersCard } from "@/components/datags/company/founders";
import { DocumentsCard } from "@/components/datags/company/documents";
import { DocumentsCardV2 } from "@/components/datags/v2/documents";
import { useV2 } from "@/lib/v2";
import { PageContainer } from "@/components/datags/page-container";

const SECTION = "scroll-mt-24";

export function CompanyPage() {
  useHashScroll();
  const v2 = useV2();
  useEffect(() => {
    document.title = "Company · Datags";
  }, []);

  return (
    <PageContainer className="flex flex-col gap-6 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <CompanyProfileCard />
      </Reveal>
      <Reveal i={1}>
        <section id="founders" aria-labelledby="founders-title" className={SECTION}>
          <FoundersCard />
        </section>
      </Reveal>
      <Reveal i={2}>
        <section id="documents" aria-labelledby="documents-title" className={SECTION}>
          {v2 ? <DocumentsCardV2 /> : <DocumentsCard />}
        </section>
      </Reveal>
    </PageContainer>
  );
}
