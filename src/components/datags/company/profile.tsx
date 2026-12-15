/*
  Company page, top: a profile card in the shape of a people profile.

    Cover          aurora wash in the theme's aura colours, light beams, a dot grid and two glossy orbs. Decorative.
    Identity       monogram tile overlapping the cover with an MCA-verified seal, name, one-line summary, CIN chip,
                   and actions: ⋯ (copy CIN, copy address, open MCA), Add documents (jumps to the section below),
                   Download record (CSV).
    Company record About (what it sells, Read more) beside a facts grid, then the CIN split into its parts.

  Every value comes from COMPANY_RECORD / COMPANY_ABOUT / CIN_PARTS (data/kpi-pages.ts). Nothing here is per KPI.
*/
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopySimpleIcon,
  DotsThreeIcon,
  DownloadSimpleIcon,
  MapPinIcon,
  SealCheckIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { CIN_PARTS, COMPANY_ABOUT, COMPANY_RECORD } from "@/data/kpi-pages";
import { Button, Pill } from "../primitives";

const EASE = [0.16, 1, 0.3, 1] as const;
const R = COMPANY_RECORD;

/* ---------- helpers ---------- */

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** "4 years, 11 months" since the ISO date. */
function age(iso: string, now = new Date()) {
  const from = new Date(iso);
  let months = (now.getFullYear() - from.getFullYear()) * 12 + (now.getMonth() - from.getMonth());
  if (now.getDate() < from.getDate()) months -= 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  return [y ? part(y, "year") : "", m ? part(m, "month") : ""].filter(Boolean).join(", ") || "Less than a month";
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* clipboard can be blocked; the confirmation still shows */
  }
}

function downloadRecord() {
  const rows: [string, string][] = [
    ["Legal name", R.legalName],
    ["CIN", R.cin],
    ["Incorporated", formatDate(R.incorporated)],
    ["Legal form", R.legalForm],
    ["State", `${R.state}, ${R.country}`],
    ["Registered office", R.registeredOffice],
    ["Paid-up capital", R.paidUpCapital],
    ["Industry", R.industry],
    ["Sells to", R.sellsTo],
    ["What it sells", COMPANY_ABOUT.offerings.join("; ")],
    ["Synced from MCA", R.syncedOn],
  ];
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = ["Field,Value", ...rows.map(([k, v]) => `${esc(k)},${esc(v)}`)].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${R.displayName.toLowerCase().replace(/\s+/g, "-")}-company-record.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- cover + identity ---------- */

function Cover() {
  return (
    <div aria-hidden className="relative h-36 overflow-hidden sm:h-[208px]">
      <div className="absolute inset-0 bg-[radial-gradient(55%_95%_at_10%_15%,var(--color-aura-violet),transparent_70%),radial-gradient(45%_80%_at_46%_115%,var(--color-aura-sky),transparent_70%),radial-gradient(40%_85%_at_84%_-5%,var(--color-aura-rose),transparent_70%),radial-gradient(35%_70%_at_100%_100%,var(--color-aura-peach),transparent_72%),linear-gradient(180deg,#f3f1ff,#fbfaff)]" />
      <div className="beams absolute inset-0 opacity-80" />
      <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(var(--color-plot-dot)_1px,transparent_1.3px)] [background-size:14px_14px] [mask-image:linear-gradient(90deg,transparent_30%,black_78%)]" />
      <span className="orb absolute -right-20 -top-28 size-[280px] sm:-right-10 sm:-top-32 sm:size-[380px]" />
      <span className="orb absolute right-[34%] top-[46%] size-12 opacity-90 sm:right-[38%] sm:size-[72px]" />
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white/60 to-transparent" />
    </div>
  );
}

function Logo() {
  return (
    <div className="relative z-10 -mt-12 w-fit shrink-0 sm:-mt-16">
      <div className="grid size-24 place-items-center rounded-[28px] bg-white p-1.5 shadow-card ring-1 ring-line sm:size-[124px] sm:rounded-[34px]">
        <div className="relative grid size-full place-items-center overflow-hidden rounded-[22px] bg-[#161616] sm:rounded-[28px]">
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_70%_at_30%_110%,color-mix(in_oklab,var(--color-data)_65%,transparent),transparent_70%),radial-gradient(60%_50%_at_90%_0%,color-mix(in_oklab,var(--color-aura-rose)_35%,transparent),transparent_70%)]" />
          <span aria-hidden className="relative text-[42px] font-medium leading-none tracking-[-0.05em] text-white sm:text-[54px]">
            {R.monogram}
          </span>
        </div>
      </div>
      <span
        title="Verified with MCA"
        className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full bg-white shadow-float sm:size-10"
      >
        <SealCheckIcon weight="fill" aria-hidden className="size-7 text-data sm:size-8" />
        <span className="sr-only">Verified with MCA</span>
      </span>
    </div>
  );
}

