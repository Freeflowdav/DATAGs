// KPIs: one component per live KPI, with a card for every submetric it holds, in the app's New look.
// Card parts (kpi-card) holds what they share:
// The New look scope (.dg-new-look) is in tokens.css.
//   .dg-kpi-chart .dg-kpi-ribbon .dg-kpi-bars .dg-kpi-rank .dg-kpi-people .dg-kpi-list .dg-kpi-founder .dg-kpi-table
// Composed from elsewhere: .dg-metric-section (Layout), .dg-status .dg-change .dg-skeleton .dg-error .dg-retry (Feedback), .dg-link (Actions),
// .dg-provenance (Insights), .dg-ring-chart .dg-chart-legend (Charts), .dg-measure .dg-rec .dg-delay .dg-meetings (Compliance).
// Figures are the app's sample company (src/data/mock/kpi-api.ts).
import charts from "./charts.mjs";
import compliance, { measure, pill, finding, tile, statusList, delay, delayBlock, meetings, attended, Y2024, Y2023 } from "./compliance.mjs";

const QUARTERS = ["FY23", "FY24", "FY25"].flatMap((y) => [1, 2, 3, 4].map((q) => `Q${q} ${y}`));
const num = (n) => String(n).replace("-", "−");
const r = (n) => Math.round(n * 100) / 100;

/* ---------- The card ---------- */
const status = (tone, label) => `<span class="dg-status dg-status--${tone}"><span class="dg-status__dot" aria-hidden="true"></span>${label}</span>`;
const TIP = "Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder's pitch deck.";
const source = (id, word) => `<span class="dg-provenance"><span class="dg-provenance__tag"><button class="dg-provenance__button" type="button" aria-describedby="${id}-src">${word}</button><span class="dg-provenance__tip" id="${id}-src" role="tooltip">${TIP}</span></span></span>`;
const fact = (label, value, note = "", lead = false) => `<div class="dg-metric-section__fact${lead ? " dg-metric-section__fact--lead" : ""}"><dt class="dg-metric-section__label">${label}</dt><dd class="dg-metric-section__value">${value}</dd>${note ? `<dd class="dg-metric-section__note">${note}</dd>` : ""}</div>`;
const current = (n, unit, note) => fact("Current", `<span class="dg-metric-section__lead"><span class="dg-metric-section__lead-n">${n}</span>${unit ? `<span class="dg-metric-section__lead-unit">${unit}</span>` : ""}</span>`, note, true);
const noValue = fact("Current", `<span class="dg-metric-section__lead"><span class="dg-metric-section__lead-n dg-metric-section__lead-n--none">No data</span></span>`, "", true);
const change = (tone, dir, n, unit) => fact("Change", `<span class="dg-change dg-change--${tone} dg-change--lg"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">${dir === "Up" ? "▲" : "▼"}</span><span class="dg-sr-only">${dir} </span>${n}${unit ? ` <span class="dg-change__unit">${unit}</span>` : ""}</span></span>`, "vs FY 2023-24");
const plain = (n, unit) => `<span class="dg-metric-section__plain"><span class="dg-metric-section__plain-n">${n}</span>${unit ? `<span class="dg-metric-section__plain-unit"> ${unit}</span>` : ""}</span>`;
const target = (n, unit, met) => fact("Target", plain(n, unit), met === undefined ? "" : `<span class="dg-metric-section__${met ? "met" : "not-yet"}">${met ? "Met" : "Not yet"}</span>`);
const median = (n, unit) => fact("Cohort median", plain(n, unit), "Across 64 similar startups");

const card = ({ id, index, name, pill: badge = "", def = "", facts, body, reason = "", link = false, compact = false, attrs = "" }) => `<section class="dg-new-look dg-metric-section${compact ? " dg-metric-section--compact" : ""}" id="${id}" tabindex="-1" aria-labelledby="${id}-title"${attrs}>
  <div class="dg-metric-section__inner">
    <div class="dg-metric-section__head">
      <div class="dg-metric-section__heading">
        <span class="dg-metric-section__index" aria-hidden="true">${index}</span>
        <div>
          <div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="${id}-title">${name}</h4>${badge}</div>${def ? `
          <p class="dg-metric-section__def">${def}</p>` : ""}
        </div>
      </div>${link ? `
      <a class="dg-link dg-metric-section__link" href="#">View details{{icon:ArrowUpRight}}<span class="dg-sr-only"> for ${name}</span></a>` : ""}${compact ? `
      <dl class="dg-metric-section__facts">${facts.join("")}</dl>` : ""}
    </div>
    <div class="dg-metric-section__content">${compact || !facts ? "" : `
      <dl class="dg-metric-section__facts">${facts.join("")}</dl>`}
      ${body}${reason ? `
      <p class="dg-kpi-chart__reason">${reason}</p>` : ""}
    </div>
  </div>
</section>`;

