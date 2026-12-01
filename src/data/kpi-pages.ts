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

export interface ProfileField {
  label: string;
  value: string;
  note?: string;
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

export const COMPANY_RECORD: ProfileField[] = [
  { label: "Legal name", value: "SAMPARKISU PRIVATE LIMITED" },
  { label: "CIN", value: "U80100KA2021PTC154319" },
  { label: "Incorporated", value: "11 Dec 2021" },
  { label: "Registered address", value: "6th Main Road, JCSTM Block, Kuvempu Nagar, J T Extension" },
  { label: "Paid-up capital", value: "₹1,00,000" },
];

export const COMPANY_PROFILE: Record<string, ProfileField[]> = {
  rfh: [
    { label: "Industry", value: "Edtech", note: "From MCA" },
    { label: "Business model", value: "Services", note: "From your filings" },
    { label: "Business type", value: "B2B", note: "Locked · request a change" },
    { label: "Comparison group", value: "83 similar companies", note: "Updated 06 Nov 2026" },
  ],
};