function CinChip() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copyText(R.cin);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      aria-label={`Copy CIN ${R.cin}`}
      className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-white px-3 text-xs transition hover:border-ink/25 active:scale-[0.98]"
    >
      <span className="text-ink-3">CIN</span>
      <span className="tabular font-medium text-ink">{R.cin}</span>
      {copied ? <CheckIcon className="size-3.5 text-pos" aria-hidden /> : <CopySimpleIcon className="size-3.5 text-ink-3" aria-hidden />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

/** ⋯ menu: the quieter actions. Closes on Escape and on a click outside, like the KPI switcher. */
function MoreMenu() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = async (label: string, text: string) => {
    await copyText(text);
    setDone(label);
    setTimeout(() => {
      setDone(null);
      setOpen(false);
    }, 900);
  };

  const item = "flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-sunk";
  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-label="More actions"
        title="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="grid size-10 place-items-center rounded-full border border-line-2 bg-white text-ink transition-[transform,border-color] duration-150 hover:border-ink/30 active:scale-95"
      >
        <DotsThreeIcon weight="bold" className="size-5" aria-hidden />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: EASE }}
            className="absolute right-0 top-[calc(100%+8px)] z-40 w-[248px] origin-top-right rounded-2xl border border-line bg-white p-1.5 shadow-float max-sm:left-0 max-sm:right-auto max-sm:origin-top-left"
          >
            <button role="menuitem" type="button" className={item} onClick={() => copy("cin", R.cin)}>
              {done === "cin" ? <CheckIcon className="size-4 text-pos" aria-hidden /> : <CopySimpleIcon className="size-4 text-ink-3" aria-hidden />}
              {done === "cin" ? "CIN copied" : "Copy CIN"}
            </button>
            <button role="menuitem" type="button" className={item} onClick={() => copy("address", R.registeredOffice)}>
              {done === "address" ? <CheckIcon className="size-4 text-pos" aria-hidden /> : <MapPinIcon className="size-4 text-ink-3" aria-hidden />}
              {done === "address" ? "Address copied" : "Copy registered office"}
            </button>
            <a role="menuitem" href={R.mcaUrl} target="_blank" rel="noreferrer" className={item} onClick={() => setOpen(false)}>
              <ArrowUpRightIcon className="size-4 text-ink-3" aria-hidden />
              Open the MCA website
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Identity() {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-5 px-5 pb-7 sm:px-8 lg:flex-row lg:items-start lg:gap-6">
      <Logo />
      <div className="min-w-0 flex-1 lg:pt-5">
        <h1 id="company-name" className="text-[28px] font-medium leading-[1.1] tracking-[-0.03em] text-ink sm:text-[34px]">
          {R.displayName}
        </h1>
        <p className="mt-2 max-w-[60ch] text-[15px] text-ink-2">{COMPANY_ABOUT.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <CinChip />
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
            <SealCheckIcon weight="fill" className="size-3.5 text-data" aria-hidden />
            Synced from MCA · {R.syncedOn}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 lg:pt-5">
        <MoreMenu />
        <a
          href="#documents"
          onClick={(e) => {
            // Scroll even when the URL already ends in #documents (a hash that doesn't change triggers nothing).
            const el = document.getElementById("documents");
            if (!el) return;
            e.preventDefault();
            el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          }}
          className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line-2 bg-white px-4 text-[13px] font-medium text-ink transition-[transform,border-color] duration-150 hover:border-ink/30 active:scale-[0.98] max-sm:flex-1"
        >
          <UploadSimpleIcon className="size-4" aria-hidden />
          Add documents
        </a>
        <Button variant="primary" onClick={downloadRecord} className="px-4 max-sm:flex-1">
          <DownloadSimpleIcon className="size-4" aria-hidden />
          Download record
        </Button>
      </div>
    </div>
  );
}

/* ---------- company record ---------- */

