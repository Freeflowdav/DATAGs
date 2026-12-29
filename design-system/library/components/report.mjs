import { uploadState } from "./upload-state.mjs";
// Report and chat: the Ask me conversation and the report's building blocks (charts, actions, data sources,
// documents, the score dial). Copy and numbers are SAMPARKISU PRIVATE LIMITED's, from src/data.
// Example markup is built by the small helpers below so the long cards stay identical from example to example.

/* ------------------------------------------------------------------------------------------------------------
   Chat
   ------------------------------------------------------------------------------------------------------------ */
const chatAnswer = (text, link) =>
  `<p class="dg-chat__text">${text}</p>` +
  (link ? `\n      <a class="dg-chat__link" href="${link.to}">${link.label}{{icon:ArrowRight}}</a>` : "");
const chatTurn = (question, answer) => `  <li class="dg-chat__turn">
    <p class="dg-chat__question">${question}</p>
    <div class="dg-chat__answer">
      ${answer}
    </div>
  </li>`;
const chat = (...turns) => `<ol class="dg-chat" aria-label="Conversation">
${turns.join("\n")}
</ol>`;

const ANSWER = {
  score: chatAnswer(
    "Your score is 77/100, +35 pts on FY 2023-24, rated Healthy. The jump came from revenue (+68%) and turning cash-positive. 3 more points takes you to Strong (80); cash conversion is the quickest lever.",
    { label: "See the score breakdown", to: "/kpi/rfh" },
  ),
  peers: chatAnswer(
    "You’re ahead of 92% of 83 similar companies on Revenue &amp; Financial Health. Margins and burn are where you lead most; cash conversion is closest to the group average.",
    { label: "Open Revenue &amp; Financial Health", to: "/kpi/rfh" },
  ),
  fix: chatAnswer(
    "Start with cash conversion: at 41 days it’s your lowest-scoring metric, and getting under 30 days adds the most points. Next, upload your FY 2021-22 filing; it unlocks Growth on track, which isn’t scored yet. Customer concentration needs your top-customer share from your MIS.",
    { label: "See the financial gap in the report", to: "/report#rfh-financial-gap" },
  ),
  fallback: chatAnswer(
    "I can answer questions about your Revenue &amp; Financial Health score, its metrics and how you compare with similar companies. Try asking why your score changed, or how to improve cash conversion.",
  ),
  thinking: `<output class="dg-chat__thinking" aria-live="polite"><span class="dg-sr-only">Flowmate is answering</span><span class="dg-thinking" aria-hidden="true" data-dg-thinking="Reading your filings…|Checking the metrics…|Comparing with peers…">Reading your filings…</span></output>`,
  stopped: `<p class="dg-chat__stopped">Stopped. Ask again or pick a suggestion.</p>`,
  failed: `<p class="dg-inline-error" role="alert">{{icon:WarningCircle}}<span class="dg-inline-error__text">I couldn’t answer that just now. Check your connection and try again.</span><button class="dg-inline-error__retry" type="button">Retry</button></p>`,
};

/* ------------------------------------------------------------------------------------------------------------
   Bar chart
   ------------------------------------------------------------------------------------------------------------ */
const KIND = { ghost: "", glow: " dg-bar-chart__bar--glow", loss: " dg-bar-chart__bar--loss", plan: " dg-bar-chart__bar--plan" };
function barChart({ caption, label, cols, axis, goal, zero, key, valueStyle = "", aspect = "" }) {
  const bars = cols
    .map((c) => {
      const inner =
        (c.knob ? `<span class="dg-bar-chart__knob"></span>` : "") +
        (c.value ? `<span class="dg-bar-chart__value${valueStyle}">${c.value}</span>` : "");
      return `      <span class="dg-bar-chart__col"><span class="dg-bar-chart__bar${KIND[c.kind || "ghost"]}" style="height: ${c.h}%">${inner}</span></span>`;
    })
    .join("\n");
  return `<figure class="dg-bar-chart"${aspect ? ` style="--dg-bar-chart-aspect: ${aspect}"` : ""}>
  <figcaption class="dg-bar-chart__caption"><span>${caption}</span></figcaption>
  <div class="dg-bar-chart__plot" role="img" aria-label="${label}">
    <div class="dg-bar-chart__bars"${zero ? ` style="--dg-bar-chart-zero: ${zero}%"` : ""}>
${zero ? `      <span class="dg-bar-chart__zero"></span>\n` : ""}${bars}
${goal ? `      <span class="dg-bar-chart__goal" style="bottom: ${goal.at}%"><span class="dg-bar-chart__goal-label">${goal.label}</span></span>\n` : ""}    </div>
    <div class="dg-bar-chart__axis">${axis.map((a) => `<span>${a}</span>`).join("")}</div>
  </div>
  <ul class="dg-bar-chart__key">
${key.map(([mark, words]) => `    <li><span class="dg-bar-chart__mark dg-bar-chart__mark--${mark}" aria-hidden="true"></span>${words}</li>`).join("\n")}
  </ul>
</figure>`;
}
const YEARS = ["FY 2022-23", "FY 2023-24", "FY 2024-25"];
const QUARTER_AXIS = ["Q1 FY23", "", "Q3 FY23", "", "Q1 FY24", "", "Q3 FY24", "", "Q1 FY25", "", "Q3 FY25", ""];
// Adjusted revenue each quarter (₹ L) on a 0 to 4 axis, so the ₹3.75 L target pace fits.
const AR_QUARTERS = [0.5, 0.75, 1.5, 2.25, 22.5, 32.5, 40, 52.5, 50, 57.5, 65, 75];
// Burn: quarterly EBITDA (₹ K) on a −15 to 15 axis; zero sits at 50%.
const BURN = [-12, -9, -6, -3, -4, 2, 5, 7, 6, 9, 11, 14];

/* ------------------------------------------------------------------------------------------------------------
   Action card
   ------------------------------------------------------------------------------------------------------------ */
const SOURCE_DEFINITION = "Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder’s pitch deck.";
const ACTIONS = {
  protect: {
    rank: 1,
    type: "Protect revenue",
    icon: "{{icon:ShieldCheck:fill}}",
    chip: "",
    title: "Turn paid-school pilots into full-year Padakattu adoptions billed at the start of the year",
    why: "Your cushion is ₹41,000. One school that doesn’t renew can wipe it out.",
    steps: [
      "List every school that ran a paid pilot and offer each a full-year adoption: letter-block kits per classroom plus teacher training",
      "Bill the full year at the start of the academic year, before the akshara and kaagunita modules begin",
      "Book each renewal conversation a term before the school’s year ends",
    ],
    impact: "+₹0.65L gross profit a month for each extra ₹1L of monthly school revenue (65.3% gross margin)",
  },
  grow: {
    rank: 2,
    type: "Grow revenue",
    icon: "{{icon:TrendUp:fill}}",
    chip: " dg-action-card__chip--grow",
    title: "Sell full-term online classes to overseas learners using teaching time you already pay for",
    why: "Variable costs were only ₹1.11L of ₹9.59L. Most teaching cost is paid whatever you sell.",
    steps: [
      "Package a full term (akshara, kaagunita, vyanjana-swara), paid upfront, instead of per session",
      "Ship a Padakattu magnetic letters kit with every term enrolment",
      "Reach overseas Kannada-speaking parents through the communities and social channels that already bring learners",
      "Each month, track teaching hours sold against hours free, to see when a new batch needs a hire",
    ],
    impact: "About ₹0.89L operating income per ₹1L of new revenue until a new hire is needed",
  },
};
function actionCard(id, a, { open = false, done = [], current = false } = {}) {
  const n = a.steps.length;
  const count = done.filter(Boolean).length;
  const steps = a.steps
    .map(
      (s, i) => `          <li class="dg-action-card__step"><input id="${id}-s${i + 1}" type="checkbox"${done[i] ? " checked" : ""}><label for="${id}-s${i + 1}">${s}</label></li>`,
    )
    .join("\n");
  return `  <li class="dg-action-card" id="${id}" aria-labelledby="${id}-title"${current ? ` aria-current="true"` : ""}>
    <button class="dg-action-card__toggle" type="button" aria-expanded="${open}" aria-controls="${id}-body">
      <span class="dg-action-card__rank">${a.rank}</span>
      <span class="dg-action-card__head">
        <span class="dg-action-card__type"><span class="dg-action-card__chip${a.chip}" aria-hidden="true">${a.icon}</span>${a.type}</span>
        <span class="dg-action-card__title" id="${id}-title">${a.title}</span>
        <span class="dg-action-card__progress"${!open && count > 0 ? "" : " hidden"}>${count} of ${n} steps done</span>
      </span>
      <span class="dg-action-card__caret">{{icon:CaretDown}}</span>
    </button>
    <div class="dg-action-card__body" id="${id}-body"${open ? "" : " hidden"}>
      <div>
        <p class="dg-action-card__label">Why</p>
        <p class="dg-action-card__why">${a.why}</p>
      </div>
      <fieldset class="dg-action-card__steps">
        <legend class="dg-action-card__label">Steps <span class="dg-action-card__count">· ${count} of ${n} done</span></legend>
        <ul class="dg-action-card__step-list">
${steps}
        </ul>
      </fieldset>
      <div class="dg-action-card__impact">
        <div class="dg-action-card__impact-main">
          <p class="dg-action-card__label">Impact</p>
          <p class="dg-action-card__impact-text">${a.impact}</p>
        </div>
        <span class="dg-source-tag"><button class="dg-source-tag__button" type="button" aria-describedby="${id}-tip">Inferred</button><span class="dg-source-tag__tip" id="${id}-tip" role="tooltip">${SOURCE_DEFINITION}</span></span>
      </div>
    </div>
  </li>`;
}
const actionList = (...cards) => `<ol class="dg-action-list" aria-label="Where to act">
${cards.join("\n")}
</ol>`;