/** A chart with its caption and the same figures as a table behind View as table. */
const chart = ({ id, caption = "", sample = false, plot, legend = "", table }) => `<div class="dg-kpi-chart">
        <div class="dg-kpi-chart__head">
          <p class="dg-kpi-chart__caption">${caption}</p>
          ${sample ? `<span class="dg-kpi-chart__sample">Sample data</span>` : ""}
          <button class="dg-kpi-chart__button" type="button" aria-expanded="false" aria-controls="${id}-table">{{icon:Table}}<span>View as table</span></button>
        </div>
        <div class="dg-kpi-chart__view">
          ${plot}${legend ? `
          <ul class="dg-chart-legend dg-kpi-chart__legend">${legend}</ul>` : ""}
        </div>
        <div class="dg-kpi-chart__table" id="${id}-table" hidden>
          <table class="dg-kpi-table"><thead><tr>${table.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>
            ${table.rows.map((row) => `<tr>${row.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("\n            ")}
          </tbody></table>
        </div>
      </div>`;
const key = (mark, text) => `<li class="dg-chart-legend__item"><span class="${mark}" aria-hidden="true"></span>${text}</li>`;
const line = (kind, text) => key(`dg-chart-legend__mark dg-chart-legend__mark--${kind}`, text);
const swatch = (kind, text) => key(`dg-kpi-bars__key dg-kpi-bars__key--${kind}`, text);
const byQuarter = (label, values, show, extra = []) => ({ head: ["Quarter", label], rows: [...values.map((v, i) => [QUARTERS[i], show(v)]), ...extra] });

/* ---------- Trend: a curve you can read quarter by quarter (the app's TrendRibbon) ---------- */
function ribbon({ id, name, values, forecast = [], ticks, show, diff, goal }) {
  const all = [...values, ...forecast];
  const periods = [...QUARTERS, "Q1 FY26", "Q2 FY26", "Q3 FY26", "Q4 FY26"].slice(0, all.length);
  const [low, high] = [Math.min(...ticks), Math.max(...ticks)];
  const at = (v) => r(((high - v) / (high - low)) * 100);
  const y = all.map(at);
  const last = y.length - 1;
  const step = 1000 / last;
  // The curve passes through every value and never bends past one.
  const bend = y.map((v, i) => {
    if (i === 0) return y[1] - v;
    if (i === last) return v - y[i - 1];
    const a = v - y[i - 1], b = y[i + 1] - v;
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  const path = (from, to) => {
    let d = `M${r(from * step)} ${y[from]}`;
    for (let i = from + 1; i <= to; i++) d += `C${r((i - 2 / 3) * step)} ${r(y[i - 1] + bend[i - 1] / 3)} ${r((i - 1 / 3) * step)} ${r(y[i] - bend[i] / 3)} ${r(i * step)} ${y[i]}`;
    return d;
  };
  const now = values.length - 1;
  const zero = at(0);
  const moved = (i) => {
    if (!i) return "First quarter shown";
    const d = r(all[i] - all[i - 1]);
    return `${i > now ? "Expected. " : ""}${d ? `${diff(Math.abs(d))} ${d > 0 ? "more" : "less"} than ${periods[i - 1]}` : `Same as ${periods[i - 1]}`}`;
  };
  const points = all.map((v, i) => ({ x: r((i / last) * 100), y: y[i], period: periods[i], value: show(v), change: moved(i), coral: v < 0 || i > now }));
  const p = points[now];
  const line = path(0, now);
  return `<div class="dg-kpi-ribbon">
            <p class="dg-kpi-ribbon__head" aria-hidden="true"><span class="dg-kpi-ribbon__value">${p.value}</span> <span class="dg-kpi-ribbon__change">${p.change}</span></p>
            <div class="dg-kpi-ribbon__body">
              <div class="dg-kpi-ribbon__scale" aria-hidden="true">${ticks.map((t) => `<span style="top:${at(t)}%">${num(t)}</span>`).join("")}</div>
              <div class="dg-kpi-ribbon__plot" role="slider" tabindex="0" aria-label="${name} by quarter" aria-valuemin="0" aria-valuemax="${last}" aria-valuenow="${now}" aria-valuetext="${p.period}: ${p.value}. ${p.change}" data-latest="${now}" data-points='${JSON.stringify(points)}' style="--x:${p.x}%;--y:${p.y}%">
                ${ticks.map((t) => `<span class="dg-kpi-ribbon__guide${t === 0 ? " dg-kpi-ribbon__guide--zero" : ""}" style="top:${at(t)}%"></span>`).join("")}
                <svg class="dg-kpi-ribbon__curve" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="${id}-line" x1="0" x2="0" y1="0" y2="100" gradientUnits="userSpaceOnUse"><stop class="dg-kpi-ribbon__stop" offset="${zero}%"/><stop class="dg-kpi-ribbon__stop dg-kpi-ribbon__stop--coral" offset="${zero}%"/></linearGradient>
                    <linearGradient id="${id}-fill" x1="0" x2="0" y1="0" y2="100" gradientUnits="userSpaceOnUse"><stop class="dg-kpi-ribbon__stop" offset="0%" stop-opacity=".32"/><stop class="dg-kpi-ribbon__stop" offset="${zero}%" stop-opacity=".02"/><stop class="dg-kpi-ribbon__stop dg-kpi-ribbon__stop--coral" offset="${zero}%" stop-opacity=".02"/><stop class="dg-kpi-ribbon__stop dg-kpi-ribbon__stop--coral" offset="100%" stop-opacity=".3"/></linearGradient>
                  </defs>
                  <path class="dg-kpi-ribbon__line dg-kpi-ribbon__line--rest" d="${line}"/>${forecast.length ? `
                  <path class="dg-kpi-ribbon__line dg-kpi-ribbon__line--path" d="${path(now, last)}"/>` : ""}
                </svg>
                <svg class="dg-kpi-ribbon__curve dg-kpi-ribbon__curve--read" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="${line}L${r(now * step)} ${zero}L0 ${zero}Z" fill="url(#${id}-fill)"/>
                  <path class="dg-kpi-ribbon__line" d="${line}" stroke="url(#${id}-line)"/>
                </svg>${goal === undefined ? "" : `
                <span class="dg-kpi-ribbon__target" style="top:${at(goal)}%"></span>`}
                <span class="dg-kpi-ribbon__hairline"></span><span class="dg-kpi-ribbon__point"></span>
                ${[0, Math.floor(last / 2), last].map((i) => `<span class="dg-kpi-ribbon__tick" style="left:${points[i].x}%;transform:translateX(-${points[i].x}%)">${periods[i]}</span>`).join("")}
                <span class="dg-kpi-ribbon__stamp">${p.period}</span>
              </div>
            </div>
          </div>`;
}

/* ---------- Bars: one glowing bar for the latest quarter ---------- */
function bars({ label, values, low = 0, high, ticks, goal, mid, every = 2 }) {
  const at = (v) => r(((high - v) / (high - low)) * 100);
  return `<div class="dg-kpi-bars" role="img" aria-label="${label}">
            ${ticks.map((t) => `<span class="dg-kpi-bars__guide${t === 0 ? " dg-kpi-bars__guide--zero" : ""}" style="top:${at(t)}%"><i>${num(t)}</i></span>`).join("")}
            <div class="dg-kpi-bars__plot">${values.map((v, i) => `<span class="dg-kpi-bars__bar${v < 0 ? " dg-kpi-bars__bar--loss" : i === values.length - 1 ? " dg-kpi-bars__bar--latest" : ""}" title="${QUARTERS[i]}: ${num(v)}" style="${v < 0 ? `top:${at(0)}%` : `bottom:${r((-low / (high - low)) * 100)}%`};height:${r((Math.abs(v) / (high - low)) * 100)}%;left:${r((i / values.length) * 100)}%"></span>`).join("")}</div>${goal === undefined ? "" : `
            <span class="dg-kpi-bars__line" style="top:${at(goal)}%"></span>`}${mid === undefined ? "" : `
            <span class="dg-kpi-bars__line dg-kpi-bars__line--median" style="top:${at(mid)}%"></span>`}
            <div class="dg-kpi-bars__axis">${QUARTERS.map((q, i) => (i % every ? "" : `<span${i % 4 ? ' class="dg-kpi-bars__minor"' : ""} style="left:${r(((i + 0.5) / 12) * 100)}%">${q}</span>`)).join("")}</div>
          </div>`;
}

/* ---------- Lists: what is missing, then what is covered ---------- */
const seat = `<span class="dg-kpi-list__seat" aria-hidden="true">{{icon:User:fill}}</span>`;
const row = ({ name, tag, who, text, more, end }) => `<li class="dg-kpi-list__row"><p class="dg-kpi-list__name">${name}${tag ? ` <span class="dg-kpi-chart__sample">${tag}</span>` : ""}</p><div class="dg-kpi-list__detail">${who ? `<p class="dg-kpi-list__who">${seat}${who}</p>` : `<p>${text}</p>`}${more ? `<p class="dg-kpi-list__more">${more}</p>` : ""}</div>${end ? `<p class="dg-kpi-list__end">${end}</p>` : ""}</li>`;
const list = (title, count, note, rows) => `<section class="dg-kpi-list">
            <div class="dg-kpi-list__head"><h5 class="dg-kpi-list__title">${title}</h5><p class="dg-kpi-list__count">${count}</p>${note ? `<p class="dg-kpi-list__note">${note}</p>` : ""}</div>
            <ul class="dg-kpi-list__rows">
              ${rows.map(row).join("\n              ")}
            </ul>
          </section>`;

/* ---------- Revenue & Financial Health ---------- */
const AR = [0.02, 0.03, 0.06, 0.09, 0.9, 1.3, 1.6, 2.1, 2, 2.3, 2.6, 3];
const GROWTH = [0.1, 0.1, 0.2, 0.4, 3.6, 5.2, 6.4, 8.4, 8, 9.2, 10.4, 12];
const PATH = [13.2, 14.5, 15.9, 17.4];
const GM = [8, 10, 13, 17, 60, 66, 71, 73, 68, 66, 64, 63];
const SAFE = [-70, -58, -45, -30, -5, 2, 4, 6, 3, 4, 5, 4];
const BURN = [-12, -9, -6, -3, -4, 2, 5, 7, 6, 9, 11, 14];
const CCC = [62, 60, 57, 54, 52, 50, 48, 46, 44, 42, 40, 38];
const SPAN = "Q1 FY23 to Q4 FY25";
const pct = (v) => `${num(v)}%`;
const points = (v) => `${v} ${v === 1 ? "point" : "points"}`;
// The ring on its own: the card already carries the caption, the sample label and the ground.
const ring = charts.components.find((c) => c.id === "ring-chart").examples[0].html
  .replace(/^<figure[^>]*>\s*<figcaption[\s\S]*?<\/figcaption>/, "")
  .replace(/<\/figure>\s*$/, "")
  .replaceAll("dg-ex-ring-ready", "dg-ex-kpi-ring");

const adjustedRevenue = (id) => card({
  id, index: "01", name: "Adjusted revenue", pill: status("strong", "Strong"), link: true, def: "Sales for the year, counting invoices raised but not yet paid.",
  facts: [current("₹9.9", "L", source(id, "Filed")), change("good", "Up", "+68%"), target("₹15", "L", false)],
  body: chart({ id, caption: `₹ L · ${SPAN}`, plot: bars({ label: "Adjusted revenue by quarter, in lakh rupees: from 0.02 in Q1 FY23 to 3 in Q4 FY25. The target pace is 3.75 a quarter.", values: AR, high: 4, ticks: [4, 3, 2, 1, 0], goal: 3.75 }), legend: swatch("rest", "Earlier quarters") + swatch("latest", "Latest quarter") + line("dashed", "Target pace: ₹15 L a year"), table: byQuarter("Revenue", AR, (v) => `₹${v} L`) }),
});
const growthOnTrack = (id) => card({
  id, index: "02", name: "Growth on track", pill: status("na", "Not scored"), link: true, def: "Latest revenue compared with the growth path of your earlier years.",
  facts: [noValue, target("Within 10% of path")], reason: "Needs four years of filings. Upload FY 2021-22 to unlock it.",
  body: chart({ id, caption: "₹ L / yr · Q1 FY23 to Q4 FY26", sample: true, plot: ribbon({ id, name: "Growth on track", values: GROWTH, forecast: PATH, ticks: [20, 15, 10, 5, 0], show: (v) => `₹${v} L / yr`, diff: (v) => `₹${v} L / yr` }), legend: line("line", "Actual") + line("dashed", "On-track path"), table: byQuarter("Revenue a year", GROWTH, (v) => `₹${v} L`, PATH.map((v, i) => [`Q${i + 1} FY26, expected`, `₹${v} L`])) }),
});
const margins = (id) => card({
  id, index: "03", name: "Margins", pill: status("strong", "Strong"), link: true, def: "Share of each rupee of sales left after the direct cost of what you sell.",
  facts: [current("65.3%", "", source(id, "Inferred")), change("bad", "Down", "−2.2", "pts"), target("60%", "", true)],
  body: chart({ id, caption: `% · ${SPAN}`, plot: ribbon({ id, name: "Margins", values: GM, ticks: [80, 60, 40, 20, 0], show: pct, diff: points, goal: 60 }), legend: line("dashed", "Target: 60% or more"), table: byQuarter("Margin", GM, pct) }),
});
const safetyMargin = (id) => card({
  id, index: "04", name: "Safety margin", pill: status("strong", "Strong"), link: true, def: "How far sales could fall before they stop covering your costs.",
  facts: [current("4%", "", source(id, "Inferred")), change("good", "Up", "+2", "pts"), target("10%", "", false)],
  body: chart({ id, caption: `% · ${SPAN}`, plot: ribbon({ id, name: "Safety margin", values: SAFE, ticks: [50, 0, -50, -100], show: pct, diff: points }), legend: line("line", "Above zero") + line("line-coral", "Below zero"), table: byQuarter("Safety margin", SAFE, pct) }),
});
const burn = (id) => card({
  id, index: "05", name: "Burn", pill: status("strong", "Strong"), link: true, def: "Cash used in the year compared with the cash you hold.",
  facts: [current("Cash-positive", "", source(id, "Inferred")), change("good", "Up", "+₹0.3", "L EBITDA"), target("Break-even or better", "", true)],
  body: chart({ id, caption: `₹ K EBITDA · ${SPAN}`, plot: bars({ label: "EBITDA by quarter, in thousand rupees: a loss of 12 in Q1 FY23, above zero from Q2 FY24, and 14 in Q4 FY25.", values: BURN, low: -15, high: 15, ticks: [10, 0, -10] }), legend: swatch("rest", "Earlier quarters") + swatch("latest", "Latest quarter") + swatch("loss", "Loss"), table: byQuarter("EBITDA", BURN, (v) => `${v < 0 ? "−" : ""}₹${Math.abs(v)} K`) }),
});
const cashConversion = (id) => card({
  id, index: "06", name: "Cash conversion", pill: status("healthy", "Healthy"), link: true, def: "Days for money tied up in stock and unpaid invoices to come back as cash.",
  facts: [current("41", "days", source(id, "Inferred")), change("good", "Down", "−8", "days"), target("30", "days", false)],
  body: chart({ id, caption: `Days · ${SPAN}`, plot: ribbon({ id, name: "Cash conversion", values: CCC, ticks: [80, 60, 40, 20, 0], show: (v) => `${v} days`, diff: (v) => `${v} days`, goal: 30 }), legend: line("dashed", "Target: 30 days or fewer"), table: byQuarter("Days", CCC, String) }),
});
const concentration = (id) => card({
  id, index: "07", name: "Customer concentration", pill: status("na", "Not scored"), link: true, def: "Share of revenue that comes from your largest customers.",
  facts: [noValue, target("Top 5 under 40%")], reason: "Not in MCA filings. Add your top-customer share to your MIS.",
  body: chart({ id, caption: "% of revenue", sample: true, plot: ring, table: { head: ["Customers", "Share of revenue"], rows: [["Largest customer", "18%"], ["Top 3", "34%"], ["Top 5", "46%"], ["Target for the top 5", "Under 40%"]] } }),
});

/* ---------- Talent Pool ---------- */
const [A, R] = ["Aditiya Kashyap", "Raghav Shetty"];
const SKILLS = [["Business experience", 36, 60], ["Teaching &amp; curriculum", 84, 0], ["Finance &amp; fundraising", 0, 66], ["Sales", 36, 26], ["Operations", 0, 60], ["Partnerships", 36, 0], ["Content production", 30, 0], ["Marketing &amp; growth", 0, 26], ["Software engineering", 0, 0], ["Product management", 0, 0], ["Customer success", 0, 0]];
/** To the nearest half year, as the app shows it. */
const half = (months) => Math.round(months / 6) / 2;
const yrs = (months) => (months ? `${half(months)} yrs` : "None");
const dots = (months, who) => (months ? `<span class="dg-kpi-founder__dots"><span class="dg-sr-only">${who}: ${yrs(months)}</span>${"<i></i>".repeat(Math.floor(half(months)))}${half(months) % 1 ? '<i class="dg-kpi-founder__half"></i>' : ""}</span>` : `<span class="dg-kpi-founder__none"><span class="dg-sr-only">${who}: none</span></span>`);
const founder = (name, role, score, col) => `<section class="dg-kpi-founder__person">
              <div class="dg-kpi-founder__who">${seat}<div><h5 class="dg-kpi-list__title">${name}</h5><p class="dg-kpi-list__note">${role}</p></div><p class="dg-kpi-founder__score"><b>${score}</b>on their own</p></div>
              <ul class="dg-kpi-founder__skills">${SKILLS.filter((s) => s[col]).sort((a, b) => b[col] - a[col]).slice(0, 5).map((s) => `<li><span>${s[0]}</span><span class="dg-kpi-founder__track" aria-hidden="true"><i style="width:${Math.min(100, r((s[col] / 60) * 100))}%"></i></span><span>${yrs(s[col])}</span></li>`).join("")}</ul>
            </section>`;
const founderFit = (id) => card({
  id, index: "01", name: "Founder fit", compact: true, facts: [current("72", "/ 100", "Blended from 2 founders"), median("61", "/ 100")],
  body: chart({
    id, plot: `<div class="dg-kpi-founder">
            <div class="dg-kpi-list__head"><h5 class="dg-kpi-list__title">Skills the company needs</h5><p class="dg-kpi-list__count">Founders have 7 of 10</p></div>
            <div class="dg-kpi-founder__row dg-kpi-founder__row--head" aria-hidden="true"><span class="dg-kpi-founder__key"><i></i>1 year<i class="dg-kpi-founder__half"></i>6 months</span><span>Aditiya</span><span>Raghav</span><span>Together</span></div>
            <ul class="dg-kpi-list__rows">
              ${SKILLS.map(([name, a, b]) => `<li class="dg-kpi-founder__row${a + b ? "" : " dg-kpi-founder__row--none"}"><span>${name}</span>${dots(a, A)}${dots(b, R)}<b>${yrs(a + b)}</b></li>`).join("\n              ")}
            </ul>
            <div class="dg-kpi-founder__people">
            ${founder(A, "CEO", 38, 1)}
            ${founder(R, "COO · Founded before", 51, 2)}
            </div>
          </div>`,
    table: { head: ["Skill", A, R, "Together"], rows: SKILLS.map(([name, a, b]) => [name, yrs(a), yrs(b), yrs(a + b)]) },
  }),
});
const ROLES = [["Product &amp; tech", "No one", "0 people"], ["Marketing", "No one", "0 people"], ["Teaching &amp; curriculum", `${A} · 8 teachers`, "9 people"], ["Sales &amp; partnerships", `${A} · 2 sales executives`, "3 people"], ["Operations", `${R} · 2 operations coordinators`, "3 people"], ["Finance &amp; admin", R, "1 person"]];
const roleCoverage = (id) => card({
  id, index: "02", name: "Role coverage", compact: true, facts: [current("4", "of 6", "67% of needed departments"), change("neutral", "Down", "−2", "departments"), median("83%", "of needed departments")],
  body: chart({
    id, plot: `<div class="dg-kpi-lists">${list("Needs someone", "2 of 6", "", [{ name: "Product &amp; tech", tag: "Critical", text: "No one since Q3 FY25, when the developer left", more: "A technical co-founder, a fractional CTO or a contract team could cover it" }, { name: "Marketing", text: "No one since Q1 FY25, when the marketer left" }])}
          ${list("Covered", "4 of 6", "", ROLES.slice(2).map(([name, who, end]) => ({ name, who, end })))}</div>`,
    table: { head: ["Department", "Who", "People"], rows: ROLES },
  }),
});
const EXPERT = [["Software engineering", "Core", "", "None"], ["Product management", "", "", "None"], ["Teaching &amp; curriculum", "Core", A, "7 yrs"], ["Sales", "Core", A, "3 yrs"], ["Finance &amp; fundraising", "", R, "5.5 yrs"], ["Operations", "", R, "5 yrs"], ["Partnerships", "", A, "3 yrs"]];
const expertDensity = (id) => card({
  id, index: "03", name: "Expert density", compact: true, facts: [current("5", "of 7", "71% of critical skills"), median("57%", "of critical skills")],
  body: chart({
    id, plot: `<div class="dg-kpi-lists">${list("Not covered yet", "2 of 7", "No founder has 2 yrs in these", EXPERT.slice(0, 2).map(([name, tag, , end]) => ({ name, tag, text: "No founder has worked in it", end })))}
          ${list("Covered", "5 of 7", "A founder has 2 yrs or more in each", EXPERT.slice(2).map(([name, tag, who, end]) => ({ name, tag, who, end })))}</div>`,
    table: { head: ["Skill", "Founder", "Experience"], rows: EXPERT.map(([name, , who, end]) => [name, who || "None", end]) },
  }),
});
const HIRES = [1, 0, 1, 1, 1, 1, 2, 1, 2, 2, 1, 3];
const DEPTS = [["Teaching &amp; curriculum", 5], ["Sales &amp; partnerships", 2], ["Operations", 1], ["Product &amp; tech", 0], ["Marketing", 0], ["Finance &amp; admin", 0]];
const hiringVelocity = (id) => card({
  id, index: "04", name: "Hiring velocity", compact: true, facts: [current("8", "hires", "in FY 2024-25"), change("neutral", "Up", "+3"), median("6", "a year")],
  body: `<div class="dg-kpi-pair">
      ${chart({ id, caption: `Hires each quarter · ${SPAN}`, sample: true, plot: bars({ label: "Hires each quarter: 3 in FY23, 5 in FY24 and 8 in FY25, with 3 in the latest quarter. The cohort median is 6 a year.", values: HIRES, high: 3, ticks: [3, 2, 1, 0], mid: 1.5, every: 4 }), legend: swatch("rest", "Earlier quarters") + swatch("latest", "Latest quarter") + line("median", "Cohort median: 6 a year"), table: byQuarter("Hires", HIRES, String) })}
      <div class="dg-kpi-chart"><div class="dg-kpi-chart__head"><p class="dg-kpi-chart__caption">Hires in FY 2024-25, by department</p></div>
        <ul class="dg-kpi-rank">${DEPTS.map(([name, n]) => `<li><span>${name}</span><span class="dg-kpi-rank__track">${n ? `<i style="width:${n * 20}%"></i>` : ""}<b>${n}</b></span></li>`).join("")}</ul></div>
      </div>`,
});
const FLOW = [[0, 0], [1, 0], [1, 0], [2, 0], [3, 0], [3, 1], [4, 0], [6, 0], [6, 1], [7, 1], [8, 1], [9, 0]];
const retention = (id) => card({
  id, index: "05", name: "Retention", compact: true, facts: [current("57%", "", "4 of the 7 here in April 2024"), change("neutral", "Down", "−10", "pts"), median("71%", "")],
  body: chart({
    id, caption: `People on the team at the start of each quarter · ${SPAN} · founders not counted`, sample: true,
    plot: `<div class="dg-kpi-people" role="img" aria-label="Each quarter, who stayed and who left. The team grew from 0 in Q1 FY23 to 9 in Q4 FY25. One person left in Q2 FY24, and one in each of the first three quarters of FY25.">
            ${FLOW.map(([stay, left], i) => `<div class="dg-kpi-people__quarter${i === 11 ? " dg-kpi-people__quarter--latest" : ""}"><div class="dg-kpi-people__stayed"><b>${stay}</b>${"<i></i>".repeat(stay)}</div><div class="dg-kpi-people__left">${left ? `<i></i><b>${left}</b>` : ""}</div><span>Q${(i % 4) + 1}</span></div>`).join("")}
            ${["FY23", "FY24", "FY25"].map((y) => `<p class="dg-kpi-people__year">${y}</p>`).join("")}
          </div>`,
    legend: key("dg-kpi-people__key", "Stayed through the quarter") + key("dg-kpi-people__key dg-kpi-people__key--latest", "Stayed, latest quarter") + key("dg-kpi-people__key dg-kpi-people__key--left", "Left during the quarter"),
    table: { head: ["Quarter", "Stayed", "Left"], rows: FLOW.map(([a, b], i) => [QUARTERS[i], a, b]) },
  }),
});

/* ---------- Compliance ---------- */
const moved = (tone, glyph, text) => `<p class="dg-kpi-measure__change"><span class="dg-change dg-change--${tone}"><span class="dg-change__value">${glyph ? `<span class="dg-change__glyph" aria-hidden="true">${glyph}</span><span class="dg-sr-only">Down </span>` : ""}${text}</span><span class="dg-change__vs">vs 18 Aug 2026</span></span></p>`;
const scoped = (html) => html.replace('class="dg-measure"', 'class="dg-new-look dg-measure"');
const filings = scoped(measure({
  name: "Statutory filings", score: 83, pill: pill("strong", "Strong") + moved("bad", "▼", "−8 pts"),
  findings: [finding("serious", "Needs action", "Annual accounts (AOC-4) for FY 2025-26 not filed. The deadline was 30 Oct 2026, 7 days ago."), finding("attention", "Needs attention", "Share allotment (PAS-3) filed 17 days late."), finding("good", "In order", "Annual return and Start of business filed on time.")],
  tiles: [tile("Filings up to date", "3 of 4", "filings due so far"), tile("Filed on time", "6 of 9", "since 09 Jun 2022")],
}));
const governance = scoped(measure({
  name: "Governance", score: 75, pill: pill("healthy", "Healthy") + moved("flat", "", "No change"),
  findings: [finding("attention", "Needs attention", "The board met in both halves of 2024, but only 73 days apart. At least 90 are expected."), finding("good", "In order", "Every director attended every meeting in 2024.")],
  tiles: [tile("Board meetings", "2 meetings", "in 2024"), tile("Governance records", "2 of 2", "with enough directors in 2024")],
}));
const upToDate = (id) => card({ id, index: "01", name: "Filings up to date", compact: true, facts: [current("3", "of 4", "filings due so far")], body: statusList });
const onTime = (id) => card({
  id, index: "02", name: "Filed on time", compact: true, facts: [current("6", "of 9", "since 09 Jun 2022")],
  body: `<ul class="dg-rec">
  ${delayBlock("Annual accounts", "AOC-4", "2 of 4 on time", [delay("FY 2025-26", 7, "open", "Not filed, 7 days overdue", "Due 30 Oct 2026"), delay("FY 2024-25", -6, "good", "Filed 6 days early", "Due 30 Oct 2025, filed 24 Oct 2025"), delay("FY 2023-24", 12, "warn", "Filed 12 days late", "Due 30 Oct 2024, filed 11 Nov 2024"), delay("FY 2022-23", 0, "good", "Filed on time", "Due 30 Oct 2023, filed 30 Oct 2023")])}
  ${delayBlock("Annual return", "MGT-7A", "3 of 3 on time", [delay("FY 2024-25", -9, "good", "Filed 9 days early", "Due 29 Nov 2025, filed 20 Nov 2025"), delay("FY 2023-24", -2, "good", "Filed 2 days early", "Due 29 Nov 2024, filed 27 Nov 2024"), delay("FY 2022-23", -11, "good", "Filed 11 days early", "Due 29 Nov 2023, filed 18 Nov 2023")])}
  ${delayBlock("Share allotment", "PAS-3", "", [delay("10 Feb 2026", 17, "warn", "Filed 17 days late", "Due 25 Feb 2026, filed 14 Mar 2026")])}
  ${delayBlock("Start of business", "INC-20A", "", [delay("One time", -20, "good", "Filed 20 days early", "Due 09 Jun 2022, filed 20 May 2022")])}
