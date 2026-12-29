import { NavLink } from "react-router-dom";
import type { Change } from "@/data/mock/kpi-api";
import { ChangeIndicator } from "@/components/datags/kpi/change";
import "./kpi-branches.css";

/*
  The KPI list in the sidebar, after BranchedMenu from React Bits (reactbits.dev): a trunk with a rounded branch to each
  KPI, and a violet line that draws from the top to the open one. The rows stay links. Under each name, its score out of
  100 and how it moved since the last period, the same figures as the KPI page.
*/
const PAD = 4;
const ROW = 52;
const GAP = 4;
/** Under the KPIs row's icon: its 12px of padding and half of its 20px icon. */
const TRUNK = 22;
const REACH = 34;
const R = 8;

const rowY = (i: number) => PAD + i * (ROW + GAP) + ROW / 2;
const turn = (i: number) => `V ${rowY(i) - R} A ${R} ${R} 0 0 0 ${TRUNK + R} ${rowY(i)} H ${REACH}`;
const lengthTo = (i: number) => rowY(i) - R + (Math.PI * R) / 2 + (REACH - TRUNK - R);

export interface KpiBranch {
  id: string;
  name: string;
  to: string;
  active: boolean;
  score?: string;
  change?: Change | null;
}

export function KpiBranches({ kpis, onNavigate }: { kpis: KpiBranch[]; onNavigate?: () => void }) {
  const height = PAD * 2 + kpis.length * ROW + (kpis.length - 1) * GAP;
  return (
    <div className="kpi-branches" style={{ height }}>
      <svg className="kpi-branches__lines" width={REACH} height={height} aria-hidden="true">
        {kpis.map((k, i) => (
          <path key={k.id} className="kpi-branches__base" d={`M ${TRUNK} ${i ? rowY(i - 1) - R : 0} ${turn(i)}`} />
        ))}
        {kpis.map((k, i) => (
          <path
            key={k.id}
            className="kpi-branches__reach"
            d={`M ${TRUNK} 0 ${turn(i)}`}
            style={{ strokeDasharray: lengthTo(i), strokeDashoffset: k.active ? 0 : lengthTo(i) }}
          />
        ))}
      </svg>
      <ul>
        {kpis.map((k) => (
          <li key={k.id}>
            <NavLink to={k.to} onClick={onNavigate} title={k.change ? `${k.name}: compared with ${k.change.comparedTo}` : k.name} data-active={k.active ? "" : undefined} className="kpi-branches__item">
              <span className="kpi-branches__name">{k.name}</span>
              {k.score ? (
                <span className="kpi-branches__score">
                  <span className="sr-only">, score </span>
                  {k.score}
                  <span className="sr-only"> out of 100. </span>
                  {k.change ? <ChangeIndicator change={k.change} showComparison={false} /> : null}
                  {k.change ? <span className="sr-only"> since {k.change.comparedTo}</span> : null}
                </span>
              ) : null}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