/* ------------------------------------------------------------------------------------------------------------
   Data completeness
   ------------------------------------------------------------------------------------------------------------ */
const SOURCES = [
  {
    id: "mis",
    missing: "Cash balance and monthly MIS",
    ask: "cash balance and monthly MIS",
    unlocks: "How many weak months you can survive",
    action: { label: "Upload MIS", to: "/company#documents" },
    details: [
      "Closing cash",
      "Revenue by stream: paid schools, online classes, Padakattu kits, teacher training, CSR-funded placements",
      "Cost of delivery per stream",
      "Fixed costs marked: teacher salaries, content, depreciation",
      "Monthly revenue back to FY24",
      "Top three customers",
    ],
  },
  {
    id: "streams",
    missing: "Revenue split by stream",
    ask: "revenue split by stream",
    unlocks: "Margin for every stream and a check on the deck’s 70/30 mix",
    action: { label: "Upload MIS", to: "/company#documents" },
  },
  {
    id: "fy26",
    missing: "FY26 accounts",
    ask: "FY26 accounts",
    unlocks: "This read reflects FY26 instead of FY25",
    action: { label: "File FY26 AOC-4", to: "https://www.mca.gov.in" },
    followUp: { label: "Check for new filings", to: "/ask-me" },
    dataAge: "Latest filed: FY25",
  },
  {
    id: "deck",
    missing: "Updated deck",
    ask: "updated deck",
    unlocks: "Projections compared against current plans",
    action: { label: "Upload deck", to: "/company#documents" },
  },
];
function sourceRow(idp, s, { complete = false, investor = false, detailsOpen = false } = {}) {
  const external = /^https?:/.test(s.action.to);
  const details = s.details
    ? `
      <div class="dg-completeness__disclosure">
        <button class="dg-completeness__disclosure-toggle" type="button" aria-expanded="${detailsOpen}" aria-controls="${idp}-${s.id}-details">{{icon:CaretDown}}What to include</button>
        <div class="dg-completeness__disclosure-body" id="${idp}-${s.id}-details"${detailsOpen ? "" : " hidden"}>
          <ul class="dg-completeness__details">
${s.details.map((d) => `            <li>${d}</li>`).join("\n")}
          </ul>
        </div>
      </div>`
    : "";
  const action =
    investor || complete
      ? ""
      : `
    <div class="dg-completeness__action">
      <a class="dg-completeness__button" href="${s.action.to}"${external ? ` target="_blank" rel="noreferrer"` : ""}>${s.action.label}${external ? `<span class="dg-sr-only"> (opens in a new tab)</span>` : ""}</a>${
        s.followUp ? `\n      <a class="dg-completeness__then" href="${s.followUp.to}">Then: ${s.followUp.label}</a>` : ""
      }
    </div>`;
  return `  <li class="dg-completeness__row${complete ? " dg-completeness__row--complete" : ""}">
    <span class="dg-completeness__icon" aria-hidden="true">${complete ? "{{icon:CheckCircle:fill}}" : "{{icon:CircleDashed:bold}}"}</span>
    <div class="dg-completeness__what">
      <p class="dg-completeness__status"><span class="dg-completeness__state">${complete ? "Complete" : "Missing"}</span>${s.dataAge ? `<span class="dg-completeness__age">· ${s.dataAge}</span>` : ""}</p>
      <p class="dg-completeness__name">${investor ? `Ask for: ${s.ask}` : s.missing}</p>${details}
    </div>
    <div class="dg-completeness__unlocks">
      <p class="dg-completeness__unlocks-label">{{icon:LockOpen}}Unlocks</p>
      <p class="dg-completeness__unlocks-text">${s.unlocks}</p>
    </div>${action}
  </li>`;
}
function completeness(idp, { complete = [], investor = false, notPriorityOpen = false, detailsOpen = false } = {}) {
  const done = complete.filter(Boolean).length;
  const segments = SOURCES.map((_, i) => `<span class="dg-completeness__segment${complete[i] ? " dg-completeness__segment--done" : ""}"></span>`).join("");
  const later = investor
    ? ""
    : `
  <div class="dg-completeness__later">
    <div class="dg-completeness__disclosure">
      <button class="dg-completeness__disclosure-toggle" type="button" aria-expanded="${notPriorityOpen}" aria-controls="${idp}-later">{{icon:CaretDown}}Not a priority right now</button>
      <div class="dg-completeness__disclosure-body" id="${idp}-later"${notPriorityOpen ? "" : " hidden"}>
        <ul class="dg-completeness__later-list">
          <li>
            <p class="dg-completeness__later-title">Cash conversion cycle</p>
            <p class="dg-completeness__later-body">Debtor days and cash conversion cycle are both 0. Collecting one day sooner frees only ₹2,720, so working capital isn’t where effort pays.</p>
          </li>
        </ul>
      </div>
    </div>
  </div>`;
  return `<section class="dg-completeness" aria-labelledby="${idp}-title">
  <div class="dg-completeness__head">
    <div class="dg-completeness__heading">
      <h3 class="dg-completeness__title" id="${idp}-title">${investor ? "Diligence questions" : "Improve this read"}</h3>
      <p class="dg-completeness__sub">${investor ? "What to ask the founder before relying on this read" : "What each missing source would add to this read"}</p>
    </div>
    <div class="dg-completeness__meter">
      <span class="dg-completeness__segments" aria-hidden="true">${segments}</span>
      <p class="dg-completeness__count">${done} of ${SOURCES.length} data sources complete</p>
    </div>
  </div>
  <ul class="dg-completeness__list dg-chart-ground">
${SOURCES.map((s, i) => sourceRow(idp, s, { complete: complete[i], investor, detailsOpen: detailsOpen && i === 0 })).join("\n")}
  </ul>${later}
</section>`;
}

/* ------------------------------------------------------------------------------------------------------------
   Document slots
   ------------------------------------------------------------------------------------------------------------ */
const indent = (s, pad) => s.split("\n").map((l) => pad + l).join("\n");
const DOC = {
  deck: { name: "Pitch deck", lower: "pitch deck", what: "The deck you show investors this year", formats: "PDF, PPT or PPTX", ext: "pdf,ppt,pptx", maxMb: 150, icon: "{{icon:PresentationChart}}" },
  filing: { name: "MCA filing", lower: "MCA filing", what: "Your annual accounts (AOC-4) for the year", formats: "PDF", ext: "pdf", maxMb: 20, icon: "{{icon:FileText}}" },
  mis: { name: "MIS", lower: "MIS", what: "Your monthly management accounts: revenue, costs and cash", formats: "PDF, XLSX or CSV", ext: "pdf,xlsx,csv", maxMb: 20, icon: "{{icon:Table}}" },
};
const slotAttrs = (k) => `data-name="${k.lower}" data-formats="${k.formats}" data-extensions="${k.ext}" data-max-mb="${k.maxMb}"`;
const picker = (k) => `<input class="dg-sr-only" type="file" accept="${k.ext.split(",").map((x) => `.${x}`).join(",")}" tabindex="-1" aria-hidden="true">`;
const slotError = (id, text) =>
  `<p class="dg-inline-error dg-doc-slot__error" id="${id}-error" role="alert"${text ? "" : " hidden"}>{{icon:WarningCircle}}<span class="dg-doc-slot__error-text">${text || ""}</span></p>`;
function emptySlot(id, kind, { error = "", failed = false } = {}) {
  const k = DOC[kind];
  return `<div class="dg-doc-slot ${failed ? "dg-doc-slot--failed" : "dg-doc-slot--empty"}" role="group" aria-labelledby="${id}-title" ${slotAttrs(k)}>
  <div class="dg-doc-slot__main">
    <span class="dg-doc-slot__icon" aria-hidden="true">${k.icon}</span>
    <div class="dg-doc-slot__text">
      <p class="dg-doc-slot__title" id="${id}-title">${k.name}</p>
      <p class="dg-doc-slot__what">${k.what}</p>
    </div>
  </div>${failed ? `
${indent(uploadState("failed"), "  ")}` : ""}
  <div class="dg-doc-slot__actions">
    <button class="dg-btn dg-btn--primary" type="button" data-pick${error ? ` aria-describedby="${id}-error"` : ""}>{{icon:UploadSimple}}${failed ? "Upload another copy" : "Choose file"}</button>
    <span class="dg-doc-slot__hint">or drop it here · ${k.formats}, up to ${k.maxMb} MB</span>
  </div>
  ${slotError(id, error)}
  ${picker(k)}
</div>`;
}
function filledSlot(id, kind, fy, file, { fresh = false, error = "", state = "used", progress = 0 } = {}) {
  const k = DOC[kind];
  const busy = state === "uploading" || state === "reading";
  const icon = /\.xlsx?$/.test(file.name) ? "{{icon:FileXls}}" : "{{icon:FilePdf}}";
  return `<div class="dg-doc-slot dg-doc-slot--filled" role="group" aria-labelledby="${id}-title" ${slotAttrs(k)}>
  <div class="dg-doc-slot__main">
    <span class="dg-doc-slot__icon" aria-hidden="true">${icon}</span>
    <div class="dg-doc-slot__text">
      <p class="dg-doc-slot__kicker" id="${id}-title">${k.name} · ${fy}</p>
      <p class="dg-doc-slot__name" title="${file.name}">${file.name}</p>
      <p class="dg-doc-slot__meta">${file.size} · ${fresh ? "Added today" : `Added ${file.added}`}</p>
    </div>
  </div>
${indent(uploadState(state, progress), "  ")}
  <div class="dg-doc-slot__actions">
    ${busy ? `<button class="dg-btn dg-btn--secondary" type="button">{{icon:X}}Cancel</button>` : `<button class="dg-btn dg-btn--secondary" type="button" data-pick${error ? ` aria-describedby="${id}-error"` : ""}>{{icon:ArrowsClockwise}}Replace</button>${
      fresh ? `\n    <button class="dg-btn dg-btn--secondary" type="button">{{icon:Trash}}Remove</button>` : ""
    }`}
  </div>
  ${slotError(id, error)}
  ${picker(k)}
</div>`;
}
const DECK_FILE = { name: "Samparkisu-deck-2025.pdf", size: "8.4 MB", added: "02 Nov 2026" };
const MIS_FILE = { name: "MIS-FY25-26.xlsx", size: "312 KB", added: "02 Nov 2026" };