</ul>`,
});
const boardMeetings = (id) => card({ id, index: "03", name: "Board meetings", compact: true, facts: [current("2", "meetings", "in 2024")], body: meetings([Y2024, Y2023], "heat", `${id}-view`) });
const records = (id) => card({ id, index: "04", name: "Governance records", compact: true, facts: [current("2", "of 2", "with enough directors in 2024")], body: `<ul class="dg-rec dg-attendance">
  ${[Y2024, Y2023].map(attended).join("\n  ")}
</ul>` });

/* ---------- States of a card ---------- */
const sk = (w, h) => `<span class="dg-skeleton" style="width:${w};height:${h}"></span>`;
const loading = `<section class="dg-new-look dg-metric-section" aria-busy="true" aria-label="Margins">
  <div class="dg-metric-section__inner">
    <span class="dg-sr-only" role="status">Loading Margins</span>
    <div class="dg-kpi-loading" aria-hidden="true">${sk("180px", "24px")}${sk("60%", "16px")}<div class="dg-kpi-loading__facts">${sk("96px", "48px")}${sk("96px", "48px")}${sk("96px", "48px")}</div>${sk("100%", "240px")}</div>
  </div>
</section>`;
const failed = card({
  id: "dg-ex-kc-error", index: "03", name: "Margins", def: "Share of each rupee of sales left after the direct cost of what you sell.",
  body: `<div class="dg-kpi-failed" role="alert">{{icon:WarningCircle}}<p><b>Margins didn’t load</b>Your data is safe. Try again in a moment.</p><button class="dg-kpi-chart__button" type="button">Retry</button></div>`,
});

const JS = String.raw`// View as table: swaps a chart for the same figures in a table.
root.querySelectorAll(".dg-kpi-chart__button[aria-controls]").forEach((button) => {
  const chart = button.closest(".dg-kpi-chart");
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    button.querySelector("span").textContent = open ? "View as chart" : "View as table";
    chart.querySelector(".dg-kpi-chart__view").hidden = open;
    chart.querySelector(".dg-kpi-chart__table").hidden = !open;
  });
});
// Trend: point at the curve, drag it or use the arrow keys to read any quarter.
root.querySelectorAll(".dg-kpi-ribbon__plot").forEach((plot) => {
  const points = JSON.parse(plot.dataset.points);
  const latest = Number(plot.dataset.latest);
  const box = plot.closest(".dg-kpi-ribbon");
  let at = latest;
  const show = (i) => {
    at = Math.max(0, Math.min(points.length - 1, Math.round(i)));
    const p = points[at];
    plot.style.setProperty("--x", p.x + "%");
    plot.style.setProperty("--y", p.y + "%");
    plot.classList.toggle("is-coral", p.coral);
    plot.setAttribute("aria-valuenow", at);
    plot.setAttribute("aria-valuetext", p.period + ": " + p.value + ". " + p.change);
    box.querySelector(".dg-kpi-ribbon__value").textContent = p.value;
    box.querySelector(".dg-kpi-ribbon__change").textContent = p.change;
    box.querySelector(".dg-kpi-ribbon__stamp").textContent = p.period;
    tidy();
  };
  // A date under the stamp steps aside.
  const tidy = () => {
    const stamp = plot.querySelector(".dg-kpi-ribbon__stamp").getBoundingClientRect();
    plot.querySelectorAll(".dg-kpi-ribbon__tick").forEach((tick) => {
      const t = tick.getBoundingClientRect();
      tick.style.opacity = t.right + 4 > stamp.left && t.left - 4 < stamp.right ? "0" : "";
    });
  };
  new ResizeObserver(tidy).observe(plot);
  const point = (e) => { const b = plot.getBoundingClientRect(); show(((e.clientX - b.left) / b.width) * (points.length - 1)); };
  plot.addEventListener("pointerdown", (e) => { plot.setPointerCapture(e.pointerId); point(e); });
  plot.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || plot.hasPointerCapture(e.pointerId)) point(e); });
  plot.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !plot.hasPointerCapture(e.pointerId)) show(latest); });
  plot.addEventListener("keydown", (e) => {
    const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: points.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(to);
  });
});`;

const CSS = String.raw`/* A band is a dot and its word: no pill */
.dg-new-look .dg-status { padding: 0; border: 0; background: none; }
.dg-new-look .dg-measure__tile { border-radius: 12px; }

