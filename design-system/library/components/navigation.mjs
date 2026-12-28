import { uploadState } from "./upload-state.mjs";
// Navigation: the side rail, the page header, notifications, tabs, the page outline and menus.

/* ---------- Markup helpers (they only build example HTML; the output is plain markup) ---------- */

const navIcon = (name) =>
  `<span class="dg-sidenav__icon"><span class="dg-sidenav__i-regular">{{icon:${name}}}</span><span class="dg-sidenav__i-fill">{{icon:${name}:fill}}</span></span>`;
const askIcon = `<span class="dg-sidenav__icon">{{icon:Sparkle:fill}}</span>`;
const caret = `<span class="dg-sidenav__caret">{{icon:CaretDown}}</span>`;
const soonTag = `<span class="dg-tag dg-tag--soon dg-sidenav__soon">Soon<span class="dg-sr-only">, coming soon</span></span>`;

const RAIL_KPIS = [
  { key: "rfh", label: "Revenue &amp; Financial Health" },
  { key: "talent-pool", label: "Talent Pool" },
  { label: "Customer Growth", soon: true },
  { label: "Retention", soon: true },
  { label: "Unit Economics", soon: true },
  { label: "Operational Efficiency", soon: true },
  { label: "Product Engagement", soon: true },
];
const RAIL_PAGES = [
  { key: "metrics", label: "Metrics", icon: "Angle" },
  { key: "assessments", label: "Assessments", icon: "ClockClockwise" },
  { key: "company", label: "Company", icon: "Buildings" },
  { key: "report", label: "Report", icon: "FileText" },
];

/** The whole rail. Collapsed rails carry aria-label on rows and aria-hidden on labels, as the script sets them. */
function rail({ id, expanded, pinned, active, kpisOpen, height }) {
  const cur = (k) => (k === active ? ' aria-current="page"' : "");
  const named = (t) => (expanded ? "" : ` aria-label="${t}"`);
  const label = (t) => `<span class="dg-sidenav__label"${expanded ? "" : ' aria-hidden="true"'}>${t}</span>`;
  const tip = (t) => `<span class="dg-sidenav__tip" aria-hidden="true">${t}</span>`;
  const parent = RAIL_KPIS.some((k) => k.key === active);
  const sub = (k) =>
    k.soon
      ? `\n            <li><span class="dg-sidenav__subrow" aria-disabled="true"><span>${k.label}</span>${soonTag}</span></li>`
      : `\n            <li><a class="dg-sidenav__subrow" href="#"${cur(k.key)}><span>${k.label}</span></a></li>`;
  const page = (p) =>
    `\n      <li><a class="dg-sidenav__row" href="#"${cur(p.key)}${named(p.label)}>${navIcon(p.icon)}${label(p.label)}${tip(p.label)}</a></li>`;
  return `<nav class="dg-sidenav" data-expanded="${expanded}" aria-label="Main" style="height:${height}px">
  <a class="dg-sidenav__brand" href="#" aria-label="DATAGs home">
    <span class="dg-sidenav__logo"><img class="dg-on-light" src="{{logo}}" alt="DATAGs" width="148" height="40" draggable="false"><img class="dg-on-dark" src="{{logo-dark}}" alt="DATAGs" width="148" height="40" draggable="false"></span>
    <span class="dg-sidenav__company">SAMPARKISU PRIVATE LIMITED</span>
  </a>
  <div class="dg-sidenav__scroll">
    <ul class="dg-sidenav__list">
      <li class="dg-sidenav__ask-item"><a class="dg-sidenav__row dg-sidenav__ask" href="#"${cur("ask-me")}${named("Ask me")}>${askIcon}${label("Ask me")}${tip("Ask me")}</a></li>
      <li class="dg-sidenav__group${kpisOpen ? "" : " is-closed"}">
        <button class="dg-sidenav__row${parent ? " is-parent" : ""}" type="button" aria-expanded="${expanded && kpisOpen}" aria-controls="${id}-kpis"${named("KPIs")}>${navIcon("Stack")}${label("KPIs")}${caret}${tip("KPIs")}</button>
        <div class="dg-sidenav__sub" id="${id}-kpis">
          <div>
            <ul class="dg-sidenav__sublist">${RAIL_KPIS.map(sub).join("")}
            </ul>
          </div>
        </div>
      </li>${RAIL_PAGES.map(page).join("")}
    </ul>
  </div>
  <div class="dg-sidenav__footer">
    <div class="dg-sidenav__divider" aria-hidden="true"></div>
    <a class="dg-sidenav__row" href="#"${cur("help")}${named("Help")}>${navIcon("Question")}${label("Help")}${tip("Help")}</a>
    <button class="dg-sidenav__row" type="button" data-action="logout"${named("Log out")}>${navIcon("SignOut")}${label("Log out")}${tip("Log out")}</button>
    <button class="dg-sidenav__row" type="button" data-action="pin" aria-pressed="${pinned}"${named("Expand sidebar")}>${navIcon("SidebarSimple")}${label(pinned ? "Collapse" : "Keep expanded")}${tip("Expand sidebar")}</button>
  </div>
</nav>`;
}

const copyChip = `<button class="dg-copy-chip" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
          <span class="dg-copy-chip__label">CIN</span>
          <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
          <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
          <span class="dg-copy-chip__done">{{icon:Check}}</span>
          <span class="dg-sr-only" aria-live="polite"></span>
        </button>`;
const bell = (toFix, extra = "", { seen = false } = {}) =>
  `<button class="dg-icon-btn dg-icon-btn--glass dg-notifications__bell" type="button"${extra} aria-label="${["Notifications", toFix && !seen ? `${toFix} new` : "", toFix ? `${toFix} to fix` : ""].filter(Boolean).join(", ")}">{{icon:Bell}}${toFix ? `<span class="dg-tag dg-tag--count dg-notifications__count${seen ? " dg-notifications__count--seen" : ""}" aria-hidden="true">${toFix}</span>` : ""}</button>`;

function header({ phone = false, checking = false, unread = 1 } = {}) {
  return `<header class="dg-page-header${phone ? " dg-page-header--phone" : ""}">
  <div class="dg-page-header__inner">
    <div class="dg-page-header__start">
      <button class="dg-icon-btn dg-icon-btn--glass dg-page-header__menu" type="button" aria-label="Open navigation" title="Open navigation" aria-haspopup="dialog">{{icon:List}}</button>
      <span class="dg-page-header__logo"><img class="dg-on-light" src="{{logo}}" alt="DATAGs" width="118" height="32" draggable="false"><img class="dg-on-dark" src="{{logo-dark}}" alt="DATAGs" width="118" height="32" draggable="false"></span>
      <p class="dg-page-header__company">SAMPARKISU PRIVATE LIMITED</p>
      <span class="dg-page-header__cin">
        ${copyChip}
      </span>
    </div>
    <div class="dg-page-header__end">
      <p class="dg-page-header__checked" aria-live="polite">${checking ? "Checking MCA for new filings…" : "Last checked 06 Nov 2026"}</p>
      <button class="dg-icon-btn dg-icon-btn--glass" type="button" data-action="check" aria-label="Check for new filings" title="Check for new filings"${checking ? ' aria-busy="true"' : ""}>{{icon:ArrowClockwise}}</button>
      <div class="dg-notifications">
        ${bell(unread)}
      </div>
    </div>
  </div>
</header>`;
}

const ALERT = "We couldn't read your FY 2021-22 filing";
const alertItem = ({ fresh = false, state = "", action = "Upload filing" } = {}) => `<li class="dg-notifications__item">
      <span class="dg-notifications__tile" aria-hidden="true">{{icon:FileX}}</span>
      <div class="dg-notifications__body">
        <p class="dg-notifications__title">${ALERT}${fresh ? ` <span class="dg-notifications__new">New</span>` : ""}</p>
        ${state || `<p class="dg-notifications__text">Left out of your score until you upload a clearer copy.</p>`}
        <a class="dg-notifications__action" href="/company#documents">{{icon:UploadSimple}}${action}</a>
      </div>
    </li>`;
const resolvedItem = `<li class="dg-notifications__item dg-notifications__item--resolved">
      {{icon:CheckCircle:fill}}
      <div class="dg-notifications__body">
        <p class="dg-notifications__title">${ALERT}</p>
        <p class="dg-notifications__text">Resolved. The new copy is used in your score.</p>
      </div>
    </li>`;
const list = (items) => `<ul class="dg-notifications__list">
    ${items}
  </ul>`;
const nothingToFix = `<div class="dg-empty dg-empty--compact">
    <span class="dg-empty__icon" aria-hidden="true">{{icon:BellSimpleSlash}}</span>
    <p class="dg-empty__title">Nothing to fix</p>
    <p class="dg-empty__body">Filing problems and score changes will show up here.</p>
  </div>`;