/* ------------------------------------------------------------------------------------------------------------
   Score dial
   ------------------------------------------------------------------------------------------------------------ */
const dial = (score, band) => `<div class="dg-score-dial" role="img" aria-label="Score ${score} out of 100, ${band}" style="--dg-score-dial-score: ${score}">
  <span class="dg-score-dial__bands"></span>
  <span class="dg-score-dial__notches"></span>
  <span class="dg-score-dial__center"><span class="dg-score-dial__value">${score}</span><span class="dg-score-dial__label">out of 100</span></span>
  <span class="dg-score-dial__band"><span class="dg-status dg-status--accent"><span class="dg-status__dot"></span>${band}</span></span>
</div>`;

export default {
  id: "report",
  name: "Report and chat",
  intro:
    "Where Flowmate answers back: the Ask me conversation, the report's soft-glow charts, ranked actions, the data that would sharpen the read, the founder's documents and the score dial.",
  components: [
    /* ======================================================================================================== */
    {
      id: "chat",
      name: "Chat messages",
      summary: "The Ask me conversation: the founder's question in a black bubble on the right, Datags' answer in a white bubble on the left.",
      source: "src/components/datags/ask-datags.tsx (Conversation) · src/data/mock/ask.ts",
      guidelines: [
        "Answers are a few plain sentences built from the company's own numbers, with at most one link to the page that says more.",
        "While an answer loads, show the working words (Reading your filings…). After Stop, say Stopped and point to the suggestions.",
        "Only a failed answer offers Retry. A stopped one doesn't, because the founder chose to stop it.",
        "The working line composes .dg-thinking and the failure composes .dg-inline-error from Feedback; the suggestions under the chat are .dg-suggestions from Actions.",
      ],
      a11y: [
        "An <ol aria-label=\"Conversation\"> with one <li> per question and answer.",
        "The working line is a polite live region with a steady label (Flowmate is answering); the cycling words are aria-hidden.",
        "A failed answer is role=\"alert\" and its Retry is a real button.",
      ],
      stage: "canvas",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-chat"] { box-sizing: border-box; }
.dg-chat {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-sans);
}
.dg-chat__turn { display: flex; flex-direction: column; gap: var(--space-2-5); }

/* The question: black, right-aligned, its tail corner at the bottom right */
.dg-chat__question {
  margin: 0 0 0 auto;
  max-width: 85%;
  padding: var(--space-2-5) var(--space-4);
  border-radius: var(--radius-xl) var(--radius-xl) 8px var(--radius-xl); /* 8px: the app's rounded-md (radius 10px × 0.8) */
  background: var(--color-action);
  color: var(--color-on-action);
  font-size: var(--text-base);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

/* The answer: white, stretches to 92%, its tail corner at the bottom left */
.dg-chat__answer {
  max-width: 92%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl) var(--radius-xl) var(--radius-xl) 8px;
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-size: var(--text-base);
  line-height: 1.625;
}
.dg-chat__text { margin: 0; }
.dg-chat__link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-2);
  border-radius: 4px;
  color: var(--color-primary);
  font-size: var(--text-md);
  font-weight: 500;
  text-decoration: none;
}
.dg-chat__link .dg-icon { width: 14px; height: 14px; }
.dg-chat__link:hover, .dg-chat__link.is-hover { text-decoration: underline; }
.dg-chat__link:focus-visible, .dg-chat__link.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }

/* Stopped by the founder */
.dg-chat__stopped { margin: 0; color: var(--color-text-tertiary); }

