import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { SidePanel } from "@/components/datags/side-panel";

/** The four parts of the method, as placeholders until the scoring team signs off the wording. */
const SECTIONS = [
  { id: "measures", title: "Measures used", body: "Which measures go into this score, and where each one comes from." },
  { id: "weights", title: "Weights", body: "How much each measure counts towards the score out of 100." },
  { id: "unscored", title: "Unscored measures", body: "Measures we show but leave out of the score, and why." },
  { id: "age", title: "Data age", body: "How recent the filings behind the score are, and when they were last checked." },
];

function ToBeConfirmed() {
  return (
    <span className="inline-flex h-6 items-center rounded-md border border-dashed border-line-2 px-2 text-xs font-medium text-ink-2">
      To be confirmed
    </span>
  );
}

/** "How it's worked out": a button that opens the method in a side panel. */
export function HowWorkedOut({ kpiName, hideWeights, className }: { kpiName: string; /** Compliance never shows its weights. */ hideWeights?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(skiperUnderline, "min-h-6 whitespace-nowrap text-[13px] font-medium text-ink", className)}
      >
        How it’s worked out
      </button>
      <SidePanel
        open={open}
        onClose={close}
        title="How it’s worked out"
        description={`The method behind the ${kpiName} score. The details below are still being written.`}
      >
        <ol className="flex flex-col gap-6">
          {SECTIONS.filter((s) => !(hideWeights && s.id === "weights")).map((s) => (
            <li key={s.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-medium text-ink">{s.title}</h3>
                <ToBeConfirmed />
              </div>
              <p className="text-sm leading-[1.6] text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </SidePanel>
    </>
  );
}
