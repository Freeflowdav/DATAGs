import { useEffect, type ReactNode } from "react";

/** Page heading used by the top-level pages. */
export function PageTitle({
  title,
  sub,
  eyebrow,
  docTitle,
}: {
  title: string;
  sub?: string;
  eyebrow?: ReactNode;
  /** Browser tab title, when it should say more than the heading (e.g. include "KPI RFH"). */
  docTitle?: string;
}) {
  useEffect(() => {
    document.title = `${docTitle ?? title} · Datags`;
  }, [title, docTitle]);
  return (
    <header className="pb-2 sm:pb-4">
      {eyebrow ? <div className="mb-3">{eyebrow}</div> : null}
      <h1 className="text-[36px] font-medium leading-[1.05] tracking-[-0.035em] text-ink sm:text-[52px]">{title}</h1>
      {sub ? <p className="mt-3 max-w-[62ch] text-[15px] text-ink-2">{sub}</p> : null}
    </header>
  );
}
