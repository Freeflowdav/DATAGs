import { Link } from "react-router-dom";
import { DatabaseIcon } from "@phosphor-icons/react";
import { SAMPLE_DATA } from "@/config/app";
import { useV2 } from "@/lib/v2";

/** The persistent "Sample data" label in the top bar. Controlled by SAMPLE_DATA in src/config/app.ts. */
export function SampleDataLabel() {
  const v2 = useV2();
  if (!v2 || !SAMPLE_DATA) return null;
  return (
    <Link
      to="/help#sample"
      title="Sample data"
      className="inline-flex h-7 min-w-7 shrink-0 justify-center items-center gap-1.5 rounded-md border border-dashed border-ink/25 bg-surface px-2 text-xs font-medium text-ink transition-colors hover:border-ink/50"
    >
      <DatabaseIcon className="size-3.5 text-ink-2" aria-hidden />
      {/* Phones: icon only, so the top bar's buttons keep their room. */}
      <span className="hidden sm:inline">Sample data</span>
      <span className="sr-only">
        <span className="sm:hidden">Sample data</span>: some numbers are examples. What this means
      </span>
    </Link>
  );
}