/* A chart: caption and controls, then the chart or its table */
.dg-kpi-chart { min-width: 0; font-family: var(--font-sans); }
.dg-kpi-chart__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); min-height: 32px; margin-bottom: var(--space-4); }
.dg-kpi-chart__caption { flex: 1; min-width: 160px; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-kpi-chart__sample { display: inline-block; padding: 2px var(--space-2); border-radius: 6px; background: rgb(var(--rgb-ink) / 0.07); color: var(--color-text-secondary); font-size: var(--text-sm); line-height: 16px; }
.dg-kpi-chart__button { display: inline-flex; flex: none; align-items: center; gap: var(--space-2); height: 32px; padding: 0 var(--space-3); border: 1px solid var(--color-border-strong); border-radius: 8px; background: var(--color-bg-surface); color: var(--color-text); font: 500 var(--text-sm) / 16px var(--font-sans); cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out); }
.dg-kpi-chart__button:hover, .dg-kpi-chart__button.is-hover { border-color: var(--color-border-hover); }
.dg-kpi-chart__button:focus-visible, .dg-kpi-chart__button.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-kpi-chart__button .dg-icon { width: 14px; height: 14px; }
.dg-kpi-chart__legend { margin-top: var(--space-5); }
.dg-kpi-chart__reason { margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }
.dg-kpi-chart__table { overflow-x: auto; }
.dg-kpi-pair { display: grid; gap: var(--space-8); }
@container (min-width: 592px) { .dg-kpi-pair { grid-template-columns: minmax(0, 8fr) minmax(0, 5fr); } }

