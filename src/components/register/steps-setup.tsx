/*
  "Set up your company", after the director is verified.

    ConfirmStep    the MCA record, read-only: legal name, CIN, incorporated, address, industry, paid-up capital.
                   Long MCA values (industry descriptions run to several lines) are clamped with "Show all".
    BusinessStep   who the company sells to (six types; locked after the first assessment), what happens next, and
                   consent to fetch the filings.
    DocumentsStep  the pitch deck and MIS, and the month the deck's figures are from; starts the first assessment.

  The primary action stays grey until the step is complete, and the line under it says what is still missing.
*/
import { useState, type FormEvent, type ReactNode } from "react";
import { PresentationChartIcon, TableIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { MockCompany } from "@/data/mock/registry";
import { Checkbox, DemoHint, INLINE_LINK, LockNote, PrimaryButton, SelectInput, TextButton } from "./fields";
import { UploadSlot } from "./upload-slot";
import { BUSINESS_TYPES, type BusinessType, type DocMeta, type RegState } from "./flow";
import { SUPPORT_HREF } from "./steps-verify";

/* ---------- setup 1 · confirm your company ---------- */

function LongValue({ text, limit = 110 }: { text: string; limit?: number }) {
  const [open, setOpen] = useState(false);
  if (text.length <= limit) return <>{text}</>;
  return (
    <>
      <span className={cn("block", !open && "line-clamp-2")}>{text}</span>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn(INLINE_LINK, "mt-1 text-[12.5px]")}>
        {open ? "Show less" : "Show all"}
      </button>
    </>
  );
}

