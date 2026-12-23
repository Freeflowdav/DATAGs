/*
  Review switch (v2), 4.11: the Documents card with a state for every file.

    Uploading    percentage and bar, Cancel
    Reading      arrived, being read, Cancel
    Used in score
    Couldn't read, with the reason and what to do next

  The file types and size limits for the pitch deck and MIS are the same as before (DOCUMENT_KINDS). The FY 2021-22
  filing has its own slot at the top, so the notification and every "upload FY 2021-22" link have somewhere to land.
*/
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  FileTextIcon,
  TrashIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
  XIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { COMPANY_DOCUMENTS, DOCUMENT_KINDS } from "@/data/kpi-pages";
import {
  cancelUpload,
  FILING_ANCHOR,
  FILING_KEY,
  removeUpload,
  slotKey,
  startUpload,
  UNREADABLE_FILING,
  useUploads,
  type Upload,
} from "@/lib/uploads";
import { fileIcon, formatSize, KIND_ICON, problemWith, today, type FileSpec } from "../company/documents";
import { Button, Card, CardTitle, Pill } from "../primitives";

const FILING_SPEC: FileSpec = {
  name: "MCA filing",
  noun: "MCA filing",
  what: "Your annual accounts (AOC-4) for the year",
  formats: "PDF",
  extensions: ["pdf"],
  maxMb: 20,
};

/** The file's state: an icon and words, never colour alone. */
export function UploadState({ upload }: { upload: Pick<Upload, "status" | "progress" | "reason" | "next"> }) {
  const { status, progress = 0, reason, next } = upload;
  if (status === "uploading") {
    return (
      <div>
        <p className="tabular flex items-center gap-1.5 text-[13px] font-medium text-ink">
          <UploadSimpleIcon className="size-4" aria-hidden />
          Uploading, {progress}%
        </p>
        <div role="progressbar" aria-label="Upload" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full origin-left rounded-full bg-action transition-transform duration-200" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>
    );
  }
  if (status === "reading") {
    return (
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
        <CircleNotchIcon className="size-4 animate-spin" aria-hidden />
        Reading the file
      </p>
    );
  }
  if (status === "used") {
    return (
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-pos">
        <CheckCircleIcon weight="fill" className="size-4" aria-hidden />
        Used in score
      </p>
    );
  }
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-warn">
        <WarningCircleIcon weight="fill" className="size-4" aria-hidden />
        Couldn’t read
      </p>
      <p className="mt-1 text-[13px] leading-normal text-ink-2">
        {reason} {next}
      </p>
    </div>
  );
}