.dg-kpi-table { width: 100%; border-collapse: collapse; color: var(--color-text); font-size: var(--text-md); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-kpi-table th, .dg-kpi-table td { padding: var(--space-2); border-bottom: 1px solid var(--color-border); font-weight: 400; text-align: left; }
.dg-kpi-table thead th { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-kpi-table th:last-child, .dg-kpi-table td:last-child { text-align: right; }

/* Trend */
.dg-kpi-ribbon { color: var(--color-text); font-variant-numeric: tabular-nums; }
.dg-kpi-ribbon__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-3); margin: 0 0 var(--space-5); }
.dg-kpi-ribbon__value { font-size: 28px; font-weight: 500; letter-spacing: var(--tracking-tight); line-height: 36px; }
.dg-kpi-ribbon__change { color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }
.dg-kpi-ribbon__body { display: flex; gap: var(--space-3); padding-bottom: var(--space-10); }
.dg-kpi-ribbon__scale { position: relative; flex: none; width: 32px; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-kpi-ribbon__scale span { position: absolute; right: 0; transform: translateY(-50%); }
.dg-kpi-ribbon__plot { --ink: var(--color-primary); position: relative; flex: 1; min-width: 0; height: 200px; margin-right: var(--space-2); border-radius: 4px; cursor: crosshair; touch-action: pan-y; user-select: none; }
.dg-kpi-ribbon__plot.is-coral { --ink: var(--color-secondary); }
.dg-kpi-ribbon__plot:focus-visible, .dg-kpi-ribbon__plot.is-focus { outline: 2px solid var(--color-focus); outline-offset: 8px; }
.dg-kpi-ribbon__guide { position: absolute; right: 0; left: 0; height: 1px; background: var(--color-border); }
.dg-kpi-ribbon__guide--zero { background: var(--color-border-strong); }
.dg-kpi-ribbon__curve { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.dg-kpi-ribbon__curve--read { clip-path: inset(-10% calc(100% - var(--x)) -10% -1%); }
.dg-kpi-ribbon__stop { stop-color: var(--color-primary); }
.dg-kpi-ribbon__stop--coral { stop-color: var(--color-secondary); }
.dg-kpi-ribbon__line { fill: none; stroke-width: 2.25; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.dg-kpi-ribbon__line--rest { stroke: var(--color-border-strong); }
.dg-kpi-ribbon__line--path { stroke: var(--color-secondary); stroke-dasharray: 4 6; }
.dg-kpi-ribbon__target { position: absolute; right: 0; left: 0; border-top: 1.5px dashed var(--color-secondary); transform: translateY(-50%); pointer-events: none; }
.dg-kpi-ribbon__hairline { position: absolute; top: -4px; bottom: -8px; left: var(--x); width: 1px; background: var(--ink); opacity: 0.4; transform: translateX(-50%); pointer-events: none; }
.dg-kpi-ribbon__point { position: absolute; top: var(--y); left: var(--x); width: 12px; height: 12px; border-radius: 50%; background: var(--ink); box-shadow: 0 0 0 2px var(--color-bg-surface); transform: translate(-50%, -50%); pointer-events: none; }
.dg-kpi-ribbon__tick, .dg-kpi-ribbon__stamp { position: absolute; top: calc(100% + 12px); padding: 4px 0; font-size: var(--text-sm); line-height: 16px; white-space: nowrap; pointer-events: none; }
.dg-kpi-ribbon__tick { color: var(--color-text-tertiary); }
.dg-kpi-ribbon__stamp { left: clamp(32px, var(--x), 100% - 32px); padding: 4px 8px; border-radius: 6px; background: var(--color-text); color: var(--color-bg-surface); font-weight: 500; transform: translateX(-50%); }

/* Bars */
.dg-kpi-bars { --ghost: linear-gradient(180deg, color-mix(in oklab, var(--color-primary) 32%, var(--color-bg-surface)), color-mix(in oklab, var(--color-primary) 20%, var(--color-bg-surface))); --latest: linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip)); --loss: color-mix(in oklab, var(--color-secondary) 24%, var(--color-bg-surface)); }
.dg-kpi-bars { position: relative; height: 160px; margin: var(--space-6) var(--space-2) var(--space-14) var(--space-10); }
.dg-kpi-bars__guide { position: absolute; right: 0; left: 0; height: 1px; background: var(--color-border); }
.dg-kpi-bars__guide--zero { background: var(--color-border-strong); }
.dg-kpi-bars__guide i { position: absolute; right: calc(100% + 8px); color: var(--color-text-tertiary); font-size: var(--text-sm); font-style: normal; font-variant-numeric: tabular-nums; line-height: 16px; transform: translateY(-50%); }
.dg-kpi-bars__plot { position: absolute; inset: 0; }
.dg-kpi-bars__bar { position: absolute; box-sizing: border-box; width: 5%; min-height: 3px; margin-left: 1.66%; border: 1px solid var(--color-primary-border); border-radius: 4px 4px 0 0; background: var(--ghost); }
.dg-kpi-bars__bar--latest { border: 0; background: var(--latest); }
.dg-kpi-bars__bar--loss { border: 1px dashed var(--color-secondary-text); border-radius: 0 0 4px 4px; background: var(--loss); }
.dg-kpi-bars__line { position: absolute; right: 0; left: 0; height: 2px; --dash: var(--color-secondary); background: repeating-linear-gradient(90deg, var(--dash) 0 4px, transparent 4px 7px); transform: translateY(-50%); }
.dg-kpi-bars__line--median { --dash: var(--color-text-tertiary); }
.dg-kpi-bars__axis span { position: absolute; top: calc(100% + 12px); color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; white-space: nowrap; transform: translateX(-50%); }
.dg-kpi-bars__key { box-sizing: border-box; flex: none; width: 10px; height: 10px; border: 1px solid var(--color-primary-border); border-radius: 3px; background: color-mix(in oklab, var(--color-primary) 26%, var(--color-bg-surface)); }
.dg-kpi-bars__key--latest { border: 0; background: linear-gradient(to top, var(--color-glow-base), var(--color-primary)); }
.dg-kpi-bars__key--loss { border: 1px dashed var(--color-secondary-text); background: color-mix(in oklab, var(--color-secondary) 24%, var(--color-bg-surface)); }
@container (max-width: 591px) { .dg-kpi-bars__minor { display: none; } }

/* Ranked bars: a share of the year, by name */
.dg-kpi-rank { display: grid; gap: var(--space-3); margin: 0; padding: 0; color: var(--color-text-secondary); font-size: var(--text-sm); line-height: 20px; list-style: none; }
.dg-kpi-rank li { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: var(--space-3); }
.dg-kpi-rank__track { display: flex; align-items: center; gap: var(--space-2); }
.dg-kpi-rank__track i { box-sizing: border-box; max-width: calc(100% - 20px); height: 20px; border: 1px solid var(--color-primary-border); border-radius: 0 4px 4px 0; background: color-mix(in oklab, var(--color-primary) 26%, var(--color-bg-surface)); }
.dg-kpi-rank__track b { color: var(--color-text); font-weight: 500; font-variant-numeric: tabular-nums; }

/* One figure per person */
.dg-kpi-people { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); color: var(--color-text-secondary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; line-height: 16px; text-align: center; }
.dg-kpi-people__quarter i, .dg-kpi-people__key { --person: var(--color-primary-muted); display: block; flex: none; width: 12px; height: 12px; margin: 0 auto 4px; background: radial-gradient(circle at 50% 30%, var(--person) 3.4px, transparent 3.9px), radial-gradient(ellipse 50% 42% at 50% 100%, var(--person) 96%, transparent); }
.dg-kpi-people__quarter--latest i, .dg-kpi-people__key--latest { --person: var(--color-primary); }
.dg-kpi-people__left i, .dg-kpi-people__key--left { --person: var(--color-secondary); }
.dg-kpi-people__key { margin: 0; }
.dg-kpi-people b { display: block; font-weight: 400; }
.dg-kpi-people__stayed { display: flex; flex-direction: column; justify-content: flex-end; height: 168px; border-bottom: 1px solid var(--color-border-strong); }
.dg-kpi-people__stayed b { margin-bottom: 4px; }
.dg-kpi-people__quarter--latest b { color: var(--color-text); font-weight: 500; }
.dg-kpi-people__left { height: 40px; padding-top: 4px; color: var(--color-secondary-text); }
.dg-kpi-people__year { grid-column: span 4; margin: 4px 4px 0 0; padding-top: 4px; border-top: 1px solid var(--color-border); color: var(--color-text-tertiary); }

/* Lists */
.dg-kpi-lists { display: grid; gap: var(--space-6); }
.dg-kpi-list { color: var(--color-text); }
.dg-kpi-list__head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: var(--space-1) var(--space-4); padding: var(--space-4) var(--space-2); border-top: 1px solid var(--color-border-strong); border-bottom: 1px solid var(--color-border-strong); }
.dg-kpi-list__title { margin: 0; font-size: var(--text-lg); font-weight: 500; line-height: 20px; }
.dg-kpi-list__count, .dg-kpi-list__note { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-kpi-list__rows { margin: 0; padding: 0; list-style: none; }
.dg-kpi-list__row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-4); padding: var(--space-3) var(--space-2); font-size: var(--text-sm); line-height: 20px; }
.dg-kpi-list__row + .dg-kpi-list__row { border-top: 1px dashed var(--color-border-strong); }
.dg-kpi-list__row p { margin: 0; }
.dg-kpi-list__name { display: flex; flex-wrap: wrap; align-content: start; align-items: center; gap: 0 var(--space-2); font-size: var(--text-base); }
.dg-kpi-list__name .dg-kpi-chart__sample { white-space: nowrap; }
.dg-kpi-list__detail { grid-row: 2; grid-column: 1 / -1; color: var(--color-text-secondary); }
.dg-kpi-list__who { display: flex; align-items: center; gap: var(--space-2); }
.dg-kpi-list__more { color: var(--color-text-tertiary); }
.dg-kpi-list__end { font-weight: 500; font-variant-numeric: tabular-nums; text-align: right; }
.dg-kpi-list__seat { display: grid; flex: none; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: linear-gradient(to top, var(--color-glow-base), var(--color-primary)); color: var(--color-on-ask); }
.dg-kpi-list__seat .dg-icon { width: 12px; height: 12px; }
@container (min-width: 592px) {
  .dg-kpi-list__row { grid-template-columns: 240px minmax(0, 1fr) auto; }
  .dg-kpi-list__detail { grid-row: auto; grid-column: auto; }
}