const panel = (body, resolved = "", heading = true) => `<div class="dg-notifications__panel" role="region" aria-label="Notifications">${heading ? `
  <h2 class="dg-notifications__heading">To fix</h2>` : ""}
  ${body}${resolved ? `
  <div class="dg-notifications__resolved">
    <h2 class="dg-notifications__heading">Resolved</h2>
    ${list(resolved)}
  </div>` : ""}
</div>`;
const ghostRow = `<div class="dg-notifications__ghost">
      <span class="dg-skeleton" aria-hidden="true" style="flex:none;width:28px;height:28px;border-radius:8px"></span>
      <div class="dg-notifications__ghost-lines">
        <span class="dg-skeleton" aria-hidden="true" style="width:80%;height:12px"></span>
        <span class="dg-skeleton" aria-hidden="true" style="width:60%;height:10px"></span>
      </div>
    </div>`;

const TAB_KPIS = [
  { id: "rfh", name: "Revenue &amp; Financial Health", count: 7 },
  { id: "talent-pool", name: "Talent Pool", count: 5 },
  { id: "customer-growth", name: "Customer Growth" },
  { id: "retention", name: "Retention" },
  { id: "unit-economics", name: "Unit Economics" },
  { id: "operational-efficiency", name: "Operational Efficiency" },
  { id: "product-engagement", name: "Product Engagement" },
];
/** kind: count (live KPI) | example | soon */
function tab(k, prefix, selected, kind = k.count != null ? "count" : "soon") {
  const detail = kind === "count" ? `${k.count}<span class="dg-sr-only"> metrics</span>` : kind === "example" ? "Example" : "Soon";
  const rest = kind === "example" ? " dg-tag--example" : kind === "soon" && !selected ? " dg-tag--plain" : "";
  const tagAttrs = kind === "soon" ? ' data-rest="dg-tag--plain"' : "";
  return `
  <button class="dg-tabs__tab${kind === "soon" ? " dg-tabs__tab--soon" : ""}" type="button" role="tab" id="${prefix}-${k.id}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">
    <span>${k.name}</span><span class="dg-tag${rest}${selected ? " dg-tag--selected" : ""}"${tagAttrs}>${detail}</span>
  </button>`;
}
const tablist = (prefix, items) => `<div class="dg-tabs" role="tablist" aria-label="KPIs">${items.join("")}
</div>`;

const TOC_GROUPS = [
  { id: "revenue", name: "Revenue", metrics: [["ar", "Adjusted revenue"], ["growth", "Growth on track"]] },
  { id: "profitability", name: "Profitability", metrics: [["gm", "Margins"], ["safe", "Safety margin"]] },
  { id: "cash", name: "Cash &amp; liquidity", metrics: [["burn", "Burn"], ["ccc", "Cash conversion"]] },
  { id: "customers", name: "Customers", metrics: [["conc", "Customer concentration"]] },
];
function toc(prefix, active) {
  const cur = (id) => (id === active ? ' aria-current="location"' : "");
  const groups = TOC_GROUPS.map(
    (g) => `
    <li class="dg-toc__group">
      <a class="dg-toc__link" href="#group-${g.id}"${cur(`group-${g.id}`)}><span class="dg-toc__dot" aria-hidden="true"></span>${g.name}</a>
      <ul class="dg-toc__sublist">${g.metrics
        .map(([id, name]) => `
        <li><a class="dg-toc__link dg-toc__link--metric" href="#metric-${id}"${cur(`metric-${id}`)}>${name}</a></li>`)
        .join("")}
      </ul>
    </li>`,
  ).join("");
  return `<nav class="dg-toc" aria-labelledby="${prefix}-title">
  <p class="dg-toc__title" id="${prefix}-title">On this page</p>
  <ul class="dg-toc__list">
    <li><a class="dg-toc__link" href="#summary"${cur("summary")}>Summary</a></li>${groups}
  </ul>
</nav>`;
}

const modelTrigger = (attrs = "") => `<button class="dg-menu__trigger" type="button" aria-haspopup="menu"${attrs}>
    <span class="dg-menu__trigger-icon">{{icon:Robot}}</span>
    <span class="dg-menu__value">Datags Analyst</span>
    <span class="dg-menu__caret">{{icon:CaretDown}}</span>
  </button>`;
const commandItem = (icon, name, desc, extra = "") => `
  <div class="dg-menu__item" role="menuitem" tabindex="-1"${extra}>
    <span class="dg-menu__item-icon">{{icon:${icon}}}</span>
    <span class="dg-menu__item-text"><span class="dg-menu__item-name">${name}</span><span class="dg-menu__item-desc">${desc}</span></span>
  </div>`;