function IndiaFlag() {
  return (
    <svg aria-hidden viewBox="0 0 18 12" className="h-3 w-[18px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-ink/10">
      <rect width="18" height="4" fill="#FF9933" />
      <rect y="4" width="18" height="4" fill="#FFFFFF" />
      <rect y="8" width="18" height="4" fill="#138808" />
      <circle cx="9" cy="6" r="1.45" fill="none" stroke="#000080" strokeWidth="0.45" />
    </svg>
  );
}

function About() {
  const [more, setMore] = useState(false);
  const reduce = useReducedMotion();
  const moreId = useId();
  return (
    <div className="min-w-0">
      <h3 className="text-[15px] font-medium text-ink">About</h3>
      <div className="mt-3 flex max-w-[64ch] flex-col gap-3.5 text-[15px] leading-[1.65] text-ink-2">
        {COMPANY_ABOUT.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div>
          <h4 className="text-[13px] text-ink-3">What it sells</h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COMPANY_ABOUT.offerings.map((o) => (
              <li key={o} className="rounded-full bg-white px-3 py-1 text-[13px] font-medium text-ink ring-1 ring-line">
                {o}
              </li>
            ))}
          </ul>
        </div>
        <AnimatePresence initial={false}>
          {more ? (
            <motion.div
              id={moreId}
              key="more"
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
              className="flex flex-col gap-3.5 overflow-hidden"
            >
              {COMPANY_ABOUT.more.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <button
        type="button"
        aria-expanded={more}
        aria-controls={moreId}
        onClick={() => setMore((v) => !v)}
        className="mt-4 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] transition-colors hover:decoration-ink"
      >
        {more ? "Show less" : "Read more"}
      </button>
    </div>
  );
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="mt-1.5 text-[15px] font-medium leading-snug text-ink">{children}</dd>
    </div>
  );
}

function Facts() {
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
      <Fact label="Location">
        <span className="inline-flex items-center gap-2">
          <IndiaFlag />
          {R.state}, IN
        </span>
      </Fact>
      <Fact label="Incorporated">
        <span className="tabular">{formatDate(R.incorporated)}</span>
        <span className="mt-0.5 block text-xs font-normal text-ink-3">{age(R.incorporated)} ago</span>
      </Fact>
      <Fact label="Legal form">Private limited</Fact>
      <Fact label="Paid-up capital">
        <span className="tabular">{R.paidUpCapital}</span>
      </Fact>
      <Fact label="Industry">{R.industry}</Fact>
      <Fact label="Sells to">{R.sellsTo}</Fact>
      <Fact label="Registered office" wide>
        <span className="flex items-start gap-2">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden />
          <span>{R.registeredOffice}</span>
        </span>
      </Fact>
      <Fact label="Source" wide>
        <a
          href={R.mcaUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 underline decoration-line-2 underline-offset-[5px] transition-colors hover:decoration-ink"
        >
          Ministry of Corporate Affairs
          <ArrowUpRightIcon className="size-3.5" aria-hidden />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Fact>
    </dl>
  );
}

function CinDecoded() {
  return (
    <div className="mt-8 rounded-[20px] bg-panel p-4 ring-1 ring-line sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-medium text-ink">Your CIN, decoded</h3>
        <span className="tabular text-xs text-ink-3">{R.cin}</span>
      </div>
      <ol className="mt-3 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 lg:grid-cols-6">
        {CIN_PARTS.map((p) => (
          <li key={p.code} className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-line">
            <span className="tabular block text-[15px] font-medium tracking-[0.04em] text-ink">{p.code}</span>
            <span className="mt-0.5 block text-[11px] leading-tight text-ink-3">{p.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CompanyProfileCard() {
  return (
    <article aria-labelledby="company-name" className="card overflow-hidden">
      <Cover />
      <Identity />
      <section aria-labelledby="company-record-title" className="border-t border-line px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="company-record-title" className="text-[19px] font-medium tracking-[-0.02em] text-ink">
              Company record
            </h2>
            <p className="mt-1 text-[13px] text-ink-3">What MCA has on file. Read-only; contact support if anything is wrong.</p>
          </div>
          <Pill tone="accent">Verified with MCA</Pill>
        </div>
        <div className="mt-6 grid gap-10 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-14">
          <About />
          <Facts />
        </div>
        <CinDecoded />
      </section>
    </article>
  );
}