/* Founders against the skills the company needs */
.dg-kpi-founder { color: var(--color-text); font-size: var(--text-sm); line-height: 20px; }
.dg-kpi-founder__row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 56px; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-2); }
.dg-kpi-founder__row > span:first-child { grid-column: 1 / -1; font-size: var(--text-md); }
.dg-kpi-founder__row b { font-weight: 500; font-variant-numeric: tabular-nums; text-align: right; }
.dg-kpi-founder__row + .dg-kpi-founder__row { border-top: 1px dashed var(--color-border-strong); }
.dg-kpi-founder__row--none, .dg-kpi-founder__row--none b { color: var(--color-text-tertiary); font-weight: 400; }
.dg-kpi-founder__row--head { padding-bottom: 0; color: var(--color-text-secondary); }
.dg-kpi-founder__row--head > span:last-child { text-align: right; }
.dg-kpi-founder__key { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--space-1-5); }
.dg-kpi-founder__key .dg-kpi-founder__half { margin-left: var(--space-2); }
.dg-kpi-founder__dots { display: flex; flex-wrap: wrap; gap: 4px; }
.dg-kpi-founder__dots i, .dg-kpi-founder__key i { flex: none; width: 10px; height: 10px; border-radius: 50%; background: var(--color-primary); }
.dg-kpi-founder__dots .dg-kpi-founder__half, .dg-kpi-founder__key .dg-kpi-founder__half { background: linear-gradient(90deg, var(--color-primary) 50%, var(--color-primary-subtle) 50%); }
.dg-kpi-founder__none::before { content: ""; display: block; width: 12px; height: 2px; background: var(--color-border-strong); }
.dg-kpi-founder__people { display: grid; gap: var(--space-8); margin-top: var(--space-6); }
.dg-kpi-founder__who { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) 0; border-top: 1px solid var(--color-border-strong); border-bottom: 1px solid var(--color-border-strong); }
.dg-kpi-founder__who > .dg-kpi-list__seat { width: 32px; height: 32px; }
.dg-kpi-founder__who > .dg-kpi-list__seat .dg-icon { width: 16px; height: 16px; }
.dg-kpi-founder__score { margin: 0 0 0 auto; color: var(--color-text-tertiary); text-align: right; }
.dg-kpi-founder__score b { display: block; color: var(--color-text); font-size: 18px; font-weight: 400; font-variant-numeric: tabular-nums; }
.dg-kpi-founder__skills { display: grid; gap: var(--space-2); margin: var(--space-3) 0 0; padding: 0; list-style: none; }
.dg-kpi-founder__skills li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px; align-items: center; gap: var(--space-3); }
.dg-kpi-founder__skills li > span:last-child { color: var(--color-text-secondary); font-variant-numeric: tabular-nums; text-align: right; }
.dg-kpi-founder__track { height: 6px; overflow: hidden; border-radius: 3px; background: rgb(var(--rgb-ink) / 0.07); }
.dg-kpi-founder__track i { display: block; height: 100%; border-radius: 3px; background: linear-gradient(90deg, var(--color-primary-muted), var(--color-primary)); }
@container (min-width: 592px) {
  .dg-kpi-founder__row { grid-template-columns: minmax(0, 1fr) 160px 160px 72px; }
  .dg-kpi-founder__row > span:first-child { grid-column: auto; font-size: var(--text-base); }
  .dg-kpi-founder__row--head > span:first-child { font-size: var(--text-sm); }
  .dg-kpi-founder__people { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-10); }
}