/* Working: a steady label for screen readers, cycling words on screen (.dg-thinking shimmers them) */
.dg-chat__thinking {
  display: flex;
  align-items: baseline;
  justify-content: flex-start;
  gap: var(--space-3);
  color: var(--color-text-tertiary);
  font-size: var(--text-base);
  font-weight: 500;
}`,
      js: String.raw`root.querySelectorAll("[data-dg-thinking]").forEach((el) => {
  const words = el.getAttribute("data-dg-thinking").split("|");
  let i = 0;
  setInterval(() => {
    i = (i + 1) % words.length;
    el.textContent = words[i];
  }, 1100);
});`,
      examples: [
        { name: "Question and answer", width: 640, html: chat(chatTurn("Why did my score go up?", ANSWER.score)) },
        {
          name: "Conversation",
          width: 640,
          note: "Questions from the suggestion chips; each answer links to the page it draws on.",
          html: chat(chatTurn("How do I compare with similar companies?", ANSWER.peers), chatTurn("What should I fix first?", ANSWER.fix)),
        },
        { name: "Answer without a link", width: 640, note: "The fallback for a question outside the score.", html: chat(chatTurn("Can you check my GST returns?", ANSWER.fallback)) },
        { name: "Answer link, hover", pin: "is-hover", stage: "surface", html: String.raw`<a class="dg-chat__link" href="/kpi/rfh">See the score breakdown{{icon:ArrowRight}}</a>` },
        { name: "Answer link, focus", pin: "is-focus", stage: "surface", html: String.raw`<a class="dg-chat__link" href="/kpi/rfh">See the score breakdown{{icon:ArrowRight}}</a>` },
        { name: "Answering", width: 640, note: "The words change every 1.1 seconds until the answer lands.", html: chat(chatTurn("How are my margins holding up?", ANSWER.thinking)) },
        { name: "Stopped", width: 640, note: "The founder pressed Stop in the chat box.", html: chat(chatTurn("How are my margins holding up?", ANSWER.stopped)) },
        { name: "Couldn't answer", width: 640, note: "The request failed. Retry asks the same question again.", html: chat(chatTurn("What should I fix first?", ANSWER.failed)) },
      ],
    },

    /* ======================================================================================================== */
    {
      id: "bar-chart",
      name: "Bar chart",
      summary: "A CSS bar chart in the report's soft-glow style: pale ghost pillars for context and one glowing violet bar for the number that matters.",
      source: "src/components/datags/kpi/metric-chart.tsx · src/index.css (chart-ground, bar-ghost, bar-glow, glow-shadow, chart-knob, hatch-coral)",
      guidelines: [
        "One glowing bar per chart: the latest year or quarter. Everything before it is a ghost bar with its 1px violet edge.",
        "Coral is only for the target line, a loss below zero and the deck's plan. A cohort median would be a grey dashed line, never coral.",
        "Write the value on the glowing bar and the key as words under the chart, with marks shaped like the bars: never squares.",
        "Heights are percentages of the axis top: pick a round top just above the largest value or the target. Quarters use the app's 4.2 : 1; a few years read better at --dg-bar-chart-aspect: 2.6 / 1.",
        "Loading keeps the chart's shape with skeleton bars; empty and error take the plot's place at the same height. .dg-chart-ground is the same ground for any report panel.",
      ],
      a11y: [
        "The plot is role=\"img\" with one sentence that gives every value; the bars inside are decorative.",
        "Loading sets aria-busy=\"true\" on the figure and announces Loading … chart with role=\"status\".",
        "The error is role=\"alert\" with a Retry button; the key stays readable text.",
      ],
      stage: "surface",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-bar-chart"], [class*="dg-bar-chart"]::before, .dg-chart-ground { box-sizing: border-box; }

/* The chart ground: a pale panel that warms toward violet at its base. Every report chart sits on it. */
.dg-chart-ground,
.dg-bar-chart {
  border-radius: var(--radius-xl);
  background:
    radial-gradient(120% 70% at 50% 115%, color-mix(in oklab, var(--color-primary) 5%, transparent), transparent 70%),
    var(--gradient-chart-ground);
  box-shadow: var(--shadow-chart-ground);
}

.dg-bar-chart {
  /* The marks, defined once: ghost (context), glow (the number that matters), loss, plan (the deck's target) */
  --dg-bar-chart-ghost: linear-gradient(180deg, color-mix(in oklab, var(--color-primary) 32%, var(--color-bg-surface)), color-mix(in oklab, var(--color-primary) 20%, var(--color-bg-surface)));
  --dg-bar-chart-glow:
    radial-gradient(circle at 30% 14%, rgb(255 255 255 / 0.9) 0 1px, transparent 1.6px),
    radial-gradient(circle at 68% 30%, rgb(255 255 255 / 0.75) 0 1px, transparent 1.6px),
    radial-gradient(circle at 40% 48%, rgb(255 255 255 / 0.6) 0 0.8px, transparent 1.4px),
    radial-gradient(circle at 72% 66%, rgb(255 255 255 / 0.5) 0 0.8px, transparent 1.4px),
    linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip));
  --dg-bar-chart-loss: linear-gradient(180deg, color-mix(in oklab, var(--color-secondary) 30%, var(--color-bg-surface)), color-mix(in oklab, var(--color-secondary) 18%, var(--color-bg-surface)));
  --dg-bar-chart-plan: repeating-linear-gradient(-45deg, var(--color-secondary) 0 1.5px, transparent 1.5px 6px);
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: var(--space-4);
  font-family: var(--font-sans);
}
@media (min-width: 640px) { .dg-bar-chart { padding: var(--space-6); } }

.dg-bar-chart__caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
}

/* Plot: bars on top, the axis row under them. 4.2 : 1 with the app's 14px top and 10px side margins.
   A chart of a few years reads better at 2.6 : 1 (set --dg-bar-chart-aspect on the figure). */
.dg-bar-chart__plot {
  display: grid;
  grid-template-rows: minmax(0, 1fr) 28px;
  aspect-ratio: var(--dg-bar-chart-aspect, 4.2 / 1);
  min-height: 132px;
  padding: 14px 10px 0;
}
.dg-bar-chart__bars,
.dg-bar-chart__axis {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
}
.dg-bar-chart__bars { position: relative; }
.dg-bar-chart__col { position: relative; }
.dg-bar-chart__axis { align-items: center; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-bar-chart__axis > span { text-align: center; white-space: nowrap; }

/* A bar: 60% of its column (at most 48px, so a few bars stay pillars), standing on zero.
   The paint is on ::before so the glow never blurs the label. */
.dg-bar-chart__bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: var(--dg-bar-chart-zero, 0%);
  width: min(60%, 48px);
  margin-inline: auto;
  min-height: 2px;
}
.dg-bar-chart__bar::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 4px 4px 0 0;
  background-image: var(--dg-bar-chart-ghost);
  box-shadow: inset 0 0 0 1px var(--color-primary-border);
}
.dg-bar-chart__bar--glow::before {
  background-image: var(--dg-bar-chart-glow);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), inset 0 0 0 1px rgb(255 255 255 / 0.12);
  filter: drop-shadow(0 6px 14px color-mix(in oklab, var(--color-primary) 40%, transparent));
}
/* A loss hangs below zero: pale coral with a dashed edge */
.dg-bar-chart__bar--loss { top: calc(100% - var(--dg-bar-chart-zero, 0%)); bottom: auto; }
.dg-bar-chart__bar--loss::before {
  border: 1px dashed var(--color-secondary-text);
  border-radius: 0 0 4px 4px;
  background-image: var(--dg-bar-chart-loss);
  box-shadow: none;
}
/* The deck's plan: a target the founder set, hatched coral on its pale tint */
.dg-bar-chart__bar--plan::before {
  border: 1px dashed var(--color-secondary-text);
  background-color: var(--color-secondary-subtle);
  background-image: var(--dg-bar-chart-plan);
  box-shadow: none;
}

/* The value on the bar that matters */
.dg-bar-chart__value {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 6px);
  transform: translateX(-50%);
  color: var(--color-primary-deep);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dg-bar-chart__value--pill {
  padding: 5px var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-chip), 0 0 0 1px var(--color-hairline);
  color: var(--color-text);
}
/* The white knob that caps the bar that matters */
.dg-bar-chart__knob {
  position: absolute;
  left: 50%;
  top: 0;
  z-index: 1;
  width: 14px;
  height: 14px;
  transform: translate(-50%, -50%);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-primary) 24%, transparent), 0 2px 6px rgb(30 20 90 / 0.28);
}
.dg-bar-chart__knob ~ .dg-bar-chart__value { bottom: calc(100% + 16px); }

/* Zero, when values go below it */
.dg-bar-chart__zero {
  position: absolute;
  left: 0;
  right: 0;
  bottom: var(--dg-bar-chart-zero, 0%);
  height: 1px;
  background: var(--color-border-strong);
}

/* The target: a dashed coral line across the plot, drawn above the bars, labelled at its left end */
.dg-bar-chart__goal {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 2;
  height: 1.5px;
  transform: translateY(50%);
  background-image: repeating-linear-gradient(90deg, var(--color-secondary) 0 5px, transparent 5px 9px);
  pointer-events: none;
}
.dg-bar-chart__goal-label {
  position: absolute;
  left: 0;
  bottom: 5px;
  color: var(--color-secondary-text);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

/* The key: words, each after a mark shaped like the thing it names */
.dg-bar-chart__key {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1-5) var(--space-5);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}
.dg-bar-chart__key > li { display: inline-flex; align-items: center; gap: var(--space-1-5); }
.dg-bar-chart__mark { flex: none; display: inline-block; width: 6px; height: 12px; border-radius: 2px 2px 0 0; }
.dg-bar-chart__mark--ghost { background-image: var(--dg-bar-chart-ghost); box-shadow: inset 0 0 0 1px var(--color-primary-border); }
.dg-bar-chart__mark--glow { background-image: linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip)); }
.dg-bar-chart__mark--loss { border: 1px dashed var(--color-secondary-text); border-radius: 0 0 2px 2px; background-image: var(--dg-bar-chart-loss); }
.dg-bar-chart__mark--plan { border: 1px dashed var(--color-secondary-text); background-color: var(--color-secondary-subtle); background-image: var(--dg-bar-chart-plan); }
.dg-bar-chart__mark--goal { width: 14px; height: 1.5px; border-radius: 0; background-image: repeating-linear-gradient(90deg, var(--color-secondary) 0 5px, transparent 5px 9px); }

/* Loading, empty and error keep the plot's size */
.dg-bar-chart__status { display: grid; aspect-ratio: var(--dg-bar-chart-aspect, 4.2 / 1); min-height: 132px; }
.dg-bar-chart__status > * { height: 100%; }
.dg-bar-chart__loading {
  display: flex;
  align-items: flex-end;
  gap: 3%;
  aspect-ratio: 4.2 / 1;
  min-height: 132px;
  padding: 12px 4px 28px;
}
.dg-bar-chart__loading > .dg-skeleton { flex: 1; border-radius: 4px 4px 0 0; }
.dg-bar-chart--error {
  border: 1px solid var(--color-negative-border);
  background: var(--color-negative-surface);
  box-shadow: none;
}`,
      examples: [
        {
          name: "Ready",
          width: 600,
          note: "Axis top ₹12 L. The latest year glows; earlier years are ghosts.",
          html: barChart({
            aspect: "2.6 / 1",
            caption: "₹ L a year · FY 2022-23 to FY 2024-25",
            label: "Adjusted revenue by year: FY 2022-23 ₹0.2 L, FY 2023-24 ₹5.9 L, FY 2024-25 ₹9.9 L, up 68%.",
            cols: [{ h: 1.67 }, { h: 49.17 }, { h: 82.5, kind: "glow", value: "₹9.9 L" }],
            axis: YEARS,
            key: [["ghost", "Earlier years"], ["glow", "FY 2024-25"]],
          }),
        },
        {
          name: "With a target",
          width: 600,
          note: "Axis top ₹16 L, so the ₹15 L target fits with its label.",
          html: barChart({
            aspect: "2.6 / 1",
            caption: "₹ L a year · FY 2022-23 to FY 2024-25",
            label: "Adjusted revenue by year: FY 2022-23 ₹0.2 L, FY 2023-24 ₹5.9 L, FY 2024-25 ₹9.9 L, against a target of ₹15 L a year.",
            cols: [{ h: 1.25 }, { h: 36.88 }, { h: 61.88, kind: "glow", value: "₹9.9 L" }],
            axis: YEARS,
            goal: { at: 93.75, label: "Target ₹15 L" },
            key: [["ghost", "Earlier years"], ["glow", "FY 2024-25"], ["goal", "Target: ₹15 L a year"]],
          }),
        },
        {
          name: "Quarterly, against the target pace",
          width: 600,
          note: "As on the Adjusted revenue page: twelve quarters, six labels, ₹15 L a year is ₹3.75 L a quarter.",
          html: barChart({
            caption: "₹ L · Q1 FY23 to Q4 FY25",
            label: "Adjusted revenue each quarter, Q1 FY23 to Q4 FY25: from ₹0.02 L to ₹3.0 L in the latest quarter, against a target pace of ₹3.75 L a quarter.",
            cols: AR_QUARTERS.map((h, i) => (i === AR_QUARTERS.length - 1 ? { h, kind: "glow" } : { h })),
            axis: QUARTER_AXIS,
            goal: { at: 93.75, label: "₹3.75 L a quarter" },
            key: [["ghost", "Earlier quarters"], ["glow", "Latest quarter"], ["goal", "Target pace: ₹15 L a year"]],
          }),
        },
        {
          name: "Value in a white knob",
          width: 600,
          note: "Optional: the knob caps the bar that matters and the value sits in the white read-out pill.",
          html: barChart({
            aspect: "2.6 / 1",
            caption: "₹ L a year · FY 2022-23 to FY 2024-25",
            label: "Adjusted revenue by year: FY 2022-23 ₹0.2 L, FY 2023-24 ₹5.9 L, FY 2024-25 ₹9.9 L, up 68%.",
            cols: [{ h: 1.25 }, { h: 36.88 }, { h: 61.88, kind: "glow", value: "₹9.9 L", knob: true }],
            axis: YEARS,
            valueStyle: " dg-bar-chart__value--pill",
            key: [["ghost", "Earlier years"], ["glow", "FY 2024-25"]],
          }),
        },
        {
          name: "With losses",
          width: 600,
          note: "Burn: zero sits at 50% (axis −₹15 K to ₹15 K). Loss quarters hang below it in pale coral.",
          html: barChart({
            caption: "₹ K EBITDA · Q1 FY23 to Q4 FY25",
            label: "Burn, quarterly EBITDA: a loss in each of the first five quarters, from −₹12 K in Q1 FY23, then positive every quarter from Q2 FY24, reaching ₹14 K in Q4 FY25.",
            zero: 50,
            cols: BURN.map((v, i) => ({ h: +((Math.abs(v) / 30) * 100).toFixed(2), kind: v < 0 ? "loss" : i === BURN.length - 1 ? "glow" : "ghost" })),
            axis: QUARTER_AXIS,
            key: [["ghost", "Earlier quarters"], ["glow", "Latest quarter"], ["loss", "Loss"]],
          }),
        },
        {
          name: "Filed against the deck's plan",
          width: 600,
          note: "The deck's projections are targets the founder set, so they're hatched coral. Axis top ₹60 L.",
          html: barChart({
            aspect: "2.6 / 1",
            caption: "₹ L a year · FY25 filed and the deck’s plan",
            label: "Revenue filed for FY25, ₹9.93 L, against the deck’s plan: ₹22 L in 2025, ₹36 L in 2026 and ₹57 L in 2027.",
            cols: [{ h: 16.55, kind: "glow", value: "₹9.93 L" }, { h: 36.67, kind: "plan" }, { h: 60, kind: "plan" }, { h: 95, kind: "plan" }],
            axis: ["FY25 filed", "Deck 2025", "Deck 2026", "Deck 2027"],
            key: [["glow", "Filed"], ["plan", "Projected in the deck"]],
          }),
        },
        {
          name: "Loading",
          width: 600,
          html: String.raw`<figure class="dg-bar-chart" aria-busy="true">
  <figcaption class="dg-bar-chart__caption"><span>₹ L</span><span class="dg-skeleton" style="width: 80px; height: 10px"></span></figcaption>
  <span class="dg-sr-only" role="status">Loading Adjusted revenue chart</span>
  <div class="dg-bar-chart__loading">
    <span class="dg-skeleton" style="height: 22%"></span><span class="dg-skeleton" style="height: 30%"></span><span class="dg-skeleton" style="height: 26%"></span><span class="dg-skeleton" style="height: 38%"></span><span class="dg-skeleton" style="height: 44%"></span><span class="dg-skeleton" style="height: 40%"></span><span class="dg-skeleton" style="height: 52%"></span><span class="dg-skeleton" style="height: 58%"></span><span class="dg-skeleton" style="height: 54%"></span><span class="dg-skeleton" style="height: 66%"></span><span class="dg-skeleton" style="height: 72%"></span><span class="dg-skeleton" style="height: 80%"></span>
  </div>
</figure>`,
        },
        {
          name: "Empty",
          width: 600,
          note: "No filing for the period has been processed yet.",
          html: String.raw`<figure class="dg-bar-chart">
  <figcaption class="dg-bar-chart__caption"><span>₹ L</span></figcaption>
  <div class="dg-bar-chart__status">
    <div class="dg-empty dg-empty--compact">
      <span class="dg-empty__icon">{{icon:ChartLine}}</span>
      <p class="dg-empty__title">No data for this period yet</p>
      <p class="dg-empty__body">The chart fills in once your next filing is processed.</p>
    </div>
  </div>
</figure>`,
        },
        {
          name: "Error",
          width: 600,
          html: String.raw`<figure class="dg-bar-chart dg-bar-chart--error">
  <figcaption class="dg-bar-chart__caption"><span>₹ L</span></figcaption>
  <div class="dg-bar-chart__status">
    <div class="dg-error dg-error--compact" role="alert">
      <span class="dg-error__icon">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn’t load this chart</p>
      <p class="dg-error__body">Your numbers are fine; the chart didn’t load.</p>
      <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
    </div>
  </div>
</figure>`,
        },
      ],
    },

    /* ======================================================================================================== */
    {
      id: "action-card",
      name: "Action card",
      summary: "A ranked action from the report's Where to act block: type, title and progress when closed; why, steps and impact when open.",
      source: "src/components/datags/report/financial-gap/action-list.tsx · shared.tsx (SourceTag) · src/data/report.ts",
      guidelines: [
        "The first card starts open and the rest start closed. A card reached from a link (#rfh-gap-…) opens, tinted, with aria-current.",
        "Titles start with a verb. Why ties the action to a number in the report; Impact is always marked Inferred.",
        "Ticking a step strikes it through and updates the count. A closed card shows the count once a step is done. Keep ticks per company (the app uses localStorage).",
        "Protect revenue is violet. Grow revenue is the peach category colour, because coral is kept for targets and losses.",
      ],
      a11y: [
        "The header is a <button> with aria-expanded and aria-controls; the body uses the hidden attribute.",
        "Steps are native checkboxes with labels, in a <fieldset> whose legend carries the count.",
        "Inferred is a button described by its tooltip (aria-describedby), shown on hover and focus.",
      ],
      stage: "surface",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-action-"], [class*="dg-source-tag"] { box-sizing: border-box; }

.dg-action-list { display: flex; flex-direction: column; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }

.dg-action-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-bg-surface);
  font-family: var(--font-sans);
  transition: background-color var(--dur-slow) ease, border-color var(--dur-slow) ease;
}
/* Reached from a link to this action */
.dg-action-card[aria-current="true"] {
  border-color: color-mix(in oklab, var(--color-primary) 20%, transparent);
  background: var(--color-primary-wash);
}

