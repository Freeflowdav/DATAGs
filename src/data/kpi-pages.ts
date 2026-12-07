/*
  Per-KPI content for the History, Documents and Company pages, keyed by KPI id.
  Mock values mirror the live portal for this company. A KPI with no entry
  renders the "coming soon" placeholder from KpiSection.
*/

export interface Assessment {
  date: string;
  basis: string;
  status: "ready" | "retried";
  change: string;
}

export interface DocumentSlot {
  name: string;
  formats: string;
  required: boolean;
  file?: string;
}

export interface DocumentYear {
  fy: string;
  current: boolean;
  slots: DocumentSlot[];
}

export const HISTORY: Record<string, Assessment[]> = {
  rfh: [
    { date: "06 Nov 2026", basis: "FY 2024-25", status: "ready", change: "New filing" },
    { date: "06 Nov 2026", basis: "—", status: "retried", change: "Temporary problem, retried automatically" },
    { date: "05 Nov 2026", basis: "—", status: "retried", change: "Temporary problem, retried automatically" },
  ],
};

export const DOCUMENTS: Record<string, DocumentYear[]> = {
  rfh: [
    {
      fy: "FY 2026-27",
      current: true,
      slots: [
        { name: "Pitch deck", formats: "PDF, PPT or PPTX · up to 150 MB", required: true },
        { name: "MIS", formats: "PDF, XLSX or CSV · up to 20 MB", required: true },
      ],
    },
    {
      fy: "FY 2025-26",
      current: false,
      slots: [
        { name: "Pitch deck", formats: "PDF", required: true, file: "Samparkisu-deck-2025.pdf" },
        { name: "MIS", formats: "XLSX", required: true, file: "MIS-FY25-26.xlsx" },
      ],
    },
  ],
};

/* ---------- Company page ----------
   Everything here mirrors data the portal already holds: the MCA master record, the classification the RFH
   scoring uses, the FY25 filing (see report.ts) and the score history (see overview.ts). Nothing is estimated. */

export const COMPANY_RECORD = {
  legalName: "SAMPARKISU PRIVATE LIMITED",
  displayName: "Samparkisu Private Limited",
  monogram: "S",
  cin: "U80100KA2021PTC154319",
  /** ISO date, from MCA. */
  incorporated: "2021-12-11",
  legalForm: "Private limited company",
  state: "Karnataka",
  country: "India",
  registeredOffice: "6th Main Road, JCSTM Block, Kuvempu Nagar, J T Extension",
  paidUpCapital: "₹1,00,000",
  syncedOn: "06 Nov 2026",
  mcaUrl: "https://www.mca.gov.in",
};

/** The CIN, split into the parts MCA encodes in it. */
export const CIN_PARTS: { code: string; label: string }[] = [
  { code: "U", label: "Unlisted" },
  { code: "80100", label: "Industry code · education" },
  { code: "KA", label: "Karnataka" },
  { code: "2021", label: "Year incorporated" },
  { code: "PTC", label: "Private limited" },
  { code: "154319", label: "Registration number" },
];

/** About text. Revenue streams are the ones the report asks the founder to split out in the MIS. */
export const COMPANY_ABOUT = {
  summary: "An edtech services company working with schools, registered in Karnataka.",
  paragraphs: [
    "Samparkisu Private Limited is a private limited company, incorporated in Karnataka on 11 December 2021. For Revenue & Financial Health, DATAGS treats it as an edtech business that sells services to other organisations (B2B).",
    "Revenue comes from paid schools, online classes, learning kits, teacher training and CSR-funded placements.",
  ],
  more: [
    "In FY 2024-25 it reported revenue of ₹9.93 lakh, up 68.3% on the year before, and an operating profit of ₹36,500. Filings for FY 2022-23 to FY 2024-25 are on record; the FY 2021-22 filing couldn't be read.",
    "These details come from the Ministry of Corporate Affairs and can't be edited here. Industry and business model decide which companies you are compared with.",
  ],
};

export type ClassificationSource = "mca" | "filings" | "locked";

export interface ClassificationField {
  id: "industry" | "model" | "type";
  label: string;
  value: string;
  source: ClassificationSource;
  note: string;
}

export const COMPANY_PROFILE: Record<string, { fields: ClassificationField[]; group: { size: number; aheadShare: number; updated: string; description: string } }> = {
  rfh: {
    fields: [
      { id: "industry", label: "Industry", value: "Edtech", source: "mca", note: "From MCA" },
      { id: "model", label: "Business model", value: "Services", source: "filings", note: "From your filings" },
      { id: "type", label: "Business type", value: "B2B", source: "locked", note: "Locked · request a change" },
    ],
    // Same figures as the Overview and KPI page: ahead of 92% of 83 similar companies.
    group: { size: 83, aheadShare: 0.92, updated: "06 Nov 2026", description: "Edtech service companies that sell to organisations, ranked by their RFH score." },
  },
};

export type FilingStatus = "read" | "unreadable" | "missing";

export interface FilingYear {
  fy: string;
  short: string;
  status: FilingStatus;
  /** Revenue from operations, ₹ lakh. FY25 from the AOC-4 (report.ts); earlier years from the adjusted-revenue trend. */
  revenueLakh?: number;
  /** RFH score this filing produced (overview.ts history). */
  score?: number;
  action?: { label: string; to: string };
}

export const FILINGS: FilingYear[] = [
  { fy: "FY 2021-22", short: "FY22", status: "unreadable", action: { label: "Upload again", to: "/documents" } },
  { fy: "FY 2022-23", short: "FY23", status: "read", revenueLakh: 0.2, score: 22 },
  { fy: "FY 2023-24", short: "FY24", status: "read", revenueLakh: 5.9, score: 42 },
  { fy: "FY 2024-25", short: "FY25", status: "read", revenueLakh: 9.93, score: 77 },
  { fy: "FY 2025-26", short: "FY26", status: "missing", action: { label: "File AOC-4", to: "/documents" } },
];

/** Latest-year figures shown beside the chart. Source: FY25 AOC-4 (report.ts) and the Margins measure (overview.ts). */
export const FINANCIAL_SNAPSHOT = {
  fy: "FY 2024-25",
  revenue: { display: "₹9.93 L", change: "+68.3%", comparedTo: "FY 2023-24" },
  operatingProfit: { display: "₹36,500", note: "3.7% of revenue" },
  grossMargin: { display: "65.3%", note: "67.5% in FY 2023-24" },
};
