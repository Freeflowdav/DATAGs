/* What a company document may be: its icon, its size in words, and the plain reason a file can't be used. */
import {
  FileCsvIcon,
  FilePdfIcon,
  FilePptIcon,
  FileTextIcon,
  FileXlsIcon,
  PresentationChartIcon,
  TableIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { DOCUMENT_KINDS, type DocumentKind } from "@/data/kpi-pages";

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