/* Header: rank | type, title, progress | caret */
.dg-action-card__toggle {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--space-4);
  width: 100%;
  padding: var(--space-5);
  border: 0;
  border-radius: var(--radius-xl);
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dg-action-card__toggle:focus-visible,
.dg-action-card__toggle.is-focus,
.dg-action-list.is-focus > .dg-action-card:first-child .dg-action-card__toggle { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-action-card__rank {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--color-action);
  box-shadow: var(--shadow-action);
  color: var(--color-on-action);
  font-size: var(--text-md);
  font-weight: 500;
}
.dg-action-card__head { min-width: 0; }
.dg-action-card__type { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 500; }
.dg-action-card__chip {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: var(--color-primary-wash);
  color: var(--color-primary);
}
.dg-action-card__chip .dg-icon { width: 14px; height: 14px; }
.dg-action-card__chip--grow { background: var(--color-category-3-bg); color: var(--color-category-3-text); }
.dg-action-card__title {
  display: block;
  margin-top: var(--space-2);
  color: var(--color-text);
  font-size: var(--text-xl);
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.015em;
}
.dg-action-card__progress { display: block; margin-top: var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-action-card__progress[hidden] { display: none; }
.dg-action-card__caret { display: block; margin-top: var(--space-1); color: var(--color-text-secondary); }
.dg-action-card__caret .dg-icon { width: 16px; height: 16px; transition: transform var(--dur-fast) ease; }
.dg-action-card__toggle[aria-expanded="true"] .dg-action-card__caret .dg-icon { transform: rotate(180deg); }

/* Body: why, steps, impact. From 640px it lines up under the title (20 + 32 + 16 = 68px). */
.dg-action-card__body { display: flex; flex-direction: column; gap: var(--space-4); padding: 0 var(--space-5) var(--space-5); }
.dg-action-card__body[hidden] { display: none; }
@media (min-width: 640px) { .dg-action-card__body { padding-left: 68px; } }
.dg-action-card__label { margin: 0; padding: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 500; }
.dg-action-card__count { font-weight: 400; font-variant-numeric: tabular-nums; }
.dg-action-card__why { max-width: 68ch; margin: var(--space-1) 0 0; color: var(--color-text); font-size: var(--text-md); line-height: 1.55; }
.dg-action-card__steps { min-width: 0; margin: 0; padding: 0; border: 0; }
.dg-action-card__step-list { display: flex; flex-direction: column; gap: var(--space-2); margin: var(--space-2) 0 0; padding: 0; list-style: none; }
.dg-action-card__step { display: flex; align-items: flex-start; gap: var(--space-2-5); }
.dg-action-card__step input { flex: none; width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--color-primary); cursor: pointer; }
.dg-action-card__step input:focus-visible, .dg-action-card__step input.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-action-card__step label { max-width: 68ch; color: var(--color-text); font-size: var(--text-md); line-height: 1.5; cursor: pointer; }
.dg-action-card__step input:checked + label { color: var(--color-text-tertiary); text-decoration: line-through; text-decoration-color: var(--color-text-tertiary); }

.dg-action-card__impact {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-radius: 18px; /* the app's rounded-2xl (radius 10px × 1.8): no token */
  background: var(--color-bg-chart);
}
@media (min-width: 640px) { .dg-action-card__impact { flex-direction: row; column-gap: var(--space-3); } }
.dg-action-card__impact-main { flex: 1; min-width: 0; }
.dg-action-card__impact-text { max-width: 68ch; margin: var(--space-1) 0 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; line-height: 1.5; font-variant-numeric: tabular-nums; }

