/*
  Company page: the documents the founder adds. One pitch deck and one MIS for each financial year, current year first.

    Empty slot   what the document is, what we accept, Choose file, or drop a file on the slot.
    Filled slot  the file's type icon, name, size and date, Replace, and Remove for a file added on this visit.
    Checks       the file's extension and size against DOCUMENT_KINDS, with a plain message when either is off.

  Mock only: files are kept in state for the visit and nothing is uploaded.
*/
import { useId, useRef, useState } from "react";
import {
  ArrowsClockwiseIcon,
  FileCsvIcon,
  FilePdfIcon,
  FilePptIcon,
  FileTextIcon,
  FileXlsIcon,
  PresentationChartIcon,
  TableIcon,
  TrashIcon,
  UploadSimpleIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { COMPANY_DOCUMENTS, DOCUMENT_KINDS, type DocumentFile, type DocumentKind } from "@/data/kpi-pages";
import { Button, Card, CardTitle, Pill } from "../primitives";

export const KIND_ICON: Record<DocumentKind, PhosphorIcon> = { deck: PresentationChartIcon, mis: TableIcon };

function extOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function fileIcon(name: string): PhosphorIcon {
  const ext = extOf(name);
  if (ext === "pdf") return FilePdfIcon;
  if (ext === "ppt" || ext === "pptx") return FilePptIcon;
  if (ext === "xls" || ext === "xlsx") return FileXlsIcon;
  if (ext === "csv") return FileCsvIcon;
  return FileTextIcon;
}

export function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function today() {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** `noun` is the name inside a sentence, for names that keep their capitals (MIS). */
export type FileSpec = (typeof DOCUMENT_KINDS)[DocumentKind] & { noun?: string };

/** A plain reason the file can't be used, or null when it can. */
export function problemWith(file: File, k: FileSpec) {
  const ext = extOf(file.name);
  if (!k.extensions.includes(ext)) {
    return `${ext ? `That's a .${ext} file.` : "That file has no type."} The ${k.noun ?? k.name.toLowerCase()} needs to be ${k.formats}.`;
  }
  if (file.size > k.maxMb * 1024 * 1024) {
    return `That file is ${formatSize(file.size)}. The ${k.noun ?? k.name.toLowerCase()} can be up to ${k.maxMb} MB.`;
  }
  return null;
}

const key = (fy: string, kind: DocumentKind) => `${fy}:${kind}`;

function Slot({
  fy,
  kind,
  file,
  onAdd,
  onRemove,
}: {
  fy: string;
  kind: DocumentKind;
  file?: DocumentFile;
  onAdd: (file: DocumentFile) => void;
  onRemove: () => void;
}) {
  const k = DOCUMENT_KINDS[kind];
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const errorId = useId();

  const take = (f: File | undefined) => {
    if (!f) return;
    const problem = problemWith(f, k);
    setError(problem);
    if (!problem) onAdd({ name: f.name, size: formatSize(f.size), added: today(), fresh: true });
  };

  const drop = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      take(e.dataTransfer.files?.[0]);
    },
  };

  const picker = (
    <input
      ref={input}
      type="file"
      accept={k.extensions.map((x) => `.${x}`).join(",")}
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={(e) => {
        take(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );
  const errorLine = error ? (
    <p id={errorId} role="alert" className="text-[13px] leading-snug text-warn">
      {error}
    </p>
  ) : null;

  if (file) {
    const Icon = fileIcon(file.name);
    return (
      <div
        {...drop}
        aria-labelledby={titleId}
        role="group"
        className={cn(
          "flex flex-col gap-4 rounded-[20px] bg-surface p-5 ring-1 transition-[box-shadow,background-color]",
          over ? "bg-data/[0.03] ring-2 ring-action" : "ring-line",
        )}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-data/[0.08] text-action">
            <Icon weight="duotone" className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p id={titleId} className="text-[13px] text-ink-3">
              {k.name} · {fy}
            </p>
            <p className="mt-0.5 truncate text-[15px] font-medium text-ink" title={file.name}>
              {file.name}
            </p>
            <p className="tabular mt-0.5 text-xs text-ink-3">
              {file.size} · {file.fresh ? "Added today" : `Added ${file.added}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => input.current?.click()} aria-describedby={error ? errorId : undefined} className="h-9 px-4">
            <ArrowsClockwiseIcon className="size-4" aria-hidden />
            Replace
          </Button>
          {file.fresh ? (
            <Button
              onClick={() => {
                setError(null);
                onRemove();
              }}
              className="h-9 px-4"
            >
              <TrashIcon className="size-4" aria-hidden />
              Remove
            </Button>
          ) : null}
        </div>
        {errorLine}
        {picker}
      </div>
    );
  }

  const KindIcon = KIND_ICON[kind];
  return (
    <div
      {...drop}
      aria-labelledby={titleId}
      role="group"
      className={cn(
        "flex flex-col gap-4 rounded-[20px] border-[1.5px] border-dashed p-5 transition-colors",
        over ? "border-action bg-data/[0.04]" : "border-line-2 bg-surface/60",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-sunk text-ink-2">
          <KindIcon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p id={titleId} className="text-[15px] font-medium text-ink">
            {k.name}
          </p>
          <p className="mt-0.5 text-sm leading-[1.6] text-ink-2">{k.what}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="primary" onClick={() => input.current?.click()} aria-describedby={error ? errorId : undefined} className="h-9 px-4">
          <UploadSimpleIcon className="size-4" aria-hidden />
          Choose file
        </Button>
        <span className="text-xs text-ink-3">
          or drop it here · {k.formats}, up to {k.maxMb} MB
        </span>
      </div>
      {errorLine}
      {picker}
    </div>
  );
}

export function DocumentsCard() {
  const [files, setFiles] = useState<Record<string, DocumentFile | undefined>>(() =>
    Object.fromEntries(COMPANY_DOCUMENTS.flatMap((y) => y.slots.map((s) => [key(y.fy, s.kind), s.file]))),
  );
  const [said, setSaid] = useState("");

  const current = COMPANY_DOCUMENTS.find((y) => y.current);
  const toAdd = current ? current.slots.filter((s) => !files[key(current.fy, s.kind)]).length : 0;

  return (
    <Card className="p-6 sm:p-7">
      <CardTitle
        id="documents-title"
        title="Documents"
        sub="One pitch deck and one MIS for each financial year."
        action={
          current ? toAdd ? <Pill tone="warn">{toAdd} to add this year</Pill> : <Pill tone="healthy">Up to date</Pill> : null
        }
      />
      <div className="mt-6 flex flex-col gap-7">
        {COMPANY_DOCUMENTS.map((y) => (
          <section key={y.fy} aria-label={y.fy}>
            <div className="flex items-center gap-3">
              <h3 className="text-[15px] font-medium text-ink">{y.fy}</h3>
              {y.current ? <Pill tone="accent">This year</Pill> : null}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {y.slots.map((s) => {
                const k = key(y.fy, s.kind);
                const name = DOCUMENT_KINDS[s.kind].name;
                return (
                  <Slot
                    key={k}
                    fy={y.fy}
                    kind={s.kind}
                    file={files[k]}
                    onAdd={(f) => {
                      setFiles((prev) => ({ ...prev, [k]: f }));
                      setSaid(`${name} for ${y.fy} added: ${f.name}`);
                    }}
                    onRemove={() => {
                      setFiles((prev) => ({ ...prev, [k]: undefined }));
                      setSaid(`${name} for ${y.fy} removed`);
                    }}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </Card>
  );
}