export default {
  id: "navigation",
  name: "Navigation",
  intro: "How people move around DATAGs: the glass rail on the left, the header above every page, tabs and the page outline inside a page, and small menus.",
  components: [
    /* ------------------------------------------------------------------------------------------ Side navigation */
    {
      id: "side-nav",
      name: "Side navigation",
      summary: "The frosted glass rail: 72px of icons when collapsed, 256px with names when open, with the Ask me pill on top and the KPIs inside.",
      source: "src/components/datags/nav.tsx · design-system/side-nav.html",
      guidelines: [
        "Keep expanded pins the rail open. Unpinned, a pointer resting 450ms on the rail opens it over the page with the floating shadow, and leaving or Escape closes it.",
        "Give the rail a 72px slot and position it inside, so opening on hover floats over the page instead of pushing it. The floating shadow must beat the glass shadow: keep .is-floating after the base rule.",
        "Collapsed, each row shows its name in a black tag on hover or focus. Inside a list that scrolls, render the tag in a layer outside it (the app portals it to <body>), because the scrolling box clips it.",
        "Ask me is the only pill: the assistant reads as something you talk to. KPIs not built yet stay listed, muted, with a dashed Soon tag (.dg-tag--soon from Feedback), and can't be clicked.",
        "The single rows below pin one state each; in the product they always sit in the rail's list.",
      ],
      a11y: [
        "A <nav aria-label=\"Main\">. The current page has aria-current=\"page\"; KPIs is a button with aria-expanded and aria-controls.",
        "Collapsed, every row gets an aria-label with its name and its visible label gets aria-hidden; the black tag is always aria-hidden.",
        "Keyboard focus opens a collapsed rail too. Rows show a 2px quiet outline (--color-focus-quiet).",
      ],
      stage: "glass",
      css: String.raw`/* Rail-only values that no token covers. Declared on the rail and on its rows, so a row shown on its own keeps them. */
.dg-sidenav, .dg-sidenav__row, .dg-sidenav__subrow, .dg-sidenav__sublist {
  --dg-nav-row-hover: color-mix(in srgb, var(--color-bg-raise) 55%, transparent);
  --dg-nav-row-active-shadow: inset 0 0 0 1px rgb(var(--rgb-ink) / 0.06), 0 1px 2px rgb(40 30 90 / 0.08), 0 4px 12px -6px rgb(40 30 90 / 0.12);
  --dg-nav-shadow-floating: 0 28px 56px -18px rgb(60 40 150 / 0.4), 0 2px 6px rgb(40 30 90 / 0.08);
  --dg-nav-sub-rule: rgb(var(--rgb-ink) / 0.08);
  --dg-nav-ask-sheen: linear-gradient(180deg, rgb(255 255 255 / 0.22) 0%, transparent 55%);
  /* sRGB fallback. The pill keeps the same colours in both themes */
  --dg-nav-ask-fill: linear-gradient(100deg, var(--color-ask-from) 0%, var(--color-ask-via) 40%, var(--color-ask-to) 100%);
  --dg-nav-ask-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5), inset 0 0 0 1px rgb(255 255 255 / 0.14), 0 10px 20px -10px rgb(85 70 224 / 0.75);
  --dg-nav-ask-icon-shadow: drop-shadow(0 1px 1px rgb(22 17 75 / 0.4));
}
/* The Ask me gradient blends in OKLCH so the violet-to-rose middle stays a clear magenta. */
@supports (background: linear-gradient(in oklch, red, blue)) {
  .dg-sidenav, .dg-sidenav__row {
    --dg-nav-ask-fill: linear-gradient(100deg in oklch, var(--color-ask-from) 0%, var(--color-ask-via) 40%, var(--color-ask-to) 100%);
  }
}

/* ---------- Rail ---------- */
.dg-sidenav, .dg-sidenav *, .dg-sidenav *::before, .dg-sidenav *::after { box-sizing: border-box; }
.dg-sidenav {
  position: sticky;
  top: 12px;                       /* gap to the window edge, and between rail and page */
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 72px;                     /* 1px stroke + 13px + 44px row + 13px + 1px */
  height: calc(100dvh - 24px);
  padding-bottom: var(--space-3);
  border: 1px solid var(--glass-stroke);
  border-radius: var(--radius-shell);
  background: var(--glass-bg);
  box-shadow: var(--glass-shadow);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  font-family: var(--font-sans);
  line-height: 1.5;
  color: var(--color-text-secondary);
  transition: width var(--dur-slow) var(--ease-spring), box-shadow 200ms ease; /* 200ms: no token */
}
.dg-sidenav[data-expanded="true"] { width: 256px; }
/* Opened by hover over a collapsed rail: it floats over the page. Keep this after the base rule so it beats the glass shadow. */
.dg-sidenav.is-floating { box-shadow: var(--dg-nav-shadow-floating); }

/* ---------- Brand ---------- */
.dg-sidenav__brand {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  height: 56px;
  margin: var(--space-2);
  padding-left: 11px;
  border-radius: var(--radius-md);
  text-decoration: none;
  outline-offset: 2px;
}
.dg-sidenav__logo {                /* the supplied logo, clipped to the mark when collapsed (never redrawn) */
  display: block;
  flex: none;
  width: 148px;                    /* 40 x 1428 / 386 */
  height: 40px;
  overflow: hidden;
  transition: width var(--dur-slow) var(--ease-spring);
}
.dg-sidenav__logo img { display: block; width: 148px; height: 40px; max-width: none; user-select: none; }
.dg-sidenav[data-expanded="false"] .dg-sidenav__logo { width: 47.9px; }   /* 40 x 462 / 386: the mark only */
.dg-sidenav__company {
  position: absolute;
  top: 52px;
  left: 11px;
  max-width: 200px;
  overflow: hidden;
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 16px;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: opacity var(--dur-base) var(--ease-out) 60ms, transform var(--dur-base) var(--ease-out) 60ms;
}

/* ---------- Scrolling list ---------- */
.dg-sidenav__scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding: var(--space-1) 13px 0;  /* the 4px top keeps the Ask me halo from being clipped */
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
/* Collapsed, tooltips escape the list. If a collapsed list can scroll, render tooltips in a layer outside it instead. */
.dg-sidenav[data-expanded="false"] .dg-sidenav__scroll { overflow: visible; }
.dg-sidenav__list { display: flex; flex-direction: column; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }

/* ---------- Row ---------- */
.dg-sidenav__row {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  height: var(--control-lg);
  margin: 0;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-style: normal;
  font-weight: 400;
  line-height: 20px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  outline-offset: 2px;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-sidenav__row:hover, .dg-sidenav__row.is-hover { background: var(--dg-nav-row-hover); color: var(--color-text); }
.dg-sidenav__row:focus-visible, .dg-sidenav__row.is-focus,
.dg-sidenav__subrow:focus-visible, .dg-sidenav__subrow.is-focus,
.dg-sidenav__brand:focus-visible, .dg-sidenav__brand.is-focus { outline: 2px solid var(--color-focus-quiet); }

.dg-sidenav__icon { display: grid; flex: none; place-items: center; width: 20px; height: 20px; }
.dg-sidenav__icon .dg-icon { width: 20px; height: 20px; }
.dg-sidenav__i-regular { display: block; }
.dg-sidenav__i-fill { display: none; }

.dg-sidenav__label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: opacity var(--dur-base) var(--ease-out) 60ms, transform var(--dur-base) var(--ease-out) 60ms;
}
.dg-sidenav[data-expanded="false"] .dg-sidenav__label,
.dg-sidenav[data-expanded="false"] .dg-sidenav__company {
  opacity: 0;
  transform: translateX(-6px);
  pointer-events: none;
  transition: opacity 120ms var(--ease-out), transform 120ms var(--ease-out);   /* 120ms: names leave faster than they come */
}

/* Active page: white surface, hairline, soft shadow, violet bar, filled violet icon, medium label */
.dg-sidenav__row[aria-current="page"]:not(.dg-sidenav__ask),
.dg-sidenav[data-expanded="false"] .dg-sidenav__row.is-parent,
.dg-sidenav__group.is-closed .dg-sidenav__row.is-parent {
  background: var(--color-bg-surface);
  box-shadow: var(--dg-nav-row-active-shadow);
  color: var(--color-text);
  font-weight: 500;
}
.dg-sidenav__row[aria-current="page"]:not(.dg-sidenav__ask)::before,
.dg-sidenav[data-expanded="false"] .dg-sidenav__row.is-parent::before,
.dg-sidenav__group.is-closed .dg-sidenav__row.is-parent::before,
.dg-sidenav__subrow[aria-current="page"]::before {
  content: "";
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: 0;
  width: 3px;
  border-radius: 0 var(--radius-full) var(--radius-full) 0;
  background: var(--color-primary);
}
.dg-sidenav__row[aria-current="page"]:not(.dg-sidenav__ask) .dg-sidenav__icon,
.dg-sidenav__row.is-parent .dg-sidenav__icon { color: var(--color-primary); }
.dg-sidenav__row[aria-current="page"] .dg-sidenav__i-regular,
.dg-sidenav__row.is-parent .dg-sidenav__i-regular { display: none; }
.dg-sidenav__row[aria-current="page"] .dg-sidenav__i-fill,
.dg-sidenav__row.is-parent .dg-sidenav__i-fill { display: block; }

/* Parent of the active page while its list is open: ink label, violet icon, no surface */
.dg-sidenav__row.is-parent { color: var(--color-text); font-weight: 500; }

/* ---------- Ask me (the assistant): a violet-to-rose pill ---------- */
.dg-sidenav__ask-item { margin-bottom: var(--space-1); }
.dg-sidenav__ask {
  isolation: isolate;
  border-radius: var(--radius-full);
  color: var(--color-on-ask);
  font-weight: 500;
  transition: transform var(--dur-fast) ease;
}
.dg-sidenav__ask:hover, .dg-sidenav__ask.is-hover { background: transparent; color: var(--color-on-ask); }
.dg-sidenav__ask:active, .dg-sidenav__ask.is-active { transform: scale(0.98); }
.dg-sidenav__ask::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-image: var(--dg-nav-ask-sheen), var(--dg-nav-ask-fill);
  box-shadow: var(--dg-nav-ask-shadow);
  transition: filter var(--dur-fast) ease;
}
.dg-sidenav__ask:hover::before, .dg-sidenav__ask.is-hover::before { filter: brightness(1.07); }
.dg-sidenav__ask[aria-current="page"]::after {   /* selected: a pale violet halo in place of the white surface */
  content: "";
  position: absolute;
  inset: -3px;
  z-index: -2;
  border-radius: var(--radius-full);
  background: var(--color-primary-subtle);
}
.dg-sidenav__ask .dg-sidenav__icon .dg-icon { filter: var(--dg-nav-ask-icon-shadow); }

/* ---------- KPIs group ---------- */
.dg-sidenav__caret {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
  color: var(--color-text-tertiary);
  transition: transform var(--dur-base) var(--ease-out), opacity var(--dur-base) var(--ease-out);
}
.dg-sidenav__caret .dg-icon { width: 16px; height: 16px; }
.dg-sidenav__row[aria-expanded="true"] .dg-sidenav__caret { transform: rotate(180deg); }
.dg-sidenav[data-expanded="false"] .dg-sidenav__caret { opacity: 0; pointer-events: none; }

.dg-sidenav__sub {
  display: grid;
  grid-template-rows: 1fr;
  opacity: 1;
  transition: grid-template-rows var(--dur-base) var(--ease-out), opacity var(--dur-base) var(--ease-out), visibility var(--dur-base);
}
.dg-sidenav__sub > div { min-height: 0; overflow: hidden; }
.dg-sidenav__group.is-closed .dg-sidenav__sub,
.dg-sidenav[data-expanded="false"] .dg-sidenav__sub { grid-template-rows: 0fr; opacity: 0; visibility: hidden; }
.dg-sidenav__sublist {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0 0 0 21px;
  padding: var(--space-1) 0 var(--space-1) var(--space-2);
  border-left: 1px solid var(--dg-nav-sub-rule);
  list-style: none;
}
.dg-sidenav__subrow {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: 36px;
  padding: var(--space-1-5) var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  line-height: 1.5;
  text-decoration: none;
  outline-offset: 1px;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-sidenav__subrow > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
a.dg-sidenav__subrow:hover, a.dg-sidenav__subrow.is-hover { background: var(--dg-nav-row-hover); color: var(--color-text); }
.dg-sidenav__subrow[aria-current="page"] {
  background: var(--color-bg-surface);
  box-shadow: var(--dg-nav-row-active-shadow);
  color: var(--color-text);
  font-weight: 500;
}
.dg-sidenav__subrow[aria-current="page"]::before { top: 6px; bottom: 6px; }
.dg-sidenav__subrow[aria-disabled="true"] { color: var(--color-text-tertiary); cursor: not-allowed; }
.dg-sidenav__soon { margin-left: auto; }   /* places the shared .dg-tag--soon at the row's end */

/* ---------- Footer ---------- */
.dg-sidenav__footer { display: flex; flex: none; flex-direction: column; gap: var(--space-1); padding: 0 13px; }
.dg-sidenav__divider { height: 1px; margin: 0 var(--space-1) var(--space-1); background: var(--color-hairline); }

/* ---------- Tooltip (collapsed rail only) ---------- */
.dg-sidenav__tip {
  position: absolute;
  top: 50%;
  left: calc(100% + 12px);
  z-index: 50;
  display: none;
  padding: var(--space-1-5) var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-action);
  box-shadow: var(--shadow-float);
  color: var(--color-on-action);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translate(-4px, -50%);
  transition: opacity var(--dur-fast) ease-out, transform var(--dur-fast) ease-out;
}
.dg-sidenav__tip::before {
  content: "";
  position: absolute;
  top: 50%;
  left: -4px;
  width: 8px;
  height: 8px;
  border-radius: 1px;
  background: inherit;
  transform: translateY(-50%) rotate(45deg);
}
.dg-sidenav[data-expanded="false"] .dg-sidenav__tip { display: block; }
.dg-sidenav[data-expanded="false"] .dg-sidenav__row:hover .dg-sidenav__tip,
.dg-sidenav[data-expanded="false"] .dg-sidenav__row.is-hover .dg-sidenav__tip,
.dg-sidenav[data-expanded="false"] .dg-sidenav__row:focus-visible .dg-sidenav__tip,
.dg-sidenav[data-expanded="false"] .dg-sidenav__row.is-focus .dg-sidenav__tip { opacity: 1; transform: translate(0, -50%); }

@media (prefers-reduced-motion: reduce) {
  .dg-sidenav, .dg-sidenav * { transition-delay: 0s !important; }
}`,
      js: String.raw`root.querySelectorAll(".dg-sidenav").forEach((nav) => {
  const pin = nav.querySelector('[data-action="pin"]');
  if (!pin || nav.dataset.dgReady) return; // a whole rail only; fragments stay static
  nav.dataset.dgReady = "true";
  const OPEN_DELAY = 450; // hover must rest this long before a collapsed rail opens
  const group = nav.querySelector(".dg-sidenav__group");
  const kpis = group ? group.querySelector(".dg-sidenav__row") : null;
  let pinned = pin.getAttribute("aria-pressed") === "true";
  let hover = false;
  let timer = 0;

  const apply = () => {
    const open = pinned || hover;
    nav.dataset.expanded = String(open);
    nav.classList.toggle("is-floating", !pinned && hover);
    if (kpis) kpis.setAttribute("aria-expanded", String(open && !group.classList.contains("is-closed")));
    pin.setAttribute("aria-pressed", String(pinned));
    pin.querySelector(".dg-sidenav__label").textContent = pinned ? "Collapse" : "Keep expanded";
    nav.querySelectorAll(".dg-sidenav__row").forEach((row) => {
      const text = row.querySelector(".dg-sidenav__label");
      if (open) {
        row.removeAttribute("aria-label");
        text.removeAttribute("aria-hidden");
      } else {
        row.setAttribute("aria-label", row === pin ? "Expand sidebar" : text.textContent);
        text.setAttribute("aria-hidden", "true");
      }
    });
  };
  const close = () => {
    clearTimeout(timer);
    hover = false;
    apply();
  };

  nav.addEventListener("mouseenter", () => {
    if (pinned) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      hover = true;
      apply();
    }, OPEN_DELAY);
  });
  nav.addEventListener("mouseleave", close);
  nav.addEventListener("focusin", (e) => {
    if (!pinned && e.target.matches(":focus-visible")) {
      clearTimeout(timer);
      hover = true;
      apply();
    }
  });
  nav.addEventListener("focusout", (e) => {
    if (!nav.contains(e.relatedTarget)) close();
  });
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  nav.addEventListener("click", (e) => {
    const t = e.target.closest("a, button");
    if (!t) return;
    if (t === pin) {
      pinned = !pinned;
      hover = false;
      apply();
      return;
    }
    if (t === kpis) {
      if (nav.dataset.expanded !== "true") {
        hover = true;
        group.classList.remove("is-closed");
      } else {
        group.classList.toggle("is-closed");
      }
      apply();
      return;
    }
    // Pages without a router: mark the page being opened. With a router, let it set aria-current.
    if (t.tagName === "A" && t.matches(".dg-sidenav__row, .dg-sidenav__subrow")) {
      nav.querySelectorAll("[aria-current]").forEach((c) => c.removeAttribute("aria-current"));
      t.setAttribute("aria-current", "page");
      if (kpis) kpis.classList.toggle("is-parent", Boolean(t.closest(".dg-sidenav__sublist")));
    }
  });
  apply();
});`,
      examples: [
        {
          name: "Open rail",
          note: "Pinned with Keep expanded, KPIs open, Report the current page. Collapse folds it to the icon rail.",
          width: 280,
          html: rail({ id: "dg-ex-nav-open", expanded: true, pinned: true, active: "report", kpisOpen: true, height: 840 }),
        },
        {
          name: "Collapsed rail",
          note: "Rest the pointer on it for 450ms: it opens over the page with the floating shadow. Escape or leaving closes it.",
          width: 280,
          html: rail({ id: "dg-ex-nav-collapsed", expanded: false, pinned: false, active: "report", kpisOpen: true, height: 640 }),
        },
        {
          name: "Row",
          note: "Secondary text, regular icon, no surface.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row" href="#">${navIcon("Angle")}<span class="dg-sidenav__label">Metrics</span></a>`,
        },
        {
          name: "Row, hover",
          pin: "is-hover",
          note: "White at 55% behind the row; the text turns to ink.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row" href="#">${navIcon("Angle")}<span class="dg-sidenav__label">Metrics</span></a>`,
        },
        {
          name: "Row, current page",
          note: "White surface, hairline and soft shadow, 3px violet bar, filled violet icon, weight 500.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row" href="#" aria-current="page">${navIcon("FileText")}<span class="dg-sidenav__label">Report</span></a>`,
        },
        {
          name: "Parent of the current page",
          note: "KPIs while one of its KPIs is open and the list shows: ink label, violet icon, no surface. Collapsed, or with the list closed, it takes the white surface.",
          width: 228,
          html: String.raw`<button class="dg-sidenav__row is-parent" type="button" aria-expanded="true">${navIcon("Stack")}<span class="dg-sidenav__label">KPIs</span>${caret}</button>`,
        },
        {
          name: "Keyboard focus",
          pin: "is-focus",
          note: "2px outline in --color-focus-quiet, 2px from the row.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row" href="#">${navIcon("Angle")}<span class="dg-sidenav__label">Metrics</span></a>`,
        },
        {
          name: "Ask me",
          note: "The assistant: a violet-to-rose pill with a white label and a filled sparkle.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row dg-sidenav__ask" href="#">${askIcon}<span class="dg-sidenav__label">Ask me</span></a>`,
        },
        {
          name: "Ask me, current page",
          note: "A 3px pale violet halo around the pill in place of the white surface.",
          width: 228,
          html: String.raw`<a class="dg-sidenav__row dg-sidenav__ask" href="#" aria-current="page">${askIcon}<span class="dg-sidenav__label">Ask me</span></a>`,
        },
        {
          name: "KPI list, Talent Pool open",
          note: "Sub-rows are 13px; the current one gets the same surface and bar, inset 6px.",
          width: 228,
          html: String.raw`<ul class="dg-sidenav__sublist">
  <li><a class="dg-sidenav__subrow" href="#"><span>Revenue &amp; Financial Health</span></a></li>
  <li><a class="dg-sidenav__subrow" href="#" aria-current="page"><span>Talent Pool</span></a></li>
  <li><span class="dg-sidenav__subrow" aria-disabled="true"><span>Customer Growth</span>${soonTag}</span></li>
</ul>`,
        },
        {
          name: "Coming soon KPI",
          note: "Tertiary text, a not-allowed cursor and the dashed Soon tag. Not a link.",
          width: 200,
          html: String.raw`<span class="dg-sidenav__subrow" aria-disabled="true"><span>Unit Economics</span>${soonTag}</span>`,
        },
        {
          name: "Collapsed, with tooltip",
          note: "Each row is a 44px square with its name to the right on hover or focus. is-hover holds the tag open here.",
          width: 220,
          html: String.raw`<nav class="dg-sidenav" data-expanded="false" aria-label="Main" style="height:auto;padding-top:8px">
  <div class="dg-sidenav__scroll">
    <ul class="dg-sidenav__list">
      <li><a class="dg-sidenav__row" href="#" aria-label="Metrics">${navIcon("Angle")}<span class="dg-sidenav__label" aria-hidden="true">Metrics</span><span class="dg-sidenav__tip" aria-hidden="true">Metrics</span></a></li>
      <li><a class="dg-sidenav__row is-hover" href="#" aria-label="Company">${navIcon("Buildings")}<span class="dg-sidenav__label" aria-hidden="true">Company</span><span class="dg-sidenav__tip" aria-hidden="true">Company</span></a></li>
      <li><a class="dg-sidenav__row" href="#" aria-current="page" aria-label="Report">${navIcon("FileText")}<span class="dg-sidenav__label" aria-hidden="true">Report</span><span class="dg-sidenav__tip" aria-hidden="true">Report</span></a></li>
    </ul>
  </div>
</nav>`,
        },
        {
          name: "Footer",
          note: "Under a hairline: Help, Log out, and the pin. The pin reads Keep expanded when unpinned and Collapse when pinned.",
          width: 256,
          html: String.raw`<div class="dg-sidenav__footer">
  <div class="dg-sidenav__divider" aria-hidden="true"></div>
  <a class="dg-sidenav__row" href="#">${navIcon("Question")}<span class="dg-sidenav__label">Help</span></a>
  <button class="dg-sidenav__row" type="button" data-action="logout">${navIcon("SignOut")}<span class="dg-sidenav__label">Log out</span></button>
  <button class="dg-sidenav__row" type="button" data-action="pin" aria-pressed="true">${navIcon("SidebarSimple")}<span class="dg-sidenav__label">Collapse</span></button>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ Page header */
    {
      id: "page-header",
      name: "Page header",
      summary: "The sticky glass bar on top of every page: the company, its CIN, when MCA was last checked, refresh and notifications.",
      source: "src/components/datags/overview-sections.tsx (PageHeader)",
      guidelines: [
        "One per page, sticky at the top of the page panel and 72px tall. Its content uses the page frame (16, 24 or 40px gutters, 1400px at most) so its edges line up with the page.",
        "Composes the copy chip (CIN) and the glass icon button (refresh) from Actions, and the bell from Notifications. Their scripts come with them.",
        "While MCA is checked the refresh icon turns, the text reads Checking MCA for new filings… and the button keeps its place.",
        "Below 1024px the menu button and logo appear; below 768px the CIN and Last checked go; below 640px the company name goes. dg-page-header--phone forces the phone layout at any width.",
      ],
      a11y: [
        "Icon buttons carry aria-label and title (Open navigation, Check for new filings). The menu button has aria-haspopup=\"dialog\".",
        "The Last checked line is a polite live region, so the check and its end are announced.",
      ],
      stage: "glass",
      css: String.raw`.dg-page-header {
  /* Header-only glass, lighter than the rail so the page reads through as it scrolls under. No tokens cover these. */
  --dg-header-bg: var(--gradient-header);
  --dg-header-stroke: color-mix(in srgb, var(--color-rim) 60%, transparent);
  --dg-header-shadow: var(--shadow-header);
  --dg-header-blur: blur(40px) saturate(150%);
  position: sticky;
  top: 0;
  z-index: 30;
  box-sizing: border-box;
  border-bottom: 1px solid var(--dg-header-stroke);
  background: var(--dg-header-bg);
  box-shadow: var(--dg-header-shadow);
  -webkit-backdrop-filter: var(--dg-header-blur);
  backdrop-filter: var(--dg-header-blur);
  color: var(--color-text);
  font-family: var(--font-sans);
}
.dg-page-header__inner {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
  max-width: 1400px;              /* the page frame */
  height: 72px;
  margin: 0 auto;
  padding: 0 var(--space-4);
}
.dg-page-header__start { display: flex; min-width: 0; align-items: center; gap: var(--space-3); }
.dg-page-header__end { display: flex; flex: 0 1 auto; min-width: 0; align-items: center; gap: var(--space-2); }
.dg-page-header__menu .dg-icon { width: 18px; height: 18px; }
.dg-page-header__logo { display: block; flex: none; }
.dg-page-header__logo img { display: block; width: 118.4px; height: 32px; max-width: none; user-select: none; }   /* 32 x 1428 / 386 */
.dg-page-header__company {
  display: none;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--color-text);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dg-page-header__cin { display: none; flex: none; }
/* On a narrow header the date is cut with dots, so it never runs under the CIN */
.dg-page-header__checked {
  overflow: hidden; min-width: 0; text-overflow: ellipsis;
  display: none;
  margin: 0 var(--space-2) 0 0;
  color: var(--color-text-tertiary);
  font-size: var(--text-md);
  line-height: 1.5;
  white-space: nowrap;
}
@media (min-width: 640px) {
  .dg-page-header__inner { padding: 0 var(--space-6); }
  .dg-page-header__company { display: block; }
}
@media (min-width: 768px) {
  .dg-page-header__cin { display: flex; }
  .dg-page-header__checked { display: block; }
}
@media (min-width: 1024px) {
  .dg-page-header { border-radius: 11px 11px 0 0; }   /* the page panel's 12px corner, inside its 1px edge */
  .dg-page-header__inner { padding: 0 var(--space-10); }
  .dg-page-header__menu, .dg-page-header__logo { display: none; }
}

/* Phone layout at any width: menu button and logo, then refresh and the bell */
.dg-page-header--phone { border-radius: 0; }
.dg-page-header--phone .dg-page-header__inner { padding: 0 var(--space-4); }
.dg-page-header--phone .dg-page-header__menu { display: inline-grid; }
.dg-page-header--phone .dg-page-header__logo { display: block; }
.dg-page-header--phone .dg-page-header__company,
.dg-page-header--phone .dg-page-header__cin,
.dg-page-header--phone .dg-page-header__checked { display: none; }`,
      js: String.raw`root.querySelectorAll(".dg-page-header").forEach((header) => {
  const button = header.querySelector('[data-action="check"]');
  const note = header.querySelector(".dg-page-header__checked");
  if (!button || button.dataset.dgReady) return;
  button.dataset.dgReady = "true";
  const idle = note ? note.textContent : "";
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-busy") === "true") return;
    button.setAttribute("aria-busy", "true");
    if (note) note.textContent = "Checking MCA for new filings…";
    // Replace the timer with the real check; clear aria-busy when it answers.
    setTimeout(() => {
      button.removeAttribute("aria-busy");
      if (note) note.textContent = idle;
    }, 1400);
  });
});`,
      examples: [
        {
          name: "Default",
          note: "Desktop: company, CIN chip, last check, refresh and the bell with one unread alert. Refresh runs a check.",
          width: 1000,
          html: header(),
        },
        {
          name: "Checking",
          note: "After refresh, until MCA answers (about a second and a half in the prototype).",
          width: 1000,
          html: header({ checking: true }),
        },
        {
          name: "No unread alerts",
          note: "Once the panel has been opened the count goes.",
          width: 1000,
          html: header({ unread: 0 }),
        },
        {
          name: "Phone",
          note: "Menu button and logo; the company name, CIN and last check are hidden.",
          width: 390,
          html: header({ phone: true }),
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ Notifications */
    {
      id: "notifications",
      name: "Notifications",
      summary: "The bell in the page header and the compact panel that drops from it with filing alerts.",
      source: "src/components/datags/notifications.tsx · src/data/overview.ts (alerts)",
      guidelines: [
        "Filing alerts and score changes live here instead of taking a card on Overview.",
        "The count is what's still to fix. Filled means new; opening the panel outlines it. It goes only when the problem is fixed.",
        "Each alert says what happened, what it means for the score, and offers one action as a small black pill. There is no way to dismiss an open problem.",
        "Once fixed, an alert moves to Resolved and says what changed. While a new copy is on its way the alert shows its upload state.",
        "Composes the glass icon button (Actions), .dg-tag--count, .dg-upload-state (Document slots), .dg-skeleton, .dg-empty and .dg-error (Feedback).",
      ],
      a11y: [
        "The bell's aria-label carries the count (Notifications, 1 new, 1 to fix) and it has aria-expanded and aria-controls; the panel is a region labelled Notifications.",
        "Escape or a click outside closes it and Escape returns focus to the bell.",
      ],
      stage: "glass",
      css: String.raw`.dg-notifications { position: relative; display: inline-block; font-family: var(--font-sans); }
.dg-notifications__bell { position: relative; }
.dg-notifications__bell[aria-expanded="true"] { border-color: var(--color-border-hover); }
.dg-notifications__bell .dg-notifications__count { position: absolute; top: -2px; right: -2px; box-sizing: border-box; }   /* 16px wide for one digit */
.dg-notifications__count--seen { background: var(--color-bg-raise); box-shadow: 0 0 0 1.5px var(--color-warning); color: var(--color-warning); }

/* ---------- Panel ---------- */
.dg-notifications__panel {
  box-sizing: border-box;
  width: min(340px, calc(100vw - 32px));
  padding: var(--space-1-5);
  border: 1px solid var(--color-border);
  border-radius: 16px;            /* no 16px radius token */
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
  font-family: var(--font-sans);
  text-align: left;
}
.dg-notifications__panel[hidden], .dg-notifications__panel [hidden] { display: none; }
/* Dropped from the bell */
.dg-notifications > .dg-notifications__panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  transform-origin: top right;
  animation: dg-notifications-in var(--dur-base) var(--ease-out);
}
@keyframes dg-notifications-in { from { opacity: 0; transform: translateY(-6px) scale(0.98); } }
.dg-notifications__heading {
  margin: 0;
  padding: var(--space-2) var(--space-3) var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 16px;
}

/* ---------- Alerts ---------- */
.dg-notifications__list { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.dg-notifications__item {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-2-5) var(--space-3);
}
.dg-notifications__item--resolved > .dg-icon { flex: none; width: 20px; height: 20px; margin-top: 2px; color: var(--color-positive); }
.dg-notifications__item--resolved .dg-notifications__title { font-weight: 400; }
.dg-notifications__resolved { margin-top: var(--space-1); padding-top: var(--space-1); border-top: 1px solid var(--color-border); }
.dg-notifications__new { margin-left: var(--space-1); color: var(--color-accent); font-size: var(--text-sm); }
.dg-notifications__tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-top: 2px;
  border-radius: 8px;             /* no 8px radius token */
  background: var(--color-category-3-bg);
  color: var(--color-warning);
}
.dg-notifications__tile .dg-icon { width: 14px; height: 14px; }
.dg-notifications__body { flex: 1; min-width: 0; }
.dg-notifications__title { margin: 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; line-height: 1.375; }
.dg-notifications__text { margin: 2px 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); line-height: 1.375; }
.dg-notifications__action {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  height: 32px;
  margin-top: var(--space-2-5);
  padding: 0 var(--space-3-5);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-action);
  color: var(--color-on-action);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition: background-color var(--dur-fast) ease;
}
.dg-notifications__action .dg-icon { width: 14px; height: 14px; }
.dg-notifications__body .dg-upload-state { margin-top: var(--space-1-5); }
.dg-notifications__action:hover, .dg-notifications__action.is-hover { background: color-mix(in srgb, var(--color-action) 85%, transparent); }
.dg-notifications__action:focus-visible, .dg-notifications__action.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
/* ---------- Loading: two ghost alerts ---------- */
.dg-notifications__loading { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-2-5) var(--space-3); }
.dg-notifications__ghost { display: flex; gap: var(--space-3); }
.dg-notifications__ghost-lines { display: flex; flex: 1; flex-direction: column; gap: var(--space-1-5); }`,
      js: String.raw`root.querySelectorAll(".dg-notifications").forEach((wrap) => {
  const bell = wrap.querySelector(".dg-notifications__bell");
  const panel = wrap.querySelector(".dg-notifications__panel");
  if (!bell || !panel || wrap.dataset.dgReady) return;
  wrap.dataset.dgReady = "true";
  const doc = wrap.ownerDocument;
  const setOpen = (open) => {
    panel.hidden = !open;
    bell.setAttribute("aria-expanded", String(open));
  };
  bell.addEventListener("click", () => {
    setOpen(panel.hidden);
    // Opening marks the alerts as seen: the count turns from filled to outlined and the label drops "new".
    const count = bell.querySelector(".dg-notifications__count");
    if (count) count.classList.add("dg-notifications__count--seen");
    bell.setAttribute("aria-label", count ? "Notifications, " + count.textContent + " to fix" : "Notifications");
  });
  doc.addEventListener("mousedown", (e) => {
    if (!panel.hidden && !wrap.contains(e.target)) setOpen(false);
  });
  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      setOpen(false);
      bell.focus();
    }
  });
});`,
      examples: [
        { name: "Bell, new", note: "One new problem: the filled count sits 2px out from the corner.", html: bell(1, ' aria-expanded="false"') },
        { name: "Bell, seen", note: "Opened once, not fixed yet: outlined.", html: bell(1, ' aria-expanded="false"', { seen: true }) },
        { name: "Bell, hover", pin: "is-hover", html: bell(1, ' aria-expanded="false"') },
        { name: "Bell, focus", pin: "is-focus", html: bell(1, ' aria-expanded="false"') },
        { name: "Bell, nothing to fix", html: bell(0, ' aria-expanded="false"') },
        {
          name: "Open",
          note: "Dropped from the bell, right-aligned, 8px below. Escape or a click outside closes it.",
          width: 400,
          html: `<div style="display:flex;align-items:flex-start;justify-content:flex-end;height:220px">
  <div class="dg-notifications">
    ${bell(1, ' aria-expanded="true"', { seen: true })}
    ${panel(list(alertItem({ fresh: true })))}
  </div>
</div>`,
        },
        { name: "New copy uploading", stage: "canvas", width: 360, html: panel(list(alertItem({ action: "Open the file", state: uploadState("uploading", 64) }))) },
        { name: "Resolved", stage: "canvas", width: 360, html: panel(nothingToFix, resolvedItem) },
        {
          name: "Loading",
          stage: "canvas",
          note: "Two ghost alerts in the real layout.",
          width: 360,
          html: panel(`<div class="dg-notifications__loading" aria-busy="true">
    <span class="dg-sr-only" role="status">Loading notifications</span>
    ${ghostRow}
    ${ghostRow}
  </div>`, "", false),
        },
        {
          name: "Empty",
          stage: "canvas",
          width: 360,
          html: panel(nothingToFix),
        },
        {
          name: "Error",
          stage: "canvas",
          note: "The panel couldn't load; alerts are retried in the background too.",
          width: 360,
          html: panel(`<div class="dg-error dg-error--compact" role="alert">
    <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
    <p class="dg-error__title">Couldn’t load notifications</p>
    <p class="dg-error__body">We’ll keep trying in the background.</p>
    <div class="dg-error__action">
      <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
    </div>
  </div>`, "", false),
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ Tabs */
    {
      id: "tabs",
      name: "Tabs",
      summary: "The KPI tabs on the Metrics page: names on a hairline, the selected one in ink over a 2px violet underline.",
      source: "src/components/datags/metrics/kpi-tabs.tsx · src/config/kpis.ts",
      guidelines: [
        "For switching between KPIs on one page. Each tab carries one quiet detail after its name: its metric count, Example or Soon.",
        "Live KPIs first, then example ones, then those coming soon. Soon tabs stay selectable, so people can read what they will measure.",
        "The row never wraps: on phones it scrolls sideways inside itself and the page never does. The app slides the underline between tabs; without that animation it simply moves.",
        "The detail is a .dg-tag (Feedback): grey count, dashed Example, plain Soon, and dg-tag--selected on the selected tab.",
      ],
      a11y: [
        "role=\"tablist\" with an aria-label; each tab is a button with role=\"tab\", aria-selected and aria-controls on the panel it shows.",
        "Roving tabindex: only the selected tab is in the tab order. Left and right arrows move and select, Home and End jump to the ends.",
        "Counts say what they count to screen readers (7 metrics).",
      ],
      stage: "canvas",
      css: String.raw`.dg-tabs {
  display: flex;
  gap: 28px;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  box-shadow: inset 0 -1px 0 var(--color-border);   /* the hairline, drawn inside so the 2px underline can sit over it in a scrolling row */
  font-family: var(--font-sans);
  scrollbar-width: none;
}
.dg-tabs::-webkit-scrollbar { display: none; }
.dg-tabs__tab {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-1) 0 var(--space-3-5);
  border: 0;
  background: none;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  outline-offset: 4px;
  transition: color var(--dur-fast) ease;
}
.dg-tabs__tab:hover, .dg-tabs__tab.is-hover { color: var(--color-text); }
.dg-tabs__tab:focus-visible, .dg-tabs__tab.is-focus { outline: 2px solid var(--color-focus); }

/* Coming soon: muted, still selectable */
.dg-tabs__tab--soon { color: var(--color-text-tertiary); }
.dg-tabs__tab--soon:hover, .dg-tabs__tab--soon.is-hover { color: var(--color-text-secondary); }

.dg-tabs__tab[aria-selected="true"] { color: var(--color-text); }
.dg-tabs__tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
}`,
      js: String.raw`root.querySelectorAll('.dg-tabs[role="tablist"]').forEach((list) => {
  if (list.dataset.dgReady) return;
  list.dataset.dgReady = "true";
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const tag = t.querySelector(".dg-tag");
      if (tag) {
        tag.classList.toggle("dg-tag--selected", on);
        if (tag.dataset.rest) tag.classList.toggle(tag.dataset.rest, !on); // Soon is plain only at rest
      }
    });
    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };
  list.addEventListener("click", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab, false);
  });
  list.addEventListener("keydown", (e) => {
    const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(tabs[(to + tabs.length) % tabs.length], true);
  });
});`,
      examples: [
        {
          name: "KPI tabs",
          note: "Revenue & Financial Health selected. Click a tab, or use the arrow keys, Home and End.",
          width: 1000,
          html: tablist("dg-ex-tabs", TAB_KPIS.map((k, i) => tab(k, "dg-ex-tabs", i === 0))),
        },
        {
          name: "Tab, hover",
          pin: "is-hover",
          html: String.raw`<button class="dg-tabs__tab" type="button" role="tab" aria-selected="false" tabindex="-1">
  <span>Talent Pool</span><span class="dg-tag">5<span class="dg-sr-only"> metrics</span></span>
</button>`,
        },
        {
          name: "Tab, focus",
          pin: "is-focus",
          note: "Keyboard focus only, 4px out from the tab.",
          html: String.raw`<button class="dg-tabs__tab" type="button" role="tab" aria-selected="true" tabindex="0">
  <span>Talent Pool</span><span class="dg-tag dg-tag--selected">5<span class="dg-sr-only"> metrics</span></span>
</button>`,
        },
        {
          name: "Example",
          note: "A KPI flagged as example data: selectable, with a dashed Example tag that turns violet when selected.",
          width: 520,
          html: tablist("dg-ex-tabs-example", [
            tab(TAB_KPIS[0], "dg-ex-tabs-example", true),
            tab({ id: "customer-growth", name: "Customer Growth" }, "dg-ex-tabs-example", false, "example"),
          ]),
        },
        {
          name: "Soon",
          note: "Tertiary until hovered. Selected, it reads in ink with a violet tag like any other.",
          width: 520,
          html: tablist("dg-ex-tabs-soon", [
            tab(TAB_KPIS[1], "dg-ex-tabs-soon", false),
            tab(TAB_KPIS[2], "dg-ex-tabs-soon", true),
            tab(TAB_KPIS[3], "dg-ex-tabs-soon", false),
          ]),
        },
        {
          name: "Soon, hover",
          pin: "is-hover",
          html: String.raw`<button class="dg-tabs__tab dg-tabs__tab--soon" type="button" role="tab" aria-selected="false" tabindex="-1">
  <span>Unit Economics</span><span class="dg-tag dg-tag--plain" data-rest="dg-tag--plain">Soon</span>
</button>`,
        },
        {
          name: "On a phone",
          note: "The row scrolls sideways inside itself; the selected tab scrolls into view as it is picked.",
          width: 360,
          html: tablist("dg-ex-tabs-phone", TAB_KPIS.map((k, i) => tab(k, "dg-ex-tabs-phone", i === 1))),
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ On this page */
    {
      id: "toc",
      name: "On this page",
      summary: "The outline of a KPI page: Summary, then each metric group with its metrics. A list on wide screens, a pill select on phones.",
      source: "src/components/datags/kpi/on-this-page.tsx · src/pages/KpiPage.tsx",
      guidelines: [
        "For long pages with sections, such as a KPI page. Summary first, then each metric group with its metrics nested under it.",
        "From 1280px it sits in a 216px column left of the content, sticky 96px from the top; narrower, it becomes the pill select, sticky 76px from the top.",
        "The mark follows the section on screen, not only clicks: the app watches scrolling and moves aria-current.",
        "Every group has the same violet dot; groups are told apart by name, not colour.",
      ],
      a11y: [
        "A <nav> labelled by its heading. The current section has aria-current=\"location\".",
        "The phone version is a native <select> with a real <label>, grouped with <optgroup>.",
      ],
      stage: "canvas",
      css: String.raw`.dg-toc { font-family: var(--font-sans); font-size: var(--text-base); }
.dg-toc__title {
  margin: 0 0 var(--space-2);
  padding: 0 var(--space-3);
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 16px;
}
.dg-toc__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  border-left: 1px solid var(--color-border);
  list-style: none;
}
.dg-toc__group { margin-top: var(--space-2); }
.dg-toc__sublist { display: flex; flex-direction: column; gap: 2px; margin: 2px 0 0; padding: 0; list-style: none; }
.dg-toc__link {
  position: relative;
  display: block;
  padding: var(--space-1-5) var(--space-2) var(--space-1-5) var(--space-3);
  border-radius: 8px;             /* no 8px radius token */
  color: var(--color-text-secondary);
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1.375;
  text-decoration: none;
  outline-offset: 1px;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.dg-toc__link--metric { padding-left: var(--space-6); color: var(--color-text-tertiary); font-weight: 400; }
.dg-toc__link:hover, .dg-toc__link.is-hover { color: var(--color-text); }
.dg-toc__link:focus-visible, .dg-toc__link.is-focus { outline: 2px solid var(--color-focus-quiet); }
/* The group holding the current metric */
.dg-toc__group:has(.dg-toc__sublist [aria-current="location"]) > .dg-toc__link { color: var(--color-text); font-weight: 500; }
.dg-toc__link[aria-current="location"] { background: var(--color-primary-wash); color: var(--color-primary); font-weight: 500; }
.dg-toc__link[aria-current="location"]::before {
  content: "";
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 0;
  width: 3px;
  border-radius: 0 var(--radius-full) var(--radius-full) 0;
  background: var(--color-primary);
}
.dg-toc__dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-right: var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-primary);
  transform: translateY(-1px);
}

/* ---------- Phone: the same outline as a pill select ---------- */
.dg-toc--select {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--color-bg-surface) 90%, transparent);
  box-shadow: var(--shadow-card);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.dg-toc__label { flex: none; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-toc__field { position: relative; flex: 1; min-width: 0; }
.dg-toc__select {
  box-sizing: border-box;
  width: 100%;
  height: var(--control-md);
  margin: 0;
  padding: 0 36px 0 var(--space-2);
  overflow: hidden;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  outline-offset: 1px;
}
.dg-toc__select:focus-visible, .dg-toc__select.is-focus { outline: 2px solid var(--color-focus); }
.dg-toc__caret {
  position: absolute;
  top: 50%;
  right: var(--space-3);
  width: 16px;
  height: 16px;
  color: var(--color-text-tertiary);
  pointer-events: none;
  transform: translateY(-50%);
}
.dg-toc__caret .dg-icon { width: 16px; height: 16px; }`,
      js: String.raw`root.querySelectorAll(".dg-toc").forEach((toc) => {
  if (toc.dataset.dgReady) return;
  toc.dataset.dgReady = "true";
  const doc = toc.ownerDocument;
  const go = (id) => {
    const target = doc.getElementById(id);
    if (!target) return;
    const reduce = doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  toc.addEventListener("click", (e) => {
    const link = e.target.closest(".dg-toc__link");
    if (!link) return;
    e.preventDefault();
    toc.querySelectorAll('[aria-current="location"]').forEach((l) => l.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "location");
    go(link.getAttribute("href").slice(1));
  });
  const select = toc.querySelector(".dg-toc__select");
  if (select) select.addEventListener("change", () => go(select.value));
});`,
      examples: [
        { name: "At the top", note: "Summary is current while the page is at the top.", width: 216, html: toc("dg-ex-toc-top", "summary") },
        {
          name: "A metric is current",
          note: "Burn is on screen: violet wash and bar on it, its group heading in ink.",
          width: 216,
          html: toc("dg-ex-toc-metric", "metric-burn"),
        },
        { name: "A group is current", note: "After a jump to a group heading.", width: 216, html: toc("dg-ex-toc-group", "group-cash") },
        {
          name: "Link, hover",
          pin: "is-hover",
          width: 216,
          html: String.raw`<a class="dg-toc__link dg-toc__link--metric" href="#metric-ccc">Cash conversion</a>`,
        },
        {
          name: "Link, focus",
          pin: "is-focus",
          width: 216,
          html: String.raw`<a class="dg-toc__link" href="#group-profitability"><span class="dg-toc__dot" aria-hidden="true"></span>Profitability</a>`,
        },
        {
          name: "Phone",
          note: "Below 1280px: a native select in a pill. A group heading isn't an option; picking it shows its first metric.",
          width: 358,
          html: String.raw`<div class="dg-toc dg-toc--select">
  <label class="dg-toc__label" for="dg-ex-toc-select">On this page</label>
  <div class="dg-toc__field">
    <select class="dg-toc__select" id="dg-ex-toc-select">
      <option value="summary">Summary</option>${TOC_GROUPS.map(
        (g) => `
      <optgroup label="${g.name}">${g.metrics.map(([id, name]) => `
        <option value="metric-${id}">${name}</option>`).join("")}
      </optgroup>`,
      ).join("")}
    </select>
    <span class="dg-toc__caret">{{icon:CaretDown}}</span>
  </div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ Menu */
    {
      id: "menu",
      name: "Menu",
      summary: "A quiet button that opens a small white menu: icon, name and a one-line description per item, a check on the chosen one.",
      source: "src/components/kokonutui/ai-prompt.tsx (ModelMenu, CommandMenu) · src/components/ui/dropdown-menu.tsx",
      guidelines: [
        "For a short list of choices behind a quiet button, such as the model in the Ask box. There it opens upward, 8px above the button, since the box sits at the bottom of the screen.",
        "Each item has an icon, a name and one line of description. The chosen item gets a check; the check keeps its space when hidden, so names line up.",
        "Show the hint row (move, pick, close) on lists people reach from the keyboard, such as the commands list.",
        "Disable an item rather than removing it, so the list doesn't jump.",
      ],
      a11y: [
        "Trigger: aria-haspopup=\"menu\", aria-expanded and aria-controls. Panel: role=\"menu\"; items are role=\"menuitem\", or menuitemradio with aria-checked.",
        "Arrow keys, Home and End move focus and skip disabled items; Enter or Space picks; Escape closes and returns focus to the trigger; Tab closes.",
      ],
      stage: "surface",
      css: String.raw`.dg-menu { position: relative; display: inline-block; font-family: var(--font-sans); }

/* ---------- Trigger: a ghost pill ---------- */
.dg-menu__trigger {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  height: var(--control-sm);
  margin: 0;
  padding: 0 var(--space-2) 0 var(--space-2-5);
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: 16px;
  cursor: pointer;
  transition: background-color var(--dur-fast) cubic-bezier(0.23, 1, 0.32, 1), color var(--dur-fast) cubic-bezier(0.23, 1, 0.32, 1);   /* the Ask box's own ease */
}
.dg-menu__trigger:hover, .dg-menu__trigger.is-hover,
.dg-menu__trigger[aria-expanded="true"] { background: var(--color-hairline); color: var(--color-text); }
.dg-menu__trigger:focus-visible, .dg-menu__trigger.is-focus { outline: none; box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-focus) 50%, transparent); }
.dg-menu__trigger-icon { display: flex; align-items: center; color: var(--color-text-tertiary); }
.dg-menu__trigger-icon .dg-icon { width: 14px; height: 14px; }
.dg-menu__value { font-weight: 500; white-space: nowrap; }
.dg-menu__caret { display: block; opacity: 0.5; transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1); }   /* 200ms: no token */
.dg-menu__caret .dg-icon { width: 12px; height: 12px; }
.dg-menu__trigger[aria-expanded="true"] .dg-menu__caret { transform: rotate(180deg); }

/* ---------- Panel ---------- */
.dg-menu__panel {
  box-sizing: border-box;
  width: 288px;
  min-width: 128px;
  padding: var(--space-1);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), var(--shadow-menu);
  color: var(--color-text);
  font-family: var(--font-sans);
  text-align: left;
  outline: none;
}
.dg-menu__panel[hidden] { display: none; }
/* Opens upward from its trigger, aligned to its start */
.dg-menu > .dg-menu__panel {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  z-index: 50;
  transform-origin: bottom left;
  animation: dg-menu-in 100ms ease-out;   /* 100ms: no token */
}
@keyframes dg-menu-in { from { opacity: 0; transform: translateY(8px) scale(0.95); } }
.dg-menu__label { padding: var(--space-1-5) var(--space-2) var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-xs); line-height: 1.5; }

/* ---------- Items ---------- */
.dg-menu__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
  padding: var(--space-1-5) var(--space-2);
  border-radius: 8px;             /* no 8px radius token */
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: 20px;
  cursor: default;
  outline: none;
  user-select: none;
}
.dg-menu__item:hover, .dg-menu__item.is-hover,
.dg-menu__item:focus, .dg-menu__item.is-focus { background: var(--color-hairline); }
.dg-menu__item[aria-disabled="true"] { opacity: 0.5; pointer-events: none; }
.dg-menu__item-icon { display: flex; flex: none; align-items: center; justify-content: center; width: 16px; height: 16px; color: var(--color-text-tertiary); }
.dg-menu__item-icon .dg-icon { width: 14px; height: 14px; }
.dg-menu__item-text { flex: 1; min-width: 0; }
.dg-menu__item-name { display: block; color: var(--color-text); font-size: var(--text-sm); line-height: 16px; }
.dg-menu__item-desc {
  display: block;
  overflow: hidden;
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
  line-height: calc(20 / 14);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dg-menu__check { display: block; flex: none; visibility: hidden; color: var(--color-text); }
.dg-menu__check .dg-icon { width: 14px; height: 14px; }
.dg-menu__item[aria-checked="true"] .dg-menu__check { visibility: visible; }

/* ---------- Keyboard hints ---------- */
.dg-menu__hint {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-1);
  padding: var(--space-1-5) var(--space-2) var(--space-1);
  border-top: 1px solid var(--color-hairline);
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
  line-height: 16px;
}
.dg-menu__hint-item { display: flex; align-items: center; gap: var(--space-1); }
.dg-menu__kbd {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 var(--space-1);
  border-radius: 4px;             /* no 4px radius token */
  background: var(--color-hairline);
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: var(--text-2xs);
  line-height: 1;
}`,
      js: String.raw`root.querySelectorAll(".dg-menu").forEach((menu) => {
  const trigger = menu.querySelector(".dg-menu__trigger");
  const panel = menu.querySelector(".dg-menu__panel");
  if (!trigger || !panel || menu.dataset.dgReady) return;
  menu.dataset.dgReady = "true";
  const doc = menu.ownerDocument;
  const items = () => Array.from(panel.querySelectorAll('[role^="menuitem"]:not([aria-disabled="true"])'));

  const open = (focus) => {
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    const list = items();
    const target = focus === "last" ? list[list.length - 1] : focus ? panel.querySelector('[aria-checked="true"]') || list[0] : panel;
    if (target) target.focus();
  };
  const close = (refocus) => {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (refocus) trigger.focus();
  };
  const pick = (item) => {
    if (item.getAttribute("role") === "menuitemradio") {
      panel.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute("aria-checked", String(r === item)));
      const value = trigger.querySelector(".dg-menu__value");
      const name = item.querySelector(".dg-menu__item-name");
      if (value && name) value.textContent = name.textContent;
    }
    close(true);
  };

  // A click from the keyboard (detail 0) also moves focus to the first item.
  trigger.addEventListener("click", (e) => (panel.hidden ? open(e.detail === 0) : close(false)));
  trigger.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    open(e.key === "ArrowUp" ? "last" : true);
  });
  panel.addEventListener("keydown", (e) => {
    const list = items();
    const i = list.indexOf(doc.activeElement);
    let next = null;
    if (e.key === "ArrowDown") next = list[(i + 1) % list.length];
    else if (e.key === "ArrowUp") next = list[i <= 0 ? list.length - 1 : i - 1];
    else if (e.key === "Home") next = list[0];
    else if (e.key === "End") next = list[list.length - 1];
    else if (e.key === "Escape") close(true);
    else if (e.key === "Tab") close(false);
    else if ((e.key === "Enter" || e.key === " ") && i >= 0) pick(list[i]);
    else return;
    if (e.key !== "Tab") e.preventDefault();
    if (next) next.focus();
  });
  panel.addEventListener("click", (e) => {
    const item = e.target.closest('[role^="menuitem"]');
    if (item && item.getAttribute("aria-disabled") !== "true") pick(item);
  });
  // The highlight follows the pointer, so pointer and keyboard share one highlight.
  panel.addEventListener("pointermove", (e) => {
    const item = e.target.closest('[role^="menuitem"]:not([aria-disabled="true"])');
    if (item && item !== doc.activeElement) item.focus({ preventScroll: true });
  });
  doc.addEventListener("mousedown", (e) => {
    if (!panel.hidden && !menu.contains(e.target)) close(false);
  });
});`,
      examples: [
        { name: "Trigger", note: "32px, 12px text, the caret at half strength.", html: modelTrigger(' aria-expanded="false"') },
        { name: "Trigger, hover", pin: "is-hover", html: modelTrigger(' aria-expanded="false"') },
        { name: "Trigger, focus", pin: "is-focus", note: "A 2px violet ring at half strength.", html: modelTrigger(' aria-expanded="false"') },
        {
          name: "Open",
          note: "The model menu in the Ask box, opened upward. The trigger keeps its wash and the caret turns. Try the arrow keys and Escape.",
          width: 320,
          html: String.raw`<div style="display:flex;align-items:flex-end;height:150px">
  <div class="dg-menu">
  ${modelTrigger(' aria-expanded="true" aria-controls="dg-ex-menu-open-panel"')}
  <div class="dg-menu__panel" id="dg-ex-menu-open-panel" role="menu" aria-labelledby="dg-ex-menu-open-label" tabindex="-1">
    <div class="dg-menu__label" id="dg-ex-menu-open-label" aria-hidden="true">Model</div>
    <div class="dg-menu__item" role="menuitemradio" aria-checked="true" tabindex="-1">
      <span class="dg-menu__item-icon">{{icon:Robot}}</span>
      <span class="dg-menu__item-text"><span class="dg-menu__item-name">Datags Analyst</span><span class="dg-menu__item-desc">Answers from your filings and scores</span></span>
      <span class="dg-menu__check">{{icon:Check}}</span>
    </div>
  </div>
  </div>
</div>`,
        },
        {
          name: "Commands, with hints",
          note: "The commands list from the Ask box, with the keyboard hint row. Trend is shown disabled.",
          width: 320,
          html: String.raw`<div class="dg-menu__panel" role="menu" aria-label="Commands">${commandItem("FileMagnifyingGlass", "Explain", "A metric, in plain words")}${commandItem("Users", "Compare", "With similar companies")}${commandItem("Target", "Plan", "Steps to reach a target")}${commandItem("ChartBar", "Trend", "How a metric moved over time", ' aria-disabled="true"')}
  <div class="dg-menu__hint" aria-hidden="true">
    <span class="dg-menu__hint-item"><kbd class="dg-menu__kbd">↑</kbd><kbd class="dg-menu__kbd">↓</kbd>to move</span>
    <span class="dg-menu__hint-item"><kbd class="dg-menu__kbd">↵</kbd>to pick</span>
    <span class="dg-menu__hint-item"><kbd class="dg-menu__kbd">esc</kbd>to close</span>
  </div>
</div>`,
        },
        {
          name: "Item, hover",
          pin: "is-hover",
          note: "Pointer and keyboard share the same highlight.",
          width: 288,
          html: String.raw`<div class="dg-menu__item" role="menuitem" tabindex="-1">
  <span class="dg-menu__item-icon">{{icon:Users}}</span>
  <span class="dg-menu__item-text"><span class="dg-menu__item-name">Compare</span><span class="dg-menu__item-desc">With similar companies</span></span>
</div>`,
        },
        {
          name: "Item, chosen",
          note: "The check marks the current choice.",
          width: 288,
          html: String.raw`<div class="dg-menu__item" role="menuitemradio" aria-checked="true" tabindex="-1">
  <span class="dg-menu__item-icon">{{icon:Robot}}</span>
  <span class="dg-menu__item-text"><span class="dg-menu__item-name">Datags Analyst</span><span class="dg-menu__item-desc">Answers from your filings and scores</span></span>
  <span class="dg-menu__check">{{icon:Check}}</span>
</div>`,
        },
        {
          name: "Item, disabled",
          note: "Half strength and not pickable; arrow keys skip it.",
          width: 288,
          html: String.raw`<div class="dg-menu__item" role="menuitem" tabindex="-1" aria-disabled="true">
  <span class="dg-menu__item-icon">{{icon:ChartBar}}</span>
  <span class="dg-menu__item-text"><span class="dg-menu__item-name">Trend</span><span class="dg-menu__item-desc">How a metric moved over time</span></span>
</div>`,
        },
      ],
    },
  ],
};