/* Source tag: Filed, Inferred or Deck, with the definitions in a dark tooltip */
.dg-source-tag { position: relative; display: inline-flex; }
.dg-source-tag__button {
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: underline dotted var(--color-text-tertiary);
  text-underline-offset: 4px;
  cursor: help;
  transition: color var(--dur-fast) ease;
}
.dg-source-tag__button:hover, .dg-source-tag__button.is-hover { color: var(--color-text); }
.dg-source-tag__button:focus-visible, .dg-source-tag__button.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-source-tag__tip {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 40;
  display: none;
  width: min(280px, 80vw);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--color-action);
  box-shadow: var(--shadow-float);
  color: var(--color-on-action);
  font-size: var(--text-sm);
  font-weight: 400;
  line-height: 1.45;
  text-align: left;
  pointer-events: none;
}
.dg-source-tag--start .dg-source-tag__tip { right: auto; left: 0; }
.dg-source-tag:hover .dg-source-tag__tip,
.dg-source-tag.is-hover .dg-source-tag__tip,
.dg-source-tag:focus-within .dg-source-tag__tip { display: block; }`,
      js: String.raw`root.querySelectorAll(".dg-action-card").forEach((card) => {
  const toggle = card.querySelector(".dg-action-card__toggle");
  const body = card.querySelector(".dg-action-card__body");
  const progress = card.querySelector(".dg-action-card__progress");
  const count = card.querySelector(".dg-action-card__count");
  const boxes = Array.from(card.querySelectorAll(".dg-action-card__step input"));
  const update = () => {
    const done = boxes.filter((b) => b.checked).length;
    const open = toggle.getAttribute("aria-expanded") === "true";
    count.textContent = "· " + done + " of " + boxes.length + " done";
    progress.textContent = done + " of " + boxes.length + " steps done";
    progress.hidden = open || done === 0;
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
    update();
  });
  boxes.forEach((b) => b.addEventListener("change", update));
});`,
      examples: [
        { name: "Open", width: 680, note: "The first card starts open.", html: actionList(actionCard("dg-ex-act-1", ACTIONS.protect, { open: true })) },
        { name: "Closed", width: 680, html: actionList(actionCard("dg-ex-act-2", ACTIONS.grow)) },
        { name: "Closed, steps partly done", width: 680, note: "The count shows once a step is ticked.", html: actionList(actionCard("dg-ex-act-3", ACTIONS.grow, { done: [true, true] })) },
        { name: "Open, steps partly done", width: 680, html: actionList(actionCard("dg-ex-act-4", ACTIONS.grow, { open: true, done: [true, true] })) },
        { name: "All steps done", width: 680, html: actionList(actionCard("dg-ex-act-5", ACTIONS.protect, { open: true, done: [true, true, true] })) },
        { name: "Reached from a link", width: 680, note: "Opened by #rfh-gap-overseas-terms; the tint marks where the link landed.", html: actionList(actionCard("dg-ex-act-6", ACTIONS.grow, { open: true, current: true })) },
        { name: "Focus", width: 680, pin: "is-focus", note: "Keyboard focus on the header (:focus-visible).", html: actionList(actionCard("dg-ex-act-7", ACTIONS.grow)) },
        {
          name: "Inferred, tooltip shown",
          pin: "is-hover",
          note: "On hover or focus of Inferred.",
          html: String.raw`<span class="dg-source-tag dg-source-tag--start" style="margin-bottom: 104px"><button class="dg-source-tag__button" type="button" aria-describedby="dg-ex-act-tip">Inferred</button><span class="dg-source-tag__tip" id="dg-ex-act-tip" role="tooltip">Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder’s pitch deck.</span></span>`,
        },
        {
          name: "The list",
          width: 680,
          note: "Where to act, ranked by how much each protects or grows operating income.",
          html: actionList(actionCard("dg-ex-act-8", ACTIONS.protect, { open: true }), actionCard("dg-ex-act-9", ACTIONS.grow)),
        },
      ],
    },

    /* ======================================================================================================== */
    {
      id: "completeness",
      name: "Data completeness",
      summary: "Improve this read: each missing data source, what it would unlock and the one action that adds it, with progress written out.",
      source: "src/components/datags/report/financial-gap/data-completeness.tsx · src/data/report.ts (dataSources)",
      guidelines: [
        "Every row reads in the same order: what's missing, what it unlocks, the action. Status is an icon and a word, never colour alone.",
        "Progress is always written beside the segments (0 of 4 data sources complete). A complete row has no action.",
        "A link to another site (MCA) opens in a new tab and says so to screen readers. A second step goes under it as Then: ….",
        "Things that need no effort now sit in the closed Not a priority right now box. The investor view asks questions and has no actions.",
        "The list sits on .dg-chart-ground (defined with the bar chart).",
      ],
      a11y: [
        "A <section> labelled by its heading; rows are a <ul>.",
        "What to include and Not a priority right now are buttons with aria-expanded and aria-controls; their content uses hidden.",
        "The segments are aria-hidden: the written count carries the progress.",
      ],
      stage: "surface",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-completeness"] { box-sizing: border-box; }

.dg-completeness { display: flex; flex-direction: column; gap: var(--space-6); font-family: var(--font-sans); }
@media (min-width: 640px) { .dg-completeness { gap: var(--space-8); } }

.dg-completeness__head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-3) var(--space-6); }
.dg-completeness__heading { min-width: 0; }
.dg-completeness__title { margin: 0; color: var(--color-text); font-size: 21px; font-weight: 500; line-height: 1.2; letter-spacing: -0.025em; text-wrap: balance; }
@media (min-width: 640px) { .dg-completeness__title { font-size: var(--text-3xl); } }
.dg-completeness__sub { max-width: 68ch; margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.55; }

/* One segment per source; the count is always written beside it */
.dg-completeness__meter { display: flex; align-items: center; gap: var(--space-3); }
.dg-completeness__segments { display: flex; gap: var(--space-1); }
.dg-completeness__segment { width: 24px; height: 6px; border-radius: var(--radius-full); background: var(--color-bg-sunken); box-shadow: inset 0 0 0 1px var(--color-border-strong); }
.dg-completeness__segment--done { background: var(--color-primary); box-shadow: none; }
.dg-completeness__count { margin: 0; color: var(--color-text-secondary); font-size: var(--text-md); font-variant-numeric: tabular-nums; }

/* Rows: icon | what's missing | unlocks | action. Phones: icon beside the title, action full width at the bottom. */
.dg-completeness__list { display: flex; flex-direction: column; gap: var(--space-2); margin: 0; padding: var(--space-2); list-style: none; }
@media (min-width: 640px) { .dg-completeness__list { padding: var(--space-3); } }
.dg-completeness__row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  align-items: start;
  gap: var(--space-3) var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-hairline);
}
@media (min-width: 640px) {
  .dg-completeness__row { grid-template-columns: 40px minmax(0, 1fr) minmax(0, 1fr) 176px; column-gap: var(--space-5); padding: var(--space-5); }
}
.dg-completeness__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-bg-sunken);
  color: var(--color-text-secondary);
}
.dg-completeness__icon .dg-icon { width: 20px; height: 20px; }
.dg-completeness__row--complete .dg-completeness__icon { background: var(--color-primary-wash); color: var(--color-primary); }
.dg-completeness__what { min-width: 0; }
.dg-completeness__status { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--space-1-5); margin: 0; font-size: var(--text-sm); }
.dg-completeness__state { color: var(--color-warning); font-weight: 500; }
.dg-completeness__row--complete .dg-completeness__state { color: var(--color-primary); }
.dg-completeness__age { color: var(--color-text-tertiary); }
.dg-completeness__name { margin: var(--space-1) 0 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; line-height: 1.375; }
.dg-completeness__unlocks { grid-column-start: 2; min-width: 0; }
@media (min-width: 640px) { .dg-completeness__unlocks { grid-column-start: auto; } }
.dg-completeness__unlocks-label { display: flex; align-items: center; gap: var(--space-1-5); margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-completeness__unlocks-label .dg-icon { width: 14px; height: 14px; }
.dg-completeness__unlocks-text { max-width: 52ch; margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; }

/* The action: a 36px outline pill, and an optional second step under it */
.dg-completeness__action { grid-column: span 2; display: flex; flex-direction: column; gap: var(--space-2); }
@media (min-width: 640px) { .dg-completeness__action { grid-column: span 1; align-items: flex-end; } }
.dg-completeness__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 36px;
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-size: var(--text-md);
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  transition: border-color var(--dur-fast) ease;
}
.dg-completeness__button:hover, .dg-completeness__button.is-hover { border-color: var(--color-border-hover); }
.dg-completeness__button:focus-visible, .dg-completeness__button.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-completeness__then {
  align-self: center;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 4px;
}
@media (min-width: 640px) { .dg-completeness__then { align-self: flex-end; } }
.dg-completeness__then:hover, .dg-completeness__then.is-hover { color: var(--color-text); text-decoration-color: var(--color-text); }
.dg-completeness__then:focus-visible, .dg-completeness__then.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; border-radius: 4px; }

/* Disclosures: What to include, Not a priority right now */
.dg-completeness__disclosure { margin-top: var(--space-2-5); }
.dg-completeness__later .dg-completeness__disclosure { margin-top: 0; }
.dg-completeness__disclosure-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: none;
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 5px;
  cursor: pointer;
}
.dg-completeness__disclosure-toggle:hover, .dg-completeness__disclosure-toggle.is-hover { text-decoration-color: var(--color-text); }
.dg-completeness__disclosure-toggle:focus-visible, .dg-completeness__disclosure-toggle.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-completeness__disclosure-toggle .dg-icon { width: 14px; height: 14px; transition: transform var(--dur-fast) ease; }
.dg-completeness__disclosure-toggle[aria-expanded="true"] .dg-icon { transform: rotate(180deg); }
.dg-completeness__disclosure-body { margin-top: var(--space-2-5); }
.dg-completeness__disclosure-body[hidden] { display: none; }
.dg-completeness__details {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  max-width: 68ch;
  margin: 0;
  padding-left: var(--space-5);
  list-style: disc;
  color: var(--color-text-secondary);
  font-size: var(--text-md);
  line-height: 1.5;
}

.dg-completeness__later { padding: var(--space-4); border-radius: var(--radius-xl); background: var(--color-bg-surface); box-shadow: inset 0 0 0 1px var(--color-border); }
@media (min-width: 640px) { .dg-completeness__later { padding: var(--space-4) var(--space-5); } }
.dg-completeness__later-list { display: flex; flex-direction: column; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.dg-completeness__later-title { margin: 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-completeness__later-body { max-width: 68ch; margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; font-variant-numeric: tabular-nums; }`,
      js: String.raw`root.querySelectorAll(".dg-completeness__disclosure-toggle").forEach((button) => {
  const panel = root.querySelector("#" + button.getAttribute("aria-controls"));
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;
  });
});`,
      examples: [
        { name: "Nothing added yet", width: 860, note: "The founder's view today: four sources missing.", html: completeness("dg-ex-cmp-1") },
        { name: "One source complete", width: 860, note: "Once the MIS is uploaded its row turns complete and loses its action.", html: completeness("dg-ex-cmp-2", { complete: [true, false, false, false] }) },
        { name: "All complete", width: 860, html: completeness("dg-ex-cmp-3", { complete: [true, true, true, true] }) },
        {
          name: "What to include, open",
          width: 860,
          html: `<ul class="dg-completeness__list dg-chart-ground">\n${sourceRow("dg-ex-cmp-4", SOURCES[0], { detailsOpen: true })}\n</ul>`,
        },
        {
          name: "Not a priority, open",
          width: 860,
          html: String.raw`<div class="dg-completeness__later">
  <div class="dg-completeness__disclosure">
    <button class="dg-completeness__disclosure-toggle" type="button" aria-expanded="true" aria-controls="dg-ex-cmp-5-later">{{icon:CaretDown}}Not a priority right now</button>
    <div class="dg-completeness__disclosure-body" id="dg-ex-cmp-5-later">
      <ul class="dg-completeness__later-list">
        <li>
          <p class="dg-completeness__later-title">Cash conversion cycle</p>
          <p class="dg-completeness__later-body">Debtor days and cash conversion cycle are both 0. Collecting one day sooner frees only ₹2,720, so working capital isn’t where effort pays.</p>
        </li>
      </ul>
    </div>
  </div>
</div>`,
        },
        { name: "Action, hover", pin: "is-hover", width: 176, html: String.raw`<a class="dg-completeness__button" href="/company#documents">Upload MIS</a>` },
        { name: "Action, focus", pin: "is-focus", width: 176, html: String.raw`<a class="dg-completeness__button" href="/company#documents">Upload MIS</a>` },
        { name: "Investor view", width: 860, note: "The same rows as diligence questions, with no actions.", html: completeness("dg-ex-cmp-6", { investor: true }) },
      ],
    },

    /* ======================================================================================================== */
    {
      id: "documents",
      name: "Document slots",
      summary: "The company page's documents, with a state for every file: one pitch deck and one MIS for each financial year, and any MCA filing we couldn't read.",
      source: "src/components/datags/company/documents.tsx · src/data/kpi-pages.ts (DOCUMENT_KINDS, COMPANY_DOCUMENTS)",
      guidelines: [
        "A filing to fix comes first, then the current year. The header says what's left to do: N to add this year, or Up to date.",
        "An empty slot says what the document is, what we accept and the size limit; Choose file is its one black button.",
        "Every file says where it stands: Uploading with a percentage, Reading the file, Used in score, or Couldn't read with the reason and what to do. Cancel is offered until it has been read.",
        "A filled slot shows the file type, name, size and date. Remove appears only for a file added on this visit.",
        "Check the extension and size before taking a file and say what's wrong in plain words (That's a .docx file…).",
        "Composes .dg-btn at 36px, .dg-status for the pills and .dg-inline-error for file problems.",
      ],
      a11y: [
        "Each slot is role=\"group\" labelled by its title; the hidden file input is aria-hidden and out of the tab order, opened by the button.",
        "A file problem is role=\"alert\" and the button points to it with aria-describedby.",
        "One polite live region in the card announces each file added or removed.",
      ],
      stage: "surface",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-documents"], [class*="dg-doc-slot"] { box-sizing: border-box; }

.dg-documents {
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  font-family: var(--font-sans);
}
@media (min-width: 640px) { .dg-documents { padding: 28px; } }
.dg-documents__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
.dg-documents__title { margin: 0; color: var(--color-text); font-size: var(--text-2xl); font-weight: 500; letter-spacing: var(--tracking-tight); }
.dg-documents__sub { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-documents__years { display: flex; flex-direction: column; gap: 28px; margin-top: var(--space-6); }
.dg-documents__year-head { display: flex; align-items: center; gap: var(--space-3); }
.dg-documents__year { margin: 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; }
.dg-documents__slots { display: grid; gap: var(--space-3); margin-top: var(--space-3); }
@media (min-width: 768px) { .dg-documents__slots:not(.dg-documents__slots--one) { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* A slot. Filled: white with a 1px ring. Empty: a dashed outline on a light wash. */
.dg-doc-slot {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-xl);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border);
  font-family: var(--font-sans);
  transition: box-shadow var(--dur-fast) ease, background-color var(--dur-fast) ease, border-color var(--dur-fast) ease;
}
.dg-doc-slot.is-dragover { background: color-mix(in oklab, var(--color-primary) 3%, var(--color-bg-surface)); box-shadow: 0 0 0 2px var(--color-primary); }
.dg-doc-slot--empty {
  border: 1.5px dashed var(--color-border-strong);
  background: color-mix(in oklab, var(--color-bg-surface) 60%, transparent);
  box-shadow: none;
}
.dg-doc-slot--empty.is-dragover { border-color: var(--color-primary); background: color-mix(in oklab, var(--color-primary) 4%, transparent); box-shadow: none; }

.dg-doc-slot__main { display: flex; align-items: flex-start; gap: var(--space-3); }
.dg-doc-slot__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-sunken);
  color: var(--color-text-secondary);
}
.dg-doc-slot__icon .dg-icon { width: 24px; height: 24px; }
.dg-doc-slot--filled .dg-doc-slot__icon { background: color-mix(in oklab, var(--color-primary) 8%, transparent); color: var(--color-primary); }
.dg-doc-slot__text { flex: 1; min-width: 0; }
.dg-doc-slot__title { margin: 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; }
.dg-doc-slot__what { margin: 2px 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.375; }
.dg-doc-slot__kicker { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-doc-slot__name { margin: 2px 0 0; overflow: hidden; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.dg-doc-slot__meta { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-doc-slot__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }
.dg-doc-slot--filled .dg-doc-slot__actions { gap: var(--space-2); }
.dg-doc-slot__actions .dg-btn { height: 36px; padding: 0 var(--space-4); font-size: var(--text-md); }
.dg-doc-slot__hint { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-doc-slot__error[hidden] { display: none; }
.dg-doc-slot--failed { box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-warning) 40%, transparent); }

/* The file's state: an icon and words, never colour alone */
.dg-upload-state { color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-md); }
.dg-upload-state__line { display: flex; align-items: center; gap: var(--space-1-5); margin: 0; font-variant-numeric: tabular-nums; font-weight: 500; }
.dg-upload-state__line .dg-icon { width: 16px; height: 16px; }
.dg-upload-state__bar { height: 6px; margin-top: var(--space-2); overflow: hidden; border-radius: var(--radius-full); background: rgb(var(--rgb-ink) / 0.1); }
.dg-upload-state__bar span { display: block; height: 100%; border-radius: inherit; background: var(--color-accent); transform-origin: left; transition: transform var(--dur-base) var(--ease-out); }
.dg-upload-state--reading .dg-icon { animation: dg-upload-spin 1s linear infinite; }
@keyframes dg-upload-spin { to { transform: rotate(360deg); } }
.dg-upload-state--used .dg-upload-state__line { color: var(--color-positive); }
.dg-upload-state--failed .dg-upload-state__line { color: var(--color-warning); }
.dg-upload-state__why { margin: var(--space-1) 0 0; color: var(--color-text-secondary); line-height: 1.5; }`,
      js: String.raw`root.querySelectorAll(".dg-doc-slot").forEach((slot) => {
  const input = slot.querySelector('input[type="file"]');
  const error = slot.querySelector(".dg-doc-slot__error");
  const say = (message) => {
    if (!error) return;
    error.querySelector(".dg-doc-slot__error-text").textContent = message;
    error.hidden = !message;
  };
  const check = (file) => {
    if (!file) return;
    const dot = file.name.lastIndexOf(".");
    const ext = dot === -1 ? "" : file.name.slice(dot + 1).toLowerCase();
    const mb = file.size / (1024 * 1024);
    const name = slot.dataset.name;
    if (!slot.dataset.extensions.split(",").includes(ext)) {
      say((ext ? "That’s a ." + ext + " file." : "That file has no type.") + " The " + name + " needs to be " + slot.dataset.formats + ".");
    } else if (mb > Number(slot.dataset.maxMb)) {
      say("That file is " + mb.toFixed(1) + " MB. The " + name + " can be up to " + slot.dataset.maxMb + " MB.");
    } else {
      say("");
    }
  };
  slot.querySelectorAll("[data-pick]").forEach((button) => button.addEventListener("click", () => input && input.click()));
  if (input) input.addEventListener("change", () => { check(input.files[0]); input.value = ""; });
  slot.addEventListener("dragover", (e) => { e.preventDefault(); slot.classList.add("is-dragover"); });
  slot.addEventListener("dragleave", () => slot.classList.remove("is-dragover"));
  slot.addEventListener("drop", (e) => {
    e.preventDefault();
    slot.classList.remove("is-dragover");
    check(e.dataTransfer.files[0]);
  });
});`,
      examples: [
        {
          name: "Documents card",
          width: 820,
          stage: "canvas",
          note: "A filing to fix first. This year's slots are still empty; last year's are filled.",
          html: `<section class="dg-documents" aria-labelledby="dg-ex-doc-title">
  <div class="dg-documents__head">
    <div>
      <h2 class="dg-documents__title" id="dg-ex-doc-title">Documents</h2>
      <p class="dg-documents__sub">One pitch deck and one MIS for each financial year.</p>
    </div>
    <span class="dg-status dg-status--warn"><span class="dg-status__dot"></span>2 to add this year</span>
  </div>
  <div class="dg-documents__years">
    <section aria-label="FY 2021-22">
      <div class="dg-documents__year-head">
        <h3 class="dg-documents__year">FY 2021-22</h3>
        <span class="dg-status dg-status--warn"><span class="dg-status__dot"></span>1 to fix</span>
      </div>
      <div class="dg-documents__slots dg-documents__slots--one">