export function ConfirmStep({ company, onDone }: { company: MockCompany; onDone: () => void }) {
  const rows: [string, ReactNode][] = [
    ["Legal name", company.name],
    ["CIN", <span className="font-mono text-[13px]">{company.cin}</span>],
    ["Incorporated", <span className="tabular-nums">{company.incorporated}</span>],
    ["Address", company.address],
    ["Industry", <LongValue text={company.industry} />],
    ["Paid-up capital", <span className="tabular-nums">{company.paidUpCapital}</span>],
  ];
  return (
    <div className="flex flex-col gap-6">
      <dl className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-white text-[13.5px] leading-snug">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-0.5 px-4 py-3 @sm:grid-cols-[120px_minmax(0,1fr)] @sm:gap-4">
            <dt className="text-ink-3">{k}</dt>
            <dd className="min-w-0 text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col items-start gap-4">
        <PrimaryButton type="button" onClick={onDone} autoFocus>
          Looks right, continue
        </PrimaryButton>
        <p className="text-[13px] text-ink-2">
          Something wrong?{" "}
          <a href={SUPPORT_HREF} className={INLINE_LINK}>
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}

/* ---------- setup 2 · business type ---------- */

const NEXT = [
  "We read your annual filings from MCA.",
  "We score your revenue and financial health against comparable companies.",
  "Your first result takes a few minutes.",
];

export function BusinessStep({
  initial,
  initialConsent,
  onDone,
  onBack,
}: {
  initial: BusinessType | null;
  initialConsent: boolean;
  onDone: (type: BusinessType, consent: boolean) => void;
  onBack: () => void;
}) {
  const [type, setType] = useState<BusinessType | null>(initial);
  const [consent, setConsent] = useState(initialConsent);
  const missing = !type && !consent ? "Pick who you sell to and tick the box to continue." : !type ? "Pick who you sell to." : !consent ? "Tick the box to continue." : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (type && consent) onDone(type, consent);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Who do you sell to?</legend>
        <div className="grid grid-cols-2 gap-2 @sm:grid-cols-3">
          {BUSINESS_TYPES.map((b) => {
            const on = type === b.id;
            return (
              <label
                key={b.id}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center rounded-[14px] border px-2 py-3 text-center transition-[border-color,background-color,box-shadow] duration-150",
                  on ? "border-action bg-action-50 shadow-[0_0_0_3px_var(--color-action-100)]" : "border-line-2 bg-white hover:border-ink/25",
                )}
              >
                <input type="radio" name="business" value={b.id} checked={on} onChange={() => setType(b.id)} className="peer sr-only" />
                <span className={cn("text-[14.5px] font-medium tracking-[0.02em]", on ? "text-action-700" : "text-ink")}>{b.id}</span>
                <span className={cn("mt-0.5 text-[12px]", on ? "text-action-700" : "text-ink-3")}>{b.hint}</span>
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[14px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action" />
              </label>
            );
          })}
        </div>
        <LockNote>You can’t change this after your first assessment.</LockNote>
      </fieldset>

      <div className="border-t border-line pt-6">
        <h2 className="text-[13.5px] font-medium text-ink">What happens next</h2>
        <ol className="mt-2 flex flex-col gap-2 text-[13px] leading-snug text-ink-2">
          {NEXT.map((t, i) => (
            <li key={t} className="flex gap-2.5">
              <span className="w-3 shrink-0 tabular-nums text-ink-3">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>

      <Checkbox checked={consent} onChange={setConsent}>
        I agree to Datags fetching and processing my company’s filings from MCA.
      </Checkbox>

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <PrimaryButton type="submit" disabled={Boolean(missing)} aria-describedby="business-status">
            Continue
          </PrimaryButton>
          <TextButton onClick={onBack}>Back</TextButton>
        </div>
        <p id="business-status" className="text-[12.5px] text-ink-3" aria-live="polite">
          {missing ?? ""}
        </p>
      </div>
    </form>
  );
}

/* ---------- setup 3 · documents ---------- */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const SAMPLE_DECK: DocMeta = { name: "Samparkisu_Pitch_Deck_FY26.pdf", size: 2_240_000, kind: "PDF" };
const SAMPLE_MIS: DocMeta = { name: "Samparkisu_MIS_Nov_2026.xlsx", size: 188_000, kind: "XLSX" };

export function DocumentsStep({
  deck,
  mis,
  asOf,
  onChange,
  onStart,
  onLater,
}: {
  deck: DocMeta | null;
  mis: DocMeta | null;
  asOf: RegState["asOf"];
  onChange: (patch: Partial<Pick<RegState, "deck" | "mis" | "asOf">>) => void;
  onStart: () => Promise<void> | void;
  onLater: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth() + 1;
  const years = [thisYear, thisYear - 1, thisYear - 2];

  const missing =
    !deck && !mis
      ? "Add both documents to start."
      : !deck
        ? "Add your pitch deck to start."
        : !mis
          ? "Add your MIS to start."
          : !asOf.month || !asOf.year
            ? "Pick the month your deck’s figures are from."
            : null;

  const start = async () => {
    if (missing) return;
    setBusy(true);
    await onStart();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <UploadSlot label="Pitch deck" icon={PresentationChartIcon} kinds={["PDF", "PPTX", "PPT"]} maxMb={25} formats="PDF or PPTX · up to 25 MB" value={deck} onChange={(v) => onChange({ deck: v })} />
        <UploadSlot label="MIS" icon={TableIcon} kinds={["PDF", "XLSX", "XLS", "CSV"]} maxMb={20} formats="PDF, XLSX or CSV · up to 20 MB" value={mis} onChange={(v) => onChange({ mis: v })} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-[13px] font-medium text-ink">When are this deck’s figures from?</legend>
        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-2.5">
          <SelectInput
            aria-label="Month"
            aria-describedby="as-of-hint"
            required
            value={asOf.month ?? ""}
            onChange={(e) => onChange({ asOf: { ...asOf, month: e.target.value ? Number(e.target.value) : null } })}
          >
            <option value="" disabled>
              Month
            </option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1} disabled={asOf.year === thisYear && i + 1 > thisMonth}>
                {m}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            aria-label="Year"
            aria-describedby="as-of-hint"
            required
            value={asOf.year ?? ""}
            onChange={(e) => {
              const year = e.target.value ? Number(e.target.value) : null;
              // A month that hasn't ended yet can't hold actual figures.
              const month = year === thisYear && asOf.month && asOf.month > thisMonth ? null : asOf.month;
              onChange({ asOf: { month, year } });
            }}
          >
            <option value="" disabled>
              Year
            </option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </SelectInput>
        </div>
        <p id="as-of-hint" className="text-[12.5px] leading-snug text-ink-3">
          The month of the latest actual figures in your deck, such as its ‘data as of’ month. We compare it with your filed accounts.
        </p>
      </fieldset>

      <LockNote>Used only for your assessment. Replace them any time in Company.</LockNote>

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <PrimaryButton type="button" onClick={start} disabled={Boolean(missing)} busy={busy} busyLabel="Starting your assessment…" aria-describedby="docs-status">
            Start my first assessment
          </PrimaryButton>
          <TextButton onClick={onLater} disabled={busy}>
            Later
          </TextButton>
        </div>
        <p id="docs-status" className="text-[12.5px] text-ink-3" aria-live="polite">
          {missing ?? "Takes a few minutes. We’ll email you when it’s ready."}
        </p>
      </div>

      {!deck || !mis ? (
        <DemoHint>
          No backend yet: files stay in your browser.{" "}
          <button type="button" className={INLINE_LINK} onClick={() => onChange({ deck: deck ?? SAMPLE_DECK, mis: mis ?? SAMPLE_MIS })}>
            Use sample files
          </button>
        </DemoHint>
      ) : null}
    </div>
  );
}
