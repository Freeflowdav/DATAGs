/*
  Help (review switch, v2): a short page that answers the questions people ask first.
  Contact details are placeholders until support is set up.
*/
import { Link } from "react-router-dom";
import { Card } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/kpi-section";
import { PageContainer } from "@/components/datags/page-container";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { useEffect } from "react";
import { useHashScroll } from "@/lib/use-hash-scroll";

const TOPICS: { id: string; q: string; a: React.ReactNode }[] = [
  {
    id: "what",
    q: "What does DATAGs score?",
    a: (
      <>
        Each KPI, such as Revenue &amp; Financial Health, gets a score out of 100 and a band from Critical to Strong. The
        score is built from a few measures, like adjusted revenue, margins and cash conversion. Open a KPI page to see
        every measure and what it is based on.
      </>
    ),
  },
  {
    id: "data",
    q: "Where does the data come from?",
    a: (
      <>
        Mostly from your filings with the Ministry of Corporate Affairs (MCA). Some figures come from documents you upload,
        such as your pitch deck, and a few are worked out from the rest. Each figure is tagged Filed, Deck or Inferred so
        you can tell which is which.
      </>
    ),
  },
  {
    id: "sample",
    q: "What does “Sample data” mean?",
    a: (
      <>
        While the label shows, some or all numbers are examples, not your company’s real figures. Don’t share or act on
        them yet.
      </>
    ),
  },
  {
    id: "fresh",
    q: "How often is it updated?",
    a: (
      <>
        We check MCA for new filings, and you can check yourself with the refresh button at the top of every page. The
        date beside it says when we last looked.
      </>
    ),
  },
  {
    id: "wrong",
    q: "Something looks wrong",
    a: (
      <>
        Check the documents on your{" "}
        <Link to="/company#documents" className={skiperUnderline}>
          Company page
        </Link>{" "}
        first: a missing or unreadable file is the usual cause. If it still looks wrong, write to us.
      </>
    ),
  },
];

export default function HelpPage() {
  useHashScroll();
  useEffect(() => {
    document.title = "Help · Datags";
  }, []);
  return (
    <PageContainer className="flex flex-col gap-8 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <PageTitle title="Help" />
      <Card className="p-6 sm:p-8">
        <ul className="flex flex-col divide-y divide-line">
          {TOPICS.map((t) => (
            <li key={t.id} id={t.id} className="flex scroll-mt-24 flex-col gap-2 py-5 first:pt-0 last:pb-0">
              <h2 className="text-base font-medium text-ink">{t.q}</h2>
              <p className="max-w-[68ch] text-sm leading-[1.6] text-ink-2">{t.a}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="flex flex-col gap-2 p-6 sm:p-8">
        <h2 className="text-base font-medium text-ink">Contact us</h2>
        <p className="text-sm leading-[1.6] text-ink-2">
          Email <span className="font-medium text-ink">support@datags.example</span>. We reply within one working day.
        </p>
        <p className="text-xs text-ink-3">Contact details to be confirmed.</p>
      </Card>
    </PageContainer>
  );
}