${indent(emptySlot("dg-ex-doc-0", "filing", { failed: true }), "        ")}
      </div>
    </section>
    <section aria-label="FY 2026-27">
      <div class="dg-documents__year-head">
        <h3 class="dg-documents__year">FY 2026-27</h3>
        <span class="dg-status dg-status--accent"><span class="dg-status__dot"></span>This year</span>
      </div>
      <div class="dg-documents__slots">
${indent(emptySlot("dg-ex-doc-1", "deck"), "        ")}
${indent(emptySlot("dg-ex-doc-2", "mis"), "        ")}
      </div>
    </section>
    <section aria-label="FY 2025-26">
      <div class="dg-documents__year-head">
        <h3 class="dg-documents__year">FY 2025-26</h3>
      </div>
      <div class="dg-documents__slots">
${indent(filledSlot("dg-ex-doc-3", "deck", "FY 2025-26", DECK_FILE), "        ")}
${indent(filledSlot("dg-ex-doc-4", "mis", "FY 2025-26", MIS_FILE), "        ")}
      </div>
    </section>
  </div>
  <p class="dg-sr-only" aria-live="polite"></p>
</section>`,
        },
        { name: "Empty slot", width: 380, html: emptySlot("dg-ex-doc-5", "deck") },
        { name: "Empty slot, file dragged over", width: 380, pin: "is-dragover", html: emptySlot("dg-ex-doc-6", "deck") },
        { name: "Filled slot", width: 380, html: filledSlot("dg-ex-doc-7", "deck", "FY 2025-26", DECK_FILE) },
        { name: "Filled slot, file dragged over", width: 380, pin: "is-dragover", note: "Dropping a file here replaces it.", html: filledSlot("dg-ex-doc-8", "mis", "FY 2025-26", MIS_FILE) },
        { name: "Uploading", width: 380, html: filledSlot("dg-ex-doc-12", "mis", "FY 2026-27", { name: "MIS-FY26-27.xlsx", size: "312 KB" }, { fresh: true, state: "uploading", progress: 64 }) },
        { name: "Reading", width: 380, html: filledSlot("dg-ex-doc-13", "mis", "FY 2026-27", { name: "MIS-FY26-27.xlsx", size: "312 KB" }, { fresh: true, state: "reading" }) },
        { name: "Couldn't read", width: 380, note: "The reason, then what to do next.", html: emptySlot("dg-ex-doc-14", "filing", { failed: true }) },
        {
          name: "Added on this visit",
          width: 380,
          note: "A file added on this visit can still be removed.",
          html: filledSlot("dg-ex-doc-9", "mis", "FY 2026-27", { name: "MIS-FY26-27.xlsx", size: "312 KB" }, { fresh: true }),
        },
        { name: "Wrong file type", width: 380, html: emptySlot("dg-ex-doc-10", "deck", { error: "That’s a .docx file. The pitch deck needs to be PDF, PPT or PPTX." }) },
        { name: "File too large", width: 380, html: emptySlot("dg-ex-doc-11", "deck", { error: "That file is 162.4 MB. The pitch deck can be up to 150 MB." }) },
        {
          name: "Header, up to date",
          width: 820,
          stage: "canvas",
          note: "Both of this year's documents are in.",
          html: String.raw`<section class="dg-documents" aria-labelledby="dg-ex-doc-title-2">
  <div class="dg-documents__head">
    <div>
      <h2 class="dg-documents__title" id="dg-ex-doc-title-2">Documents</h2>
      <p class="dg-documents__sub">One pitch deck and one MIS for each financial year.</p>
    </div>
    <span class="dg-status dg-status--healthy"><span class="dg-status__dot"></span>Up to date</span>
  </div>