function Slot({
  id,
  fy,
  spec,
  emptyIcon: EmptyIcon,
  storeKey,
  upload,
  problem,
}: {
  id?: string;
  fy: string;
  spec: FileSpec;
  emptyIcon: PhosphorIcon;
  storeKey: string;
  upload?: Upload;
  /** Why the copy we already have can't be used, shown until a file is added. */
  problem?: { reason: string; next: string };
}) {
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const errorId = useId();
  const busy = upload?.status === "uploading" || upload?.status === "reading";
  const failed = upload ? upload.status === "failed" : Boolean(problem);

  // The buttons change with the state. If the focused one goes, focus stays on the slot rather than on nothing.
  useEffect(() => {
    if (hadFocus.current && document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, [upload?.status]);

  const take = (f: File | undefined) => {
    if (!f) return;
    const wrong = problemWith(f, spec);
    setError(wrong);
    if (!wrong) void startUpload(storeKey, f, { size: formatSize(f.size), added: today() });
  };
  const choose = () => input.current?.click();
  const describedBy = error ? errorId : undefined;
  const Icon = upload ? fileIcon(upload.name) : EmptyIcon;

  return (
    <div
      ref={root}
      id={id}
      tabIndex={-1}
      role="group"
      aria-labelledby={titleId}
      onFocus={() => (hadFocus.current = true)}
      onBlur={(e) => {
        // A button that unmounts blurs with nowhere to go: that still counts as having had focus.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) hadFocus.current = false;
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) take(e.dataTransfer.files?.[0]);
      }}
      className={cn(
        "flex scroll-mt-24 flex-col gap-4 rounded-[20px] p-5 outline-none transition-[box-shadow,background-color,border-color]",
        upload || problem ? "bg-surface ring-1" : "border-[1.5px] border-dashed bg-surface/60",
        over ? (upload || problem ? "ring-2 ring-action" : "border-action") : upload || problem ? (failed ? "ring-warn/40" : "ring-line") : "border-line-2",
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", upload ? "bg-data/[0.08] text-action" : "bg-sunk text-ink-2")}>
          <Icon weight={upload ? "duotone" : "regular"} className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          {upload ? (
            <>
              <p id={titleId} className="text-[13px] text-ink-3">
                {spec.name} · {fy}
              </p>
              <p className="mt-0.5 truncate text-[15px] font-medium text-ink" title={upload.name}>
                {upload.name}
              </p>
              <p className="tabular mt-0.5 text-xs text-ink-3">
                {upload.size} · {upload.fresh ? "Added today" : `Added ${upload.added}`}
              </p>
            </>
          ) : (
            <>
              <p id={titleId} className="text-[15px] font-medium text-ink">
                {spec.name}
              </p>
              <p className="mt-0.5 text-sm leading-[1.6] text-ink-2">{spec.what}</p>
            </>
          )}
        </div>
      </div>

      {upload ? <UploadState upload={upload} /> : problem ? <UploadState upload={{ status: "failed", ...problem }} /> : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {busy ? (
          <Button onClick={() => cancelUpload(storeKey)} className="h-9 px-4">
            <XIcon className="size-4" aria-hidden />
            Cancel
          </Button>
        ) : upload && !failed ? (
          <>
            <Button onClick={choose} aria-describedby={describedBy} className="h-9 px-4">
              <ArrowsClockwiseIcon className="size-4" aria-hidden />
              Replace
            </Button>
            {upload.fresh ? (
              <Button
                onClick={() => {
                  setError(null);
                  removeUpload(storeKey);
                }}
                className="h-9 px-4"
              >
                <TrashIcon className="size-4" aria-hidden />
                Remove
              </Button>
            ) : null}
          </>
        ) : (
          <>
            <Button variant="primary" onClick={choose} aria-describedby={describedBy} className="h-9 px-4">
              <UploadSimpleIcon className="size-4" aria-hidden />
              {failed ? "Upload another copy" : "Choose file"}
            </Button>
            <span className="text-xs text-ink-3">
              or drop it here · {spec.formats}, up to {spec.maxMb} MB
            </span>
          </>
        )}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-[13px] leading-snug text-warn">
          {error}
        </p>
      ) : null}
      <input
        ref={input}
        type="file"
        accept={spec.extensions.map((x) => `.${x}`).join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

const SAY = {
  uploading: "uploading",
  reading: "uploaded, reading it now",
  used: "read and used in your score",
  failed: "couldn’t be read",
} as const;

/** Says each file's new state once, without the percentages. */
function useAnnounced(files: Record<string, Upload | undefined>) {
  const [said, setSaid] = useState("");
  const last = useRef<Record<string, string | undefined>>(Object.fromEntries(Object.entries(files).map(([k, f]) => [k, f?.status])));
  useEffect(() => {
    for (const [k, f] of Object.entries(files)) {
      if (last.current[k] === f?.status) continue;
      last.current[k] = f?.status;
      if (f) setSaid(`${f.name} ${SAY[f.status]}.${f.status === "failed" ? ` ${f.reason} ${f.next}` : ""}`);
      else setSaid("File removed.");
    }
  }, [files]);
  return said;
}

export function DocumentsCardV2() {
  const files = useUploads();
  const said = useAnnounced(files);
  const current = COMPANY_DOCUMENTS.find((y) => y.current);
  const toAdd = current ? current.slots.filter((s) => files[slotKey(current.fy, s.kind)]?.status !== "used").length : 0;
  const filing = files[FILING_KEY];

  return (
    <Card className="p-6 sm:p-7">
      <CardTitle
        id="documents-title"
        title="Documents"
        sub="One pitch deck and one MIS for each financial year."
        action={current ? toAdd ? <Pill tone="warn">{toAdd} to add this year</Pill> : <Pill tone="healthy">Up to date</Pill> : null}
      />
      <div className="mt-6 flex flex-col gap-7">
        <section aria-label="FY 2021-22">
          <div className="flex items-center gap-3">
            <h3 className="text-[15px] font-medium text-ink">FY 2021-22</h3>
            {filing?.status === "used" ? null : <Pill tone="warn">1 to fix</Pill>}
          </div>
          <div className="mt-3">
            <Slot id={FILING_ANCHOR} fy="FY 2021-22" spec={FILING_SPEC} emptyIcon={FileTextIcon} storeKey={FILING_KEY} upload={filing} problem={UNREADABLE_FILING} />
          </div>
        </section>
        {COMPANY_DOCUMENTS.map((y) => (
          <section key={y.fy} aria-label={y.fy}>
            <div className="flex items-center gap-3">
              <h3 className="text-[15px] font-medium text-ink">{y.fy}</h3>
              {y.current ? <Pill tone="accent">This year</Pill> : null}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {y.slots.map((s) => {
                const k = slotKey(y.fy, s.kind);
                return <Slot key={k} fy={y.fy} spec={s.kind === "mis" ? { ...DOCUMENT_KINDS.mis, noun: "MIS" } : DOCUMENT_KINDS[s.kind]} emptyIcon={KIND_ICON[s.kind]} storeKey={k} upload={files[k]} />;
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="sr-only" role="status">
        {said}
      </p>
    </Card>
  );
}
