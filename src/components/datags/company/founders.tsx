/*
  Company page: the founders and the team size.

    Header      how many people work at the company today, founders included.
    Per founder initials, name and role, how long they worked before this company, then the roles they held,
                newest first, as a short path. Nothing here is scored.

  Founders and team size come from mock/talent.ts, the same record the rest of the portal reads.
*/
import { cn } from "@/lib/utils";
import { formatMonths } from "@/lib/skill-fit";
import { FOUNDERS, TEAM_NOW } from "@/data/mock/talent";
import { Card, CardTitle } from "../primitives";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

type Founder = (typeof FOUNDERS)[number];

function FounderCard({ founder }: { founder: Founder }) {
  const total = founder.career.reduce((n, r) => n + r.months, 0);
  const roles = [...founder.career].reverse();
  return (
    <li className="flex flex-col rounded-[20px] bg-white p-5 ring-1 ring-line sm:p-6">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-[#161616] text-[15px] font-medium tracking-[-0.02em] text-white"
        >
          {initials(founder.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-medium leading-snug tracking-[-0.01em] text-ink">{founder.name}</h3>
          <p className="text-[13px] text-ink-3">
            {founder.role}
            <span className="tabular sm:hidden"> · {formatMonths(total)} of experience</span>
          </p>
        </div>
        <p className="shrink-0 text-right max-sm:hidden">
          <span className="tabular block text-[17px] font-medium tracking-[-0.02em] text-ink">{formatMonths(total)}</span>
          <span className="block text-[11px] text-ink-3">of experience</span>
        </p>
      </div>

      <h4 className="sr-only">Roles before {founder.name.split(" ")[0]} started the company, newest first</h4>
      <ol className="mt-5 flex flex-col border-t border-line pt-4">
        {roles.map((r, i) => (
          <li key={`${r.title}-${r.org}`} className="relative flex gap-3 pb-4 last:pb-0">
            <span aria-hidden className="relative flex w-3 shrink-0 justify-center">
              <span className={cn("relative z-10 mt-[7px] size-[7px] rounded-full", i === 0 ? "bg-data" : "bg-ink/25")} />
              {i < roles.length - 1 ? <span className="absolute bottom-[-7px] top-[18px] w-px bg-line-2" /> : null}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium leading-snug text-ink">
                {r.title}
                {r.founded ? <span className="ml-2 text-xs font-normal text-ink-3">Founded it</span> : null}
              </p>
              <p className="mt-0.5 text-[13px] text-ink-3">
                {r.org} <span className="tabular whitespace-nowrap">· {formatMonths(r.months)}</span>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </li>
  );
}

export function FoundersCard() {
  return (
    <Card className="p-6 sm:p-7">
      <CardTitle
        id="founders-title"
        title="Founders"
        sub="Who started the company and what they did before it."
        action={
          <p className="shrink-0 text-right">
            <span className="tabular block text-[22px] font-medium leading-none tracking-[-0.03em] text-ink">{TEAM_NOW}</span>
            <span className="mt-1 block text-xs text-ink-3">people on the team</span>
          </p>
        }
      />
      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {FOUNDERS.map((f) => (
          <FounderCard key={f.id} founder={f} />
        ))}
      </ul>
    </Card>
  );
}