</section>`,
        },
      ],
    },

    /* ======================================================================================================== */
    {
      id: "score-dial",
      name: "Score dial",
      summary: "The Revenue & Financial Health score on a 270° dial of 44 notches, the band ring outside it and the band named in a pill.",
      source: "src/components/datags/overview-sections.tsx (ScoreDial, ScoreDialState) · src/components/charts/gauge.tsx",
      guidelines: [
        "Set the score once, as --dg-score-dial-score on the dial; the lit notches round to whole notches, as in the app.",
        "The outer ring is the five bands in order, lightest for Critical and deepest for Strong. It is a scale, not a key: the band is always written in the pill.",
        "Loading keeps the dial's 190px height with a skeleton arch; not scored yet dims an empty dial and says how to get a score.",
        "Composes .dg-status for the band pill, .dg-skeleton, .dg-empty and .dg-error from Feedback.",
      ],
      a11y: [
        "The dial is role=\"img\" with aria-label Score 77 out of 100, Healthy; everything inside is decorative.",
        "Loading sets aria-busy and announces Loading your score; the error is role=\"alert\" with Retry.",
      ],
      stage: "surface",
      css: String.raw`/* Sizes include padding and border, as in the app (Tailwind's preflight) */
[class*="dg-score-dial"] { box-sizing: border-box; }

/* Geometry from the app's gauge at 300px: 21 : 16 box, notch ring 66.44% of the width, band ring 71.62%. */
.dg-score-dial {
  position: relative;
  width: 100%;
  max-width: 300px;
  margin-inline: auto;
  aspect-ratio: 21 / 16;
  font-family: var(--font-sans);
}
.dg-score-dial__notches,
.dg-score-dial__bands {
  position: absolute;
  left: 50%;
  top: 50%;
  aspect-ratio: 1;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

/* 44 notches over 270°, starting bottom left. Notch 3.24°, pitch 6.1849°. Lit notches: round(score × 0.44). */
.dg-score-dial__notches {
  --dg-score-dial-cut: calc(round(nearest, var(--dg-score-dial-score, 0) * 0.44, 1) * 6.1849deg);
  width: 66.44%;
  background: conic-gradient(from 225deg, var(--color-primary) 0 var(--dg-score-dial-cut), var(--color-primary-subtle) 0 270deg, transparent 0);
  -webkit-mask:
    repeating-conic-gradient(from 225deg, transparent 0 0.405deg, #000 0 3.645deg, transparent 0 6.1849deg),
    radial-gradient(closest-side, transparent calc(94.67% - 0.5px), #000 94.67%);
  -webkit-mask-composite: source-in;
  mask:
    repeating-conic-gradient(from 225deg, transparent 0 0.405deg, #000 0 3.645deg, transparent 0 6.1849deg),
    radial-gradient(closest-side, transparent calc(94.67% - 0.5px), #000 94.67%);
  mask-composite: intersect;
}

/* The five bands, a thin ring outside the notches: Critical 0, Weak 20, Developing 40, Healthy 60, Strong 80 */
.dg-score-dial__bands {
  width: 71.62%;
  opacity: 0.9;
  background: conic-gradient(
    from 225deg,
    var(--color-primary-subtle) 0 54deg,
    color-mix(in oklab, var(--color-primary) 28%, var(--color-bg-surface)) 0 108deg,
    var(--color-primary-muted) 0 162deg,
    var(--color-primary) 0 216deg,
    var(--color-primary-deep) 0 270deg,
    transparent 0
  );
  -webkit-mask: radial-gradient(closest-side, transparent calc(97.02% - 0.5px), #000 97.02%);
  mask: radial-gradient(closest-side, transparent calc(97.02% - 0.5px), #000 97.02%);
}

.dg-score-dial__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 6.095%;
  pointer-events: none;
}
.dg-score-dial__value {
  color: var(--color-text);
  font-size: 26.4px; /* 30% of the gauge's 88px centre */
  font-weight: 400;
  line-height: 1;
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
}
.dg-score-dial__label { margin-top: 2px; color: var(--color-text-tertiary); font-size: var(--text-2xs); line-height: 1.25; white-space: nowrap; }
.dg-score-dial__band { position: absolute; left: 50%; bottom: 5%; transform: translateX(-50%); }

/* Not scored yet: no band ring, so the notch ring is larger; dimmed, with the empty state over its base */
.dg-score-dial--unscored .dg-score-dial__notches { width: 64%; opacity: 0.6; }
.dg-score-dial__overlay { position: absolute; left: 0; right: 0; bottom: 0; }

/* Loading: 190px, a skeleton arch and two skeleton lines where the number goes */
.dg-score-dial--loading { display: grid; place-items: center; height: 190px; aspect-ratio: auto; }
.dg-score-dial .dg-score-dial__arch {
  position: absolute;
  left: 50%;
  top: var(--space-4);
  width: 260px;
  height: 150px;
  transform: translateX(-50%);
  border-radius: var(--radius-full) var(--radius-full) 0 0;
  background: transparent;
  box-shadow: inset 0 0 0 26px var(--color-hairline);
}
.dg-score-dial__placeholder { position: relative; display: flex; flex-direction: column; align-items: center; gap: var(--space-2); margin-top: var(--space-10); }`,
      examples: [
        { name: "Ready, Healthy", width: 340, note: "77 out of 100 in FY 2024-25: 34 of 44 notches lit.", html: dial(77, "Healthy") },
        { name: "Ready, Developing", width: 340, note: "The same company's 42 in FY 2023-24.", html: dial(42, "Developing") },
        {
          name: "Loading",
          width: 340,
          html: String.raw`<div class="dg-score-dial dg-score-dial--loading" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading your score</span>
  <span class="dg-skeleton dg-score-dial__arch"></span>
  <span class="dg-score-dial__placeholder"><span class="dg-skeleton" style="width: 56px; height: 32px"></span><span class="dg-skeleton" style="width: 80px; height: 12px"></span></span>
</div>`,
        },
        {
          name: "Not scored yet",
          width: 340,
          html: String.raw`<div class="dg-score-dial dg-score-dial--unscored">
  <span class="dg-score-dial__notches" aria-hidden="true"></span>
  <div class="dg-empty dg-empty--compact dg-score-dial__overlay">
    <span class="dg-empty__icon">{{icon:Gauge}}</span>
    <p class="dg-empty__title">Not scored yet</p>
    <p class="dg-empty__body">Upload at least one year of filings to get your score.</p>
  </div>
</div>`,
        },
        {
          name: "Error",
          width: 340,
          html: String.raw`<div class="dg-error dg-error--compact" role="alert" style="min-height: 190px">
  <span class="dg-error__icon">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load your score</p>
  <p class="dg-error__body">Your filings are safe. Try again in a moment.</p>
  <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
</div>`,
        },
      ],
    },
  ],
};