/* Loading and error */
.dg-kpi-loading { display: grid; gap: var(--space-4); }
.dg-kpi-loading .dg-skeleton { display: block; }
.dg-kpi-loading__facts { display: flex; gap: var(--space-10); margin: var(--space-2) 0; }
.dg-kpi-failed { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-negative-border); border-radius: 12px; background: var(--color-negative-surface); font-size: var(--text-base); line-height: 20px; }
.dg-kpi-failed > .dg-icon { width: 20px; height: 20px; color: var(--color-negative); }
.dg-kpi-failed p { flex: 1; min-width: 180px; margin: 0; color: var(--color-text-secondary); }
.dg-kpi-failed b { display: block; color: var(--color-text); font-weight: 500; }`;

const SOURCE = "src/components/datags/kpi/metric-section.tsx · kpi/metric-chart.tsx · new-look/trend-ribbon.tsx · src/styles/new-look.css";
const TABLE_A11Y = "View as table swaps a chart for the same figures in a table; the button says which one it shows.";
const ex = (name, group, html) => ({ name, note: `Part of ${group}`, width: 860, html });

export default {
  id: "kpis",
  name: "KPIs",
  intro: "Every live KPI with a card for each of its submetrics, in the New look. The figures are sample data.",
  components: [
    {
      id: "kpi-revenue-financial-health",
      name: "Revenue & Financial Health",
      summary: "Adjusted revenue, Growth on track, Margins, Safety margin, Burn, Cash conversion, Customer concentration",
      source: SOURCE,
      unit: "cards",
      guidelines: [
        "Four groups, in this order: Revenue, Profitability, Cash & liquidity, Customers. Each card names its group.",
        "Bars for amounts that add up over a year. A trend for a rate or a number of days. A ring for shares of one whole.",
        "Coral marks a target, an expected path or a value below zero, never a category.",
        "Growth on track and Customer concentration have no score yet: the graph is labelled Sample data and the last line says what unlocks it.",
      ],
      a11y: [TABLE_A11Y, "A trend is a slider: the arrow keys move it a quarter at a time and it reads the value and the change."],
      stage: "canvas",
      css: String.raw`/* No CSS of its own: every part comes from KPI card parts. */`,
      js: JS,
      examples: [
        ex("Adjusted revenue", "Revenue", adjustedRevenue("dg-ex-kpi-ar")),
        ex("Growth on track", "Revenue", growthOnTrack("dg-ex-kpi-growth")),
        ex("Margins", "Profitability", margins("dg-ex-kpi-gm")),
        ex("Safety margin", "Profitability", safetyMargin("dg-ex-kpi-safe")),
        ex("Burn", "Cash & liquidity", burn("dg-ex-kpi-burn")),
        ex("Cash conversion", "Cash & liquidity", cashConversion("dg-ex-kpi-ccc")),
        ex("Customer concentration", "Customers", concentration("dg-ex-kpi-conc")),
      ],
    },
    {
      id: "kpi-talent-pool",
      name: "Talent Pool",
      summary: "Founder fit, Role coverage, Expert density, Hiring velocity, Retention",
      source: SOURCE,
      unit: "cards",
      guidelines: [
        "Four groups, in this order: Founders, Team strength, Hiring, Retention. Each card names its group.",
        "The cards are plain, like Revenue & Financial Health. Colour appears only in the graphs.",
        "These are observations: no band and no target. The cohort median takes the target's place, and a change stays neutral.",
        "In a list, what still needs someone comes before what is covered.",
      ],
      a11y: [TABLE_A11Y, "Each founder's dots are read out as years. Names are always text."],
      stage: "canvas",
      css: String.raw`/* No CSS of its own: every part comes from KPI card parts. */`,
      js: JS,
      examples: [
        ex("Founder fit", "Founders", founderFit("dg-ex-kpi-ff")),
        ex("Role coverage", "Team strength", roleCoverage("dg-ex-kpi-rc")),
        ex("Expert density", "Team strength", expertDensity("dg-ex-kpi-ed")),
        ex("Hiring velocity", "Hiring", hiringVelocity("dg-ex-kpi-hv")),
        ex("Retention", "Retention", retention("dg-ex-kpi-ret")),
      ],
    },
    {
      id: "kpi-compliance",
      name: "Compliance",
      summary: "Statutory filings, with Filings up to date and Filed on time. Governance, with Board meetings and Governance records",
      source: "src/components/datags/kpi/compliance-records.tsx · src/styles/new-look.css",
      unit: "cards",
      guidelines: [
        "Two scored measures, each with two submetrics that explain it. Only the measures carry a score.",
        "In the app a submetric's records open in the Records window. Its card here shows the same records in place.",
        "Never show a formula, a method or a weight.",
        "Each form and each meeting is listed once.",
      ],
      a11y: ["Every record says its state in words beside its icon.", "The board meetings switch is a radio group: arrow keys move between Dates and Heat map."],
      stage: "canvas",
      css: String.raw`.dg-kpi-measure__change { margin: var(--space-3) 0 0; }`,
      js: compliance.components.find((c) => c.id === "board-meetings").js,
      examples: [
        { name: "Statutory filings", note: "The measure", width: 860, html: filings },
        ex("Filings up to date", "Statutory filings", upToDate("dg-ex-kpi-fs")),
        ex("Filed on time", "Statutory filings", onTime("dg-ex-kpi-ot")),
        { name: "Governance", note: "The measure", width: 860, html: governance },
        ex("Board meetings", "Governance", boardMeetings("dg-ex-kpi-bm")),
        ex("Governance records", "Governance", records("dg-ex-kpi-gr")),
      ],
    },
    {
      id: "kpi-card",
      name: "KPI card parts",
      summary: "What every submetric card is made of: the chart frame, the graphs and the lists, with a card's other states.",
      source: SOURCE,
      guidelines: [
        "dg-new-look holds the New look's corners and greys. Put it on a card, or once on the html element.",
        "A card reads top down: name, facts, graph, then one line on what is missing.",
        "Composes dg-metric-section (Layout) for the frame and the facts.",
        "One glowing bar per chart, the latest quarter. Earlier quarters are pale.",
      ],
      a11y: ["Loading sets aria-busy and announces the metric's name. The error is role=\"alert\" with a Retry button."],
      stage: "canvas",
      css: CSS,
      js: JS,
      examples: [
        { name: "Card", width: 860, html: margins("dg-ex-kc-gm") },
        { name: "Loading", width: 860, html: loading },
        { name: "Error", width: 860, html: failed },
        { name: "Focus on the trend", width: 860, html: cashConversion("dg-ex-kc-focus").replace('class="dg-kpi-ribbon__plot"', 'class="dg-kpi-ribbon__plot is-focus"') },
        { name: "Trend on a phone", width: 340, html: safetyMargin("dg-ex-kc-p1") },
        { name: "Bars on a phone", width: 340, html: burn("dg-ex-kc-p2") },
        { name: "List on a phone", width: 340, html: expertDensity("dg-ex-kc-p3") },
      ],
    },
  ],
};
