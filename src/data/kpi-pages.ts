/*
  Content for the Assessments page (per KPI) and the Company page (the company itself, never per KPI).
  Mock values mirror the live portal for this company.
*/

export interface Assessment {
  date: string;
  basis: string;
  status: "ready" | "retried";
  change: string;
}

export const HISTORY: Record<string, Assessment[]> = {
  rfh: [
    { date: "06 Nov 2026", basis: "FY 2024-25", status: "ready", change: "New filing" },
    { date: "06 Nov 2026", basis: "—", status: "retried", change: "Temporary problem, retried automatically" },
    { date: "05 Nov 2026", basis: "—", status: "retried", change: "Temporary problem, retried automatically" },
  ],
};

/* ---------- Company page ----------
   Everything here is about the company itself and mirrors data the portal already holds: the MCA master record,
   the founders (mock/talent.ts) and the documents the founder adds. Nothing is estimated, and
   nothing here belongs to a KPI. */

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
  industry: "Education",
  sellsTo: "Schools and organisations (B2B)",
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

/** About text: what the company is and does, in plain words. */
export const COMPANY_ABOUT = {
  summary: "An edtech services company working with schools, registered in Karnataka.",
  paragraphs: [
    "Samparkisu Private Limited is a private limited company, incorporated in Karnataka on 11 December 2021. It sells learning services to schools and other organisations.",
  ],
  /** Where revenue comes from, as the founder lists it in the MIS. */
  offerings: ["Paid schools", "Online classes", "Learning kits", "Teacher training", "CSR-funded placements"],
  more: [
    "In FY 2024-25 it reported revenue of ₹9.93 lakh, up 68.3% on the year before, and an operating profit of ₹36,500. Filings for FY 2022-23 to FY 2024-25 are on record; the FY 2021-22 filing couldn't be read.",
    "The company record comes from the Ministry of Corporate Affairs and can't be edited here.",
  ],
};

/* ---------- Documents ----------
   What the founder adds: one pitch deck and one MIS for each financial year. The current year comes first. */

export type DocumentKind = "deck" | "mis";

export interface DocumentFile {
  name: string;
  size: string;
  added: string;
  /** Added on this visit, not uploaded yet: can still be removed. */
  fresh?: boolean;
}

export interface DocumentSlot {
  kind: DocumentKind;
  file?: DocumentFile;
}

export interface DocumentYear {
  fy: string;
  current: boolean;
  slots: DocumentSlot[];
}

/** What each kind of document is, what we accept, and the largest file. */
export const DOCUMENT_KINDS: Record<DocumentKind, { name: string; what: string; formats: string; extensions: string[]; maxMb: number }> = {
  deck: { name: "Pitch deck", what: "The deck you show investors this year", formats: "PDF, PPT or PPTX", extensions: ["pdf", "ppt", "pptx"], maxMb: 150 },
  mis: { name: "MIS", what: "Your monthly management accounts: revenue, costs and cash", formats: "PDF, XLSX or CSV", extensions: ["pdf", "xlsx", "csv"], maxMb: 20 },
};

export const COMPANY_DOCUMENTS: DocumentYear[] = [
  { fy: "FY 2026-27", current: true, slots: [{ kind: "deck" }, { kind: "mis" }] },
  {
    fy: "FY 2025-26",
    current: false,
    slots: [
      { kind: "deck", file: { name: "Samparkisu-deck-2025.pdf", size: "8.4 MB", added: "02 Nov 2026" } },
      { kind: "mis", file: { name: "MIS-FY25-26.xlsx", size: "312 KB", added: "02 Nov 2026" } },
    ],
  },
];
