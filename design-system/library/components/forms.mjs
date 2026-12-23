// Forms: the registration fields, the code boxes, the upload rows, the Ask me box and the metrics search.
// Markup that repeats (month lists, code boxes, upload rows, the composer) is built by the helpers below;
// what they return is the plain HTML an engineer copies.

/* ---------- helpers ---------- */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = [2026, 2025, 2024];

const monthSelect = ({ chosen = 0, invalid = false, disabled = false, describedBy = "" } = {}) => `<div class="dg-select">
      <select class="dg-input dg-select__control" aria-label="Month"${describedBy ? ` aria-describedby="${describedBy}"` : ""}${invalid ? ' aria-invalid="true"' : ""} required${disabled ? " disabled" : ""}>
        <option value="" disabled${chosen ? "" : " selected"}>Month</option>
        ${MONTHS.map((m, i) => `<option value="${i + 1}"${chosen === i + 1 ? " selected" : ""}>${m}</option>`).join("\n        ")}
      </select>
      {{icon:CaretDown}}
    </div>`;

const yearSelect = ({ chosen = 0, disabled = false, describedBy = "" } = {}) => `<div class="dg-select">
      <select class="dg-input dg-select__control" aria-label="Year"${describedBy ? ` aria-describedby="${describedBy}"` : ""} required${disabled ? " disabled" : ""}>
        <option value="" disabled${chosen ? "" : " selected"}>Year</option>
        ${YEARS.map((y) => `<option value="${y}"${chosen === y ? " selected" : ""}>${y}</option>`).join("\n        ")}
      </select>
      {{icon:CaretDown}}
    </div>`;

const HINT_AS_OF = "The month of the latest actual figures in your deck, such as its ‘data as of’ month. We compare it with your filed accounts.";

const asOfPair = ({ id, month = 0, year = 0, error = "", disabled = false }) => {
  const hint = `${id}-hint`;
  const err = `${id}-error`;
  return `<fieldset class="dg-field dg-field--group">
  <legend class="dg-field__label dg-field__legend">When are this deck’s figures from?</legend>
  <div class="dg-select-pair">
    ${monthSelect({ chosen: month, invalid: Boolean(error), disabled, describedBy: error ? `${err} ${hint}` : hint })}
    ${yearSelect({ chosen: year, disabled, describedBy: hint })}
  </div>${error ? `\n  <p class="dg-field__error" id="${err}" role="alert">{{icon:WarningCircle}}${error}</p>` : ""}
  <p class="dg-field__hint" id="${hint}">${HINT_AS_OF}</p>
</fieldset>`;
};

const emailField = ({ id, value = "", hint = "", error = "", disabled = false }) => {
  const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
  return `<div class="dg-field">
  <label class="dg-field__label" for="${id}">Work email</label>
  <input class="dg-input" id="${id}" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="you@company.in"${value ? ` value="${value}"` : ""}${error ? ' aria-invalid="true"' : ""}${describedBy ? ` aria-describedby="${describedBy}"` : ""}${disabled ? " disabled" : ""}>${error ? `\n  <p class="dg-field__error" id="${id}-error" role="alert">{{icon:WarningCircle}}${error}</p>` : ""}${hint ? `\n  <p class="dg-field__hint" id="${id}-hint">${hint}</p>` : ""}
</div>`;
};

const CIN_ATTRS = 'maxlength="21" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="U80100KA2021PTC154319"';

const otpBoxes = (digits = "", extra = "") =>
  Array.from({ length: 6 }, (_, i) => {
    const d = digits[i] || "";
    return `<input class="dg-otp__box${d ? " is-filled" : ""}" inputmode="numeric" autocomplete="${i === 0 ? "one-time-code" : "off"}" maxlength="6" aria-label="Digit ${i + 1}"${d ? ` value="${d}"` : ""}${extra}>`;
  }).join("\n    ");

const otp = ({ id, digits = "", extra = "", wrong = "", resend }) => `<div class="dg-otp">
  <div class="dg-otp__boxes" role="group" aria-label="6-digit code" aria-describedby="${wrong ? `${id}-error` : `${id}-resend`}">
    ${otpBoxes(digits, extra)}
  </div>${wrong ? `\n  <p class="dg-otp__error" id="${id}-error" role="alert">{{icon:WarningCircle}}${wrong}</p>` : ""}
  <p class="dg-otp__resend" id="${id}-resend">${resend}</p>
</div>`;

const DOCS = {
  deck: { label: "Pitch deck", noun: "pitch deck", icon: "PresentationChart", formats: "PDF or PPTX · up to 25 MB", accept: ".pdf,.pptx,.ppt" },
  mis: { label: "MIS", noun: "MIS", icon: "Table", formats: "PDF, XLSX or CSV · up to 20 MB", accept: ".pdf,.xlsx,.xls,.csv" },
};
const fileInput = (d) => `<input class="dg-sr-only" type="file" accept="${d.accept}" tabindex="-1" aria-hidden="true">`;

const uploadEmpty = (key, reason = "") => {
  const d = DOCS[key];
  return `<div class="dg-upload dg-upload--empty${reason ? " dg-upload--rejected" : ""}">
  <div class="dg-upload__inner">
    <span class="dg-upload__icon" aria-hidden="true">{{icon:${d.icon}}}</span>
    <div class="dg-upload__text">
      <p class="dg-upload__title">${d.label} <span class="dg-upload__req">Required</span></p>
      <p class="dg-upload__meta">${d.formats}</p>${reason ? `\n      <p class="dg-upload__error" role="alert">${reason}</p>` : ""}
      <p class="dg-upload__drop">Drop to add your ${d.noun}</p>
    </div>
    <div class="dg-upload__actions">
      <button class="dg-btn dg-btn--secondary dg-upload__choose" type="button" aria-label="Choose ${d.label} file">Choose file</button>
    </div>
    ${fileInput(d)}
  </div>
</div>`;
};

const uploadAdded = (key, name, meta) => {
  const d = DOCS[key];
  return `<div class="dg-upload dg-upload--added">
  <div class="dg-upload__inner">
    <span class="dg-upload__icon" aria-hidden="true">{{icon:${d.icon}}}</span>
    <div class="dg-upload__text">
      <p class="dg-upload__label">${d.label}{{icon:CheckCircle:fill}}<span class="dg-sr-only">added</span></p>
      <p class="dg-upload__name" title="${name}">${name}</p>
      <p class="dg-upload__meta">${meta}</p>
      <p class="dg-upload__drop">Drop to add your ${d.noun}</p>
    </div>
    <div class="dg-upload__actions">
      <button class="dg-text-btn dg-text-btn--accent dg-upload__replace" type="button" aria-label="Replace ${d.label}">Replace</button>
      <button class="dg-icon-btn dg-icon-btn--quiet" type="button" aria-label="Remove ${d.label}">{{icon:X}}</button>
    </div>
    ${fileInput(d)}
  </div>
</div>`;
};

const uploadBusy = (key, name, pct) => {
  const d = DOCS[key];
  return `<div class="dg-upload" aria-busy="true">
  <div class="dg-upload__inner">
    <span class="dg-upload__icon" aria-hidden="true">{{icon:${d.icon}}}</span>
    <div class="dg-upload__text">
      <p class="dg-upload__label">${d.label}</p>
      <p class="dg-upload__name" title="${name}">${name}</p>
      <div class="dg-progress dg-upload__progress" role="progressbar" aria-label="Adding ${d.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="dg-progress__bar" style="width:${pct}%"></div></div>
    </div>
    <div class="dg-upload__actions">
      <button class="dg-icon-btn dg-icon-btn--quiet" type="button" aria-label="Cancel adding ${d.label}">{{icon:X}}</button>
    </div>
  </div>
</div>`;
};

const DECK = "Samparkisu_Pitch_Deck_FY26.pdf";
const MIS = "Samparkisu_MIS_Nov_2026.xlsx";

const sendButton = (state) => {
  const stop = state === "stop";
  return `<button class="dg-composer__send${stop ? " dg-composer__send--stop" : ""}" type="button" aria-label="${stop ? "Stop response" : "Send message"}"${state === "idle" || state === "disabled" ? " disabled" : ""}>
        <span class="dg-composer__face dg-composer__face--send" aria-hidden="true">{{icon:ArrowUp:bold}}</span>
        <span class="dg-composer__face dg-composer__face--stop" aria-hidden="true"><span class="dg-composer__stop"></span></span>
      </button>`;
};

const composer = ({ id, value = "", placeholder = "Ask about your company…", tray = "", send = "idle", disabled = false }) => `<div class="dg-composer">
  <div class="dg-composer__box">${tray ? `\n    <ul class="dg-composer__tray" aria-label="Attachments">\n      ${tray}\n    </ul>` : ""}
    <label class="dg-sr-only" for="${id}">Message</label>
    <textarea class="dg-composer__input" id="${id}" rows="1" placeholder="${placeholder}"${disabled ? " disabled" : ""}>${value}</textarea>
    <div class="dg-composer__bar">
      <label class="dg-composer__attach" title="Attach files, or drop or paste them">
        <input class="dg-sr-only" type="file" multiple aria-label="Attach files"${disabled ? " disabled" : ""}>
        {{icon:Plus}}
      </label>
      <button class="dg-composer__model" type="button" aria-haspopup="menu" aria-expanded="false"${disabled ? " disabled" : ""}>{{icon:Robot}}<span class="dg-composer__model-name">Datags Analyst</span>{{icon:CaretDown}}</button>
      ${sendButton(disabled ? "disabled" : send)}
    </div>
    <div class="dg-composer__drop" aria-hidden="true">Drop files to attach</div>
  </div>
</div>`;

const FILE_CHIP = `<li class="dg-composer__file">
        <span class="dg-composer__thumb" aria-hidden="true">{{icon:FileText}}</span>
        <span class="dg-composer__file-text">
          <span class="dg-composer__file-name">${MIS}</span>
          <span class="dg-composer__file-size">184 KB</span>
        </span>
        <button class="dg-composer__remove" type="button" aria-label="Remove ${MIS}">{{icon:X}}</button>
      </li>`;

const COMMAND_CHIP = `<li class="dg-composer__command"><span class="dg-composer__slash" aria-hidden="true">/</span>Compare<button class="dg-composer__remove" type="button" aria-label="Remove Compare command">{{icon:X}}</button></li>`;

const searchField = ({ id, value = "" }) => `<div class="dg-search">
  <label class="dg-sr-only" for="${id}">Search metrics in Revenue &amp; Financial Health</label>
  {{icon:MagnifyingGlass}}
  <input class="dg-search__input" id="${id}" type="search" placeholder="Search revenue &amp; financial health metrics"${value ? ` value="${value}"` : ""}>
  <button class="dg-search__clear" type="button">{{icon:X}}<span class="dg-sr-only">Clear search</span></button>
  <kbd class="dg-search__kbd" aria-hidden="true">/</kbd>
</div>`;

const searchBar = ({ id, value = "", count }) => `<div class="dg-search-bar">
  ${searchField({ id, value }).replace(/\n/g, "\n  ")}
  <p class="dg-search-bar__count" aria-live="polite">${count}</p>
</div>`;

/* ---------- category ---------- */

export default {
  id: "forms",
  name: "Forms",
  intro: "White 44px fields with a violet focus halo, errors in red with an icon and words, and the boxes people type codes, files and questions into.",
  components: [
    {
      id: "field",
      name: "Text field",
      summary: "A labelled 44px input with its hint and error underneath: work email, company CIN.",
      source: "src/components/register/fields.tsx (Field, TextInput) · steps-verify.tsx",
      guidelines: [
        "The label sits above and stays visible. The placeholder shows the format (you@company.in), never the label.",
        "Show errors after the first submit, then update them as people type. Say what to do: Enter an email like you@company.in.",
        "Put a counter on the label row when the length is fixed (a CIN has 21 characters); it darkens when full.",
        "A confirmed value turns the border green with a tick; a lookup shows a spinner in the same trailing spot.",
        "Codes such as the CIN use the monospace variant (dg-input--code), uppercase as people type.",
      ],
      a11y: [
        "label for/id on every input. An error has role=\"alert\"; the input gets aria-invalid=\"true\" and aria-describedby naming the error, then the hint.",
        "Trailing icons are decoration: the tick's meaning lives in hidden text that the input points to (Found on MCA).",
      ],
      stage: "surface",
      css: String.raw`/* Field: label (and counter), control, error, hint, stacked 6px apart */
.dg-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1-5);
  min-width: 0;
  font-family: var(--font-sans);
}
fieldset.dg-field { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
.dg-field--group { gap: var(--space-2); }
.dg-field__head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }
.dg-field__label { color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-field__legend { margin-bottom: var(--space-1-5); padding: 0; }
.dg-field__count { color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-field__count--full { color: var(--color-text-secondary); }
.dg-field__error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-1-5);
  margin: 0;
  color: var(--color-negative);
  font-size: 12.5px;
  line-height: 1.375;
}
.dg-field__error .dg-icon { width: 14px; height: 14px; margin-top: 1px; }
.dg-field__hint { margin: 0; color: var(--color-text-tertiary); font-size: 12.5px; line-height: 1.375; }

/* Trailing slot: a tick or a spinner inside the right edge */
.dg-field__control { position: relative; }
.dg-field__control .dg-input { padding-right: 44px; }
.dg-field__trail {
  position: absolute;
  top: 50%;
  right: var(--space-3-5);
  display: grid;
  place-items: center;
  transform: translateY(-50%);
  pointer-events: none;
}
.dg-field__trail .dg-icon { width: 16px; height: 16px; }
.dg-field__trail--ok { color: var(--color-positive); }
.dg-field__trail--busy { color: var(--color-text-tertiary); }
.dg-field__trail--busy .dg-icon { animation: dg-field-spin 1s linear infinite; }
@keyframes dg-field-spin { to { transform: rotate(360deg); } }

/* Input: white, 44px, hairline border, violet caret.
   Pinned states: is-hover / is-focus on the input, or on the .dg-field around it. */
.dg-input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: var(--control-lg);
  margin: 0;
  padding: 0 var(--space-3-5);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  color: var(--color-text);
  caret-color: var(--color-primary);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;
}
.dg-input::placeholder { color: color-mix(in srgb, var(--color-text-tertiary) 75%, transparent); opacity: 1; }
.dg-input:hover, .dg-input.is-hover, .dg-field.is-hover .dg-input { border-color: var(--color-border-input-hover); }
.dg-input:focus, .dg-input.is-focus, .dg-field.is-focus .dg-input { border-color: var(--color-primary); box-shadow: var(--focus-halo); }

/* Codes (CIN): monospace, a little tracking */
.dg-input--code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; /* no mono token yet */
  font-size: 13.5px;
  letter-spacing: 0.03em;
}

/* Confirmed value (found on MCA) */
.dg-input--ok { border-color: var(--color-positive-border); }
.dg-input--ok:hover, .dg-input--ok.is-hover, .dg-field.is-hover .dg-input--ok { border-color: var(--color-positive); }
.dg-input--ok:focus, .dg-input--ok.is-focus, .dg-field.is-focus .dg-input--ok { border-color: var(--color-positive); box-shadow: 0 0 0 3px var(--color-positive-halo); }

/* Disabled: sunken */
.dg-input:disabled { cursor: not-allowed; background: var(--color-bg-sunken); color: var(--color-text-tertiary); }

/* Invalid: stays red on hover and focus, with a red halo */
.dg-input[aria-invalid="true"],
.dg-input[aria-invalid="true"]:hover, .dg-input[aria-invalid="true"].is-hover, .dg-field.is-hover .dg-input[aria-invalid="true"] { border-color: var(--color-negative); }
.dg-input[aria-invalid="true"]:focus, .dg-input[aria-invalid="true"].is-focus, .dg-field.is-focus .dg-input[aria-invalid="true"] {
  border-color: var(--color-negative);
  box-shadow: 0 0 0 3px var(--color-negative-halo);
}`,
      js: String.raw`root.querySelectorAll(".dg-field__count[data-count-for]").forEach((count) => {
  const input = root.querySelector("#" + CSS.escape(count.dataset.countFor));
  if (!input || input.maxLength < 1) return;
  const update = () => {
    count.textContent = input.value.length + "/" + input.maxLength;
    count.classList.toggle("dg-field__count--full", input.value.length === input.maxLength);
  };
  input.addEventListener("input", update);
  update();
});`,
      examples: [
        { name: "Default, with a hint", width: 360, note: "The hint is wired to the input with aria-describedby.", html: emailField({ id: "dg-ex-email-default", hint: "We send a 6-digit code to this address." }) },
        { name: "Hover", width: 360, pin: "is-hover", html: emailField({ id: "dg-ex-email-hover" }) },
        { name: "Focus", width: 360, pin: "is-focus", note: "Violet border, a 3px halo and a violet caret.", html: emailField({ id: "dg-ex-email-focus" }) },
        { name: "Filled", width: 360, html: emailField({ id: "dg-ex-email-filled", value: "raghav@samparkisu.in" }) },
        { name: "Error", width: 360, note: "After the first submit. Empty: Enter your work email.", html: emailField({ id: "dg-ex-email-error", value: "raghav@samparkisu", error: "Enter an email like you@company.in." }) },
        { name: "Error, focus", width: 360, pin: "is-focus", note: "Focus goes back to the field after a failed submit.", html: emailField({ id: "dg-ex-email-error-focus", value: "raghav@samparkisu", error: "Enter an email like you@company.in." }) },
        {
          name: "With a counter",
          width: 360,
          note: "The count updates as people type.",
          html: `<div class="dg-field">
  <div class="dg-field__head">
    <label class="dg-field__label" for="dg-ex-cin-count">Company CIN</label>
    <span class="dg-field__count" data-count-for="dg-ex-cin-count">12/21</span>
  </div>
  <input class="dg-input dg-input--code" id="dg-ex-cin-count" ${CIN_ATTRS} value="U80100KA2021">
</div>`,
        },
        {
          name: "Looking up, trailing spinner",
          width: 360,
          note: "While MCA is checked. The button under it says Looking up your company…",
          html: `<div class="dg-field">
  <div class="dg-field__head">
    <label class="dg-field__label" for="dg-ex-cin-busy">Company CIN</label>
    <span class="dg-field__count dg-field__count--full" data-count-for="dg-ex-cin-busy">21/21</span>
  </div>
  <div class="dg-field__control">
    <input class="dg-input dg-input--code" id="dg-ex-cin-busy" ${CIN_ATTRS} value="U80100KA2021PTC154319">
    <span class="dg-field__trail dg-field__trail--busy">{{icon:CircleNotch}}</span>
  </div>
</div>`,
        },
        {
          name: "Confirmed, trailing tick",
          width: 360,
          note: "Found on MCA. The counter goes once the company is found.",
          html: `<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-cin-ok">Company CIN</label>
  <div class="dg-field__control">
    <input class="dg-input dg-input--code dg-input--ok" id="dg-ex-cin-ok" ${CIN_ATTRS} value="U80100KA2021PTC154319" aria-describedby="dg-ex-cin-ok-status">
    <span class="dg-field__trail dg-field__trail--ok">{{icon:Check:bold}}<span class="dg-sr-only" id="dg-ex-cin-ok-status">Found on MCA</span></span>
  </div>
</div>`,
        },
        {
          name: "Error with a counter",
          width: 360,
          note: "Other CIN messages: Enter your company’s CIN. A CIN has 21 characters. This one has 19. That doesn’t look like a CIN. It starts with L or U, like U80100KA2021PTC154319.",
          html: `<div class="dg-field">
  <div class="dg-field__head">
    <label class="dg-field__label" for="dg-ex-cin-error">Company CIN</label>
    <span class="dg-field__count dg-field__count--full" data-count-for="dg-ex-cin-error">21/21</span>
  </div>
  <input class="dg-input dg-input--code" id="dg-ex-cin-error" ${CIN_ATTRS} value="U80100KA2021PTC154391" aria-invalid="true" aria-describedby="dg-ex-cin-error-msg">
  <p class="dg-field__error" id="dg-ex-cin-error-msg" role="alert">{{icon:WarningCircle}}No company has this CIN on the MCA register. Check it against your Certificate of Incorporation.</p>
</div>`,
        },
        { name: "Disabled", width: 360, html: emailField({ id: "dg-ex-email-disabled", value: "raghav@samparkisu.in", disabled: true }) },
      ],
    },

    {
      id: "select",
      name: "Select",
      summary: "A native select in the input's skin, with a caret: the month and year of the deck's figures.",
      source: "src/components/register/fields.tsx (SelectInput) · steps-setup.tsx",
      guidelines: [
        "Use the native select for short, fixed lists such as months and years; phones show their own picker.",
        "Start on a disabled, empty option (Month) so nothing is chosen for the person. A required select shows it in grey.",
        "A pair shares one legend and one hint. Months that haven't ended yet can't be picked for this year.",
        "Uses the input skin and field parts from Text field (dg-input, dg-field).",
      ],
      a11y: [
        "Selects in a pair carry aria-label (Month, Year) under the fieldset's legend. The caret is aria-hidden.",
        "An error sets aria-invalid=\"true\" and puts the error's id first in aria-describedby.",
      ],
      stage: "surface",
      css: String.raw`.dg-select { position: relative; min-width: 0; }
.dg-select__control { padding-right: var(--space-10); cursor: pointer; }
.dg-select__control:invalid { color: var(--color-text-tertiary); }
.dg-select__control:disabled { cursor: not-allowed; }
.dg-select > .dg-icon {
  position: absolute;
  top: 50%;
  right: var(--space-3-5);
  width: 14px;
  height: 14px;
  transform: translateY(-50%);
  color: var(--color-text-tertiary);
  pointer-events: none;
}
/* Pinned states when the wrapper carries the class */
.dg-select.is-hover .dg-select__control { border-color: var(--color-border-input-hover); }
.dg-select.is-focus .dg-select__control { border-color: var(--color-primary); box-shadow: var(--focus-halo); }

/* Month and year side by side */
.dg-select-pair { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: var(--space-2-5); }`,
      examples: [
        { name: "Placeholder", width: 360, note: "Nothing chosen yet: the required selects show their first option in grey.", html: asOfPair({ id: "dg-ex-asof-empty" }) },
        { name: "Chosen", width: 360, html: asOfPair({ id: "dg-ex-asof-chosen", month: 11, year: 2026 }) },
        { name: "Hover", width: 220, pin: "is-hover", html: monthSelect({ chosen: 11 }).replace(/\n {4}/g, "\n") },
        { name: "Focus", width: 220, pin: "is-focus", note: "Inside the month and year pair.", html: monthSelect({ chosen: 11 }).replace(/\n {4}/g, "\n") },
        { name: "Error", width: 360, note: "When the deck and MIS are in but the month is missing.", html: asOfPair({ id: "dg-ex-asof-missing", year: 2026, error: "Pick the month your deck’s figures are from." }) },
        { name: "Disabled", width: 360, note: "While the first assessment starts.", html: asOfPair({ id: "dg-ex-asof-disabled", month: 11, year: 2026, disabled: true }) },
      ],
    },

    {
      id: "textarea",
      name: "Textarea",
      summary: "The input's skin over several lines, for answers longer than one line.",
      source: "src/components/register/fields.tsx (INPUT), no standalone textarea in the app yet",
      guidelines: [
        "For free text that runs past a line, such as a note to support about the MCA record. Short answers stay in a text field.",
        "Starts at 96px and grows only when people drag it taller.",
        "Uses the input skin and field parts from Text field (dg-input, dg-field).",
      ],
      a11y: ["Same wiring as a text field: label for/id, and on an error aria-invalid=\"true\" with aria-describedby naming the error."],
      stage: "surface",
      css: String.raw`.dg-textarea {
  height: auto;
  min-height: 96px;
  padding: var(--space-2-5) var(--space-3-5);
  line-height: 1.5;
  resize: vertical;
}`,
      examples: [
        {
          name: "Default",
          width: 360,
          html: String.raw`<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-note-default">What looks wrong?</label>
  <textarea class="dg-input dg-textarea" id="dg-ex-note-default" rows="3" placeholder="For example, the registered address" aria-describedby="dg-ex-note-default-hint"></textarea>
  <p class="dg-field__hint" id="dg-ex-note-default-hint">Name the detail and what your Certificate of Incorporation says. Support replies by email.</p>
</div>`,
        },
        {
          name: "Focus",
          width: 360,
          pin: "is-focus",
          html: String.raw`<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-note-focus">What looks wrong?</label>
  <textarea class="dg-input dg-textarea" id="dg-ex-note-focus" rows="3" placeholder="For example, the registered address"></textarea>
</div>`,
        },
        {
          name: "Filled",
          width: 360,
          html: String.raw`<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-note-filled">What looks wrong?</label>
  <textarea class="dg-input dg-textarea" id="dg-ex-note-filled" rows="3">Industry shows 80100 · Education. We also sell learning kits and teacher training.</textarea>
</div>`,
        },
        {
          name: "Error",
          width: 360,
          note: "Sent empty.",
          html: String.raw`<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-note-error">What looks wrong?</label>
  <textarea class="dg-input dg-textarea" id="dg-ex-note-error" rows="3" placeholder="For example, the registered address" aria-invalid="true" aria-describedby="dg-ex-note-error-msg dg-ex-note-error-hint"></textarea>
  <p class="dg-field__error" id="dg-ex-note-error-msg" role="alert">{{icon:WarningCircle}}Tell us what looks wrong.</p>
  <p class="dg-field__hint" id="dg-ex-note-error-hint">Name the detail and what your Certificate of Incorporation says. Support replies by email.</p>
</div>`,
        },
        {
          name: "Disabled",
          width: 360,
          note: "While the note is sent.",
          html: String.raw`<div class="dg-field">
  <label class="dg-field__label" for="dg-ex-note-disabled">What looks wrong?</label>
  <textarea class="dg-input dg-textarea" id="dg-ex-note-disabled" rows="3" disabled>Industry shows 80100 · Education. We also sell learning kits and teacher training.</textarea>
</div>`,
        },
      ],
    },

    {
      id: "checkbox",
      name: "Checkbox",
      summary: "An 18px box over a real checkbox, for consent and other yes or no choices.",
      source: "src/components/register/fields.tsx (Checkbox) · steps-setup.tsx",
      guidelines: [
        "For consent and yes or no choices that people must state themselves. Never tick it for them.",
        "The label is the whole sentence, and the whole row is clickable.",
        "If it blocks the next step, say so under the primary button (Tick the box to continue). After a submit, the error can sit under the box.",
        "An error line under a checkbox uses dg-field and dg-field__error from Text field.",
      ],
      a11y: [
        "A real input type=\"checkbox\" inside the label; the drawn tick is aria-hidden.",
        "Keyboard focus draws a 2px violet outline around the box. An error sets aria-invalid and aria-describedby.",
      ],
      stage: "surface",
      css: String.raw`.dg-checkbox {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2-5);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  line-height: 1.375;
  cursor: pointer;
}
.dg-checkbox__box { position: relative; display: grid; flex: none; place-items: center; width: 18px; height: 18px; }
.dg-checkbox__input {
  box-sizing: border-box;
  width: 18px;
  height: 18px;
  margin: 0;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background: var(--color-bg-surface);
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: border-color var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.dg-checkbox__box > .dg-icon {
  position: absolute;
  width: 12px;
  height: 12px;
  color: var(--color-on-primary);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) ease;
}
.dg-checkbox__input:checked { border-color: var(--color-primary); background: var(--color-primary); }
.dg-checkbox__input:checked + .dg-icon { opacity: 1; }
/* As in the app, hover darkens the edge even when ticked */
.dg-checkbox__input:hover, .dg-checkbox.is-hover .dg-checkbox__input { border-color: var(--color-border-hover); }
.dg-checkbox__input:focus-visible, .dg-checkbox.is-focus .dg-checkbox__input { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-checkbox__input[aria-invalid="true"] { border-color: var(--color-negative); }

/* Disabled */
.dg-checkbox:has(.dg-checkbox__input:disabled) { color: var(--color-text-tertiary); cursor: not-allowed; }
.dg-checkbox__input:disabled { border-color: var(--color-border-strong); background: var(--color-bg-sunken); cursor: not-allowed; }
.dg-checkbox__input:disabled:checked { border-color: var(--color-primary-muted); background: var(--color-primary-muted); }

/* An error line under the box lines up with the label text */
.dg-checkbox + .dg-field__error { padding-left: 28px; }`,
      examples: [
        {
          name: "Unchecked",
          width: 360,
          html: String.raw`<label class="dg-checkbox">
  <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox">{{icon:Check:bold}}</span>
  <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
</label>`,
        },
        {
          name: "Hover",
          width: 360,
          pin: "is-hover",
          html: String.raw`<label class="dg-checkbox">
  <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox">{{icon:Check:bold}}</span>
  <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
</label>`,
        },
        {
          name: "Checked",
          width: 360,
          html: String.raw`<label class="dg-checkbox">
  <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox" checked>{{icon:Check:bold}}</span>
  <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
</label>`,
        },
        {
          name: "Focus",
          width: 360,
          pin: "is-focus",
          note: "Keyboard focus only (:focus-visible).",
          html: String.raw`<label class="dg-checkbox">
  <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox">{{icon:Check:bold}}</span>
  <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
</label>`,
        },
        {
          name: "Error",
          width: 360,
          note: "Continue was pressed without the tick.",
          html: String.raw`<div class="dg-field">
  <label class="dg-checkbox">
    <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox" aria-invalid="true" aria-describedby="dg-ex-consent-error">{{icon:Check:bold}}</span>
    <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
  </label>
  <p class="dg-field__error" id="dg-ex-consent-error" role="alert">{{icon:WarningCircle}}Tick the box to continue.</p>
</div>`,
        },
        {
          name: "Disabled",
          width: 360,
          note: "Given once and kept, for example after the first assessment.",
          html: String.raw`<label class="dg-checkbox">
  <span class="dg-checkbox__box"><input class="dg-checkbox__input" type="checkbox" checked disabled>{{icon:Check:bold}}</span>
  <span class="dg-checkbox__label">I agree to Datags fetching and processing my company’s filings from MCA.</span>
</label>`,
        },
      ],
    },

    {
      id: "otp-input",
      name: "Code input",
      summary: "Six one-digit boxes for the verification code sent by email or text.",
      source: "src/components/register/otp-input.tsx · steps-verify.tsx",
      guidelines: [
        "Typing moves to the next box, Backspace goes back, the arrow keys move, and a pasted code fills every box.",
        "Check the code as soon as the sixth digit is in, and lock the boxes while it is checked.",
        "After a wrong code, clear the boxes, start again in the first one, and offer a new code.",
        "Resend unlocks after 30 seconds, three times. After that, point to support.",
        "Resend uses the inline link from Link (dg-link dg-link--inline) on a button.",
      ],
      a11y: [
        "role=\"group\" with aria-label 6-digit code; each box is labelled Digit 1 to Digit 6. The group's aria-describedby names the error, or else the resend line.",
        "The first box has autocomplete=\"one-time-code\" so phones offer the code from the message; inputmode=\"numeric\" brings up the number pad.",
      ],
      stage: "surface",
      css: String.raw`.dg-otp {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  font-family: var(--font-sans);
}
.dg-otp__boxes { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-2); }
.dg-otp__box {
  box-sizing: border-box;
  width: 100%;
  height: 48px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  color: var(--color-text);
  caret-color: var(--color-primary);
  font-family: var(--font-sans);
  font-size: 20px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  text-align: center;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;
}
@container (min-width: 384px) { .dg-otp__box { height: 52px; } }
.dg-otp__box.is-filled { border-color: var(--color-border-input-hover); }
.dg-otp__box[aria-invalid="true"] { border-color: var(--color-negative); background: var(--color-negative-surface); }
/* As in the app, hover and focus win over the wrong-code border; the red tint stays */
.dg-otp__box:hover, .dg-otp.is-hover .dg-otp__box { border-color: var(--color-border-input-hover); }
.dg-otp__box:focus, .dg-otp.is-focus .dg-otp__box:first-child { border-color: var(--color-primary); box-shadow: var(--focus-halo); }
.dg-otp__box:disabled { background: var(--color-bg-sunken); color: var(--color-text-tertiary); }

.dg-otp__error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-1-5);
  margin: 0;
  color: var(--color-negative);
  font-size: var(--text-md);
  line-height: 1.5;
}
.dg-otp__error .dg-icon { width: 14px; height: 14px; margin-top: 3px; }
.dg-otp__error[hidden] { display: none; }
.dg-otp__resend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: var(--space-1-5);
  margin: 0;
  color: var(--color-text-tertiary);
  font-size: var(--text-md);
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.dg-otp__resend button.dg-link { padding: 0; border: 0; background: none; font-family: inherit; cursor: pointer; }`,
      js: String.raw`root.querySelectorAll(".dg-otp").forEach((otp) => {
  const boxes = Array.from(otp.querySelectorAll(".dg-otp__box"));
  if (!boxes.length) return;
  const group = otp.querySelector(".dg-otp__boxes");
  const resend = otp.querySelector(".dg-otp__resend");
  const last = boxes.length - 1;
  const focus = (i) => boxes[Math.max(0, Math.min(last, i))].focus();
  const sync = () => {
    boxes.forEach((b) => b.classList.toggle("is-filled", b.value !== ""));
    // A new attempt clears the wrong-code state.
    if (boxes.some((b) => b.value) && boxes[0].getAttribute("aria-invalid") === "true") {
      boxes.forEach((b) => b.removeAttribute("aria-invalid"));
      const error = otp.querySelector(".dg-otp__error");
      if (error) error.hidden = true;
      if (group && resend && resend.id) group.setAttribute("aria-describedby", resend.id);
    }
  };
  boxes.forEach((box, i) => {
    box.addEventListener("focus", () => box.select());
    box.addEventListener("input", () => {
      const typed = box.value.replace(/\D/g, "");
      if (typed.length > 1) {
        typed.slice(0, boxes.length - i).split("").forEach((d, k) => { boxes[i + k].value = d; });
        sync();
        focus(i + typed.length);
        return;
      }
      box.value = typed;
      sync();
      if (typed) focus(i + 1);
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        if (box.value) box.value = "";
        else if (i > 0) { boxes[i - 1].value = ""; focus(i - 1); }
        sync();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        focus(i - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        focus(i + 1);
      }
    });
    box.addEventListener("paste", (e) => {
      e.preventDefault();
      const digits = (e.clipboardData ? e.clipboardData.getData("text") : "").replace(/\D/g, "").slice(0, boxes.length);
      if (!digits) return;
      boxes.forEach((b, k) => { b.value = digits[k] || ""; });
      sync();
      focus(digits.length);
    });
  });
});`,
      examples: [
        { name: "Empty", width: 400, note: "The director code, just sent.", html: otp({ id: "dg-ex-otp-empty", resend: "Resend in 0:30 · 3 resends left" }) },
        { name: "Focus", width: 400, pin: "is-focus", note: "On arrival and after a wrong code, the caret starts in the first box.", html: otp({ id: "dg-ex-otp-focus", resend: "Resend in 0:28 · 3 resends left" }) },
        { name: "Partly filled", width: 400, html: otp({ id: "dg-ex-otp-partial", digits: "482", resend: "Resend in 0:21 · 3 resends left" }) },
        { name: "Complete", width: 400, note: "Checked straight away.", html: otp({ id: "dg-ex-otp-complete", digits: "482913", resend: "Resend in 0:17 · 3 resends left" }) },
        { name: "Checking, disabled", width: 400, note: "Locked while the code is checked. The button reads Checking your code…", html: otp({ id: "dg-ex-otp-busy", digits: "482913", extra: " disabled", resend: "Resend in 0:16 · 3 resends left" }) },
        {
          name: "Wrong code",
          width: 400,
          note: "The boxes clear and stay red until the next digit.",
          html: otp({
            id: "dg-ex-otp-wrong",
            extra: ' aria-invalid="true"',
            wrong: "That code doesn’t match. Check the latest message, or send a new code.",
            resend: '<button class="dg-link dg-link--inline" type="button">Resend code</button>· 2 resends left',
          }),
        },
        {
          name: "No resends left",
          width: 400,
          html: otp({ id: "dg-ex-otp-out", resend: 'No resends left. <a class="dg-link dg-link--inline" href="mailto:support@datags.example">Contact support</a>' }),
        },
        {
          name: "Email code, resend open",
          width: 400,
          note: "The sign-in code. While the timer runs: Didn’t get it? Check spam, or resend in 0:24.",
          html: otp({ id: "dg-ex-otp-email", resend: 'Didn’t get it? <button class="dg-link dg-link--inline" type="button">Send a new code</button>' }),
        },
      ],
    },

    {
      id: "upload-slot",
      name: "Upload row",
      summary: "One required document as a row: drop a file on it or choose one, then see it added.",
      source: "src/components/register/upload-slot.tsx · steps-setup.tsx",
      guidelines: [
        "One row per required document (Pitch deck, MIS), stacked 10px apart. The whole row is the drop target.",
        "Say the formats and the limit before anyone picks (PDF or PPTX · up to 25 MB). When a file is refused, say why and what to use, and keep the row ready for another file.",
        "Keep the full file name in a title attribute; the row cuts it short with an ellipsis.",
        "Below 384px of width the actions move under the text (a container query on the row).",
        "Uses Button (secondary), Text button (accent), Icon button (quiet) and the shared progress bar (dg-progress).",
      ],
      a11y: [
        "Choose file, Replace, Remove and Cancel name the document in aria-label (Remove Pitch deck).",
        "Progress is a role=\"progressbar\" with aria-valuenow. A refused file's reason has role=\"alert\". The file input stays out of the tab order; Choose file opens it.",
      ],
      stage: "surface",
      css: String.raw`.dg-upload {
  container-type: inline-size;
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  font-family: var(--font-sans);
  transition: border-color var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.dg-upload--empty {
  border-style: dashed;
  border-color: var(--color-border-strong);
  background: color-mix(in srgb, var(--color-bg-surface) 60%, transparent);
}
.dg-upload--rejected { border-color: color-mix(in srgb, var(--color-negative) 50%, transparent); }
.dg-upload.is-dragging { border-style: solid; border-color: var(--color-primary); background: var(--color-primary-wash); }

/* Phones: icon and text on the first row, actions under the text. Wider: one row. */
.dg-upload__inner {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-2-5) var(--space-3-5);
  padding: var(--space-3) var(--space-3-5);
}
.dg-upload__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-sunken);
  color: var(--color-text-secondary);
}
.dg-upload__icon .dg-icon { width: 18px; height: 18px; }
.dg-upload__text { flex: 1 1 0%; min-width: 0; line-height: 1.5; }
.dg-upload__title { margin: 0; color: var(--color-text); font-size: var(--text-base); font-weight: 500; }
.dg-upload__req { margin-left: var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 400; }
.dg-upload__meta { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-upload__label { display: flex; align-items: center; gap: var(--space-1-5); margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-upload__label .dg-icon { width: 14px; height: 14px; color: var(--color-positive); }
.dg-upload__name {
  margin: 0;
  overflow: hidden;
  color: var(--color-text);
  font-size: var(--text-base);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dg-upload__error { margin: var(--space-1) 0 0; color: var(--color-negative); font-size: var(--text-sm); line-height: 1.375; }
.dg-upload__progress { height: 4px; margin-top: var(--space-2); }
.dg-upload__actions {
  display: flex;
  flex: none;
  grid-column-start: 2;
  justify-self: start;
  align-items: center;
  gap: var(--space-1);
}
.dg-upload--added .dg-upload__actions { margin-left: calc(var(--space-2) * -1); }
.dg-upload .dg-upload__choose { height: 36px; padding: 0 var(--space-3-5); font-size: var(--text-md); }
.dg-upload .dg-upload__replace { padding: 0 var(--space-2); font-size: var(--text-md); }

/* Dragging a file over the row */
.dg-upload__drop { display: none; margin: 0; color: var(--color-primary); font-size: var(--text-base); font-weight: 500; }
.dg-upload.is-dragging .dg-upload__drop { display: block; }
.dg-upload.is-dragging .dg-upload__text > :not(.dg-upload__drop),
.dg-upload.is-dragging .dg-upload__actions { display: none; }
.dg-upload.is-dragging .dg-upload__icon { background: var(--color-bg-surface); color: var(--color-primary); }

/* The app's @sm (384px) on the column, less the row's 1px borders */
@container (min-width: 382px) {
  .dg-upload__inner { display: flex; padding: var(--space-3) var(--space-4); }
  .dg-upload--added .dg-upload__actions { margin-left: 0; }
}`,
      js: String.raw`root.querySelectorAll(".dg-upload").forEach((slot) => {
  const input = slot.querySelector('input[type="file"]');
  slot.querySelectorAll(".dg-upload__choose, .dg-upload__replace").forEach((btn) => {
    btn.addEventListener("click", () => { if (input) input.click(); });
  });
  if (!slot.querySelector(".dg-upload__drop")) return;
  slot.addEventListener("dragover", (e) => {
    e.preventDefault();
    slot.classList.add("is-dragging");
  });
  slot.addEventListener("dragleave", (e) => {
    if (!slot.contains(e.relatedTarget)) slot.classList.remove("is-dragging");
  });
  slot.addEventListener("drop", (e) => {
    e.preventDefault();
    slot.classList.remove("is-dragging");
    // Hand e.dataTransfer.files[0] to your upload: check the extension and size first.
  });
});`,
      examples: [
        { name: "Empty", width: 440, html: uploadEmpty("deck") },
        { name: "Dragging", width: 440, pin: "is-dragging", note: "While a file is held over the row.", html: uploadEmpty("deck") },
        { name: "Uploading", width: 440, note: "Name, a 4px bar and Cancel.", html: uploadBusy("deck", DECK, 62) },
        { name: "Added", width: 440, html: uploadAdded("deck", DECK, "PDF · 2.1 MB") },
        { name: "Rejected, too big", width: 440, html: uploadEmpty("deck", "That file is 31.4 MB. The limit is 25 MB.") },
        { name: "Rejected, wrong format", width: 440, html: uploadEmpty("mis", "We can’t read NUMBERS files. Use PDF, XLSX or CSV.") },
        {
          name: "In the documents step",
          width: 440,
          html: `<div style="display:flex;flex-direction:column;gap:10px">
${uploadAdded("deck", DECK, "PDF · 2.1 MB")}
${uploadEmpty("mis")}
</div>`,
        },
        { name: "Phone, empty", width: 320, note: "Choose file moves under the text.", html: uploadEmpty("mis") },
        { name: "Phone, added", width: 320, note: "Replace lines up with the file name.", html: uploadAdded("mis", MIS, "XLSX · 184 KB") },
      ],
    },

    {
      id: "composer",
      name: "Ask box",
      summary: "The Ask me chat box: a frosted frame around a white box, with attach, model and send.",
      source: "src/components/kokonutui/ai-prompt.tsx · src/components/datags/ask-datags.tsx",
      guidelines: [
        "One per screen, pinned to the bottom of Ask me, up to 760px wide. Suggestion chips sit above it.",
        "Send fills in black only when there is text or a file. While Datags answers it turns into Stop, and Esc stops too.",
        "Enter sends and Shift+Enter adds a line. Typing / at the start opens the commands: Explain, Compare, Plan, Trend.",
        "The box grows with the text from 56px to 280px, then scrolls. Files can be attached, dropped or pasted.",
      ],
      a11y: [
        "The textarea keeps a visually hidden label (Message). The send button's aria-label switches between Send message and Stop response.",
        "The model picker is a menu button (aria-haspopup, aria-expanded). Remove buttons on chips name the file or command.",
      ],
      stage: "canvas",
      css: String.raw`/* The composer keeps the black alphas of the Kokonut prompt it comes from
   (black at 3, 5, 10, 30, 40, 50, 60, 70 and 80%); there are no tokens for them yet. */
.dg-composer {
  box-sizing: border-box;
  width: 100%;
  max-width: 760px;
  padding: var(--space-1-5);
  border: 1px solid var(--glass-stroke);
  border-radius: 26px; /* no token: the app's composer frame (--radius-3xl is 28px) */
  background: color-mix(in srgb, var(--color-bg-surface) 55%, transparent);
  box-shadow: inset 0 1px 0 var(--color-rim), 0 18px 40px -24px color-mix(in srgb, var(--color-primary) 35%, transparent);
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
  font-family: var(--font-sans);
}
.dg-composer__box {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-xl);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), 0 1px 2px rgb(0 0 0 / 0.04), 0 6px 20px -10px rgb(0 0 0 / 0.12);
  transition: box-shadow var(--dur-fast) ease;
}
.dg-composer__box:has(.dg-composer__input:focus-visible), .dg-composer.is-focus .dg-composer__box {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-primary) 40%, transparent), 0 1px 2px rgb(0 0 0 / 0.04), 0 6px 20px -10px rgb(0 0 0 / 0.12);
}
.dg-composer.is-dragging .dg-composer__box {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-primary) 50%, transparent), 0 1px 2px rgb(0 0 0 / 0.04), 0 6px 20px -10px rgb(0 0 0 / 0.12);
}
.dg-composer__box:has(.dg-composer__input:disabled) { background: var(--color-bg-sunken); }

/* Message */
.dg-composer__input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 56px;
  max-height: 280px;
  margin: 0;
  padding: var(--space-3-5) var(--space-4) var(--space-1);
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--color-text);
  caret-color: var(--color-primary);
  font-family: var(--font-sans);
  font-size: var(--text-lg);
  line-height: 1.625;
  outline: none;
  resize: none;
  field-sizing: content;
}
.dg-composer__input::placeholder { color: var(--color-text-tertiary); opacity: 1; }
.dg-composer__input:disabled { cursor: not-allowed; }
@media (pointer: coarse) { .dg-composer__input { font-size: 16px; } } /* stops iOS zooming into the field */

/* Attachments and the picked command, above the message */
.dg-composer__tray { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: var(--space-3) var(--space-3) 0; list-style: none; }
.dg-composer__file {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: 44px;
  max-width: 208px;
  padding: var(--space-1) var(--space-1-5) var(--space-1) var(--space-1);
  border-radius: var(--radius-md);
  background: rgb(var(--rgb-shade) / 0.03);
  box-shadow: 0 0 0 1px rgb(var(--rgb-shade) / 0.05);
}
.dg-composer__thumb {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 6px;
  background: rgb(var(--rgb-shade) / 0.05);
  color: rgb(var(--rgb-shade) / 0.5);
}
.dg-composer__thumb .dg-icon { width: 16px; height: 16px; }
.dg-composer__file-text { flex: 1 1 0%; min-width: 0; line-height: 1.25; }
.dg-composer__file-name { display: block; overflow: hidden; color: var(--color-text); font-size: var(--text-sm); text-overflow: ellipsis; white-space: nowrap; }
.dg-composer__file-size { display: block; color: rgb(var(--rgb-shade) / 0.5); font-size: var(--text-2xs); font-variant-numeric: tabular-nums; }
.dg-composer__command {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  height: 44px;
  padding: 0 var(--space-1-5) 0 var(--space-2-5);
  border-radius: var(--radius-md);
  background: var(--color-primary-wash);
  color: var(--color-primary);
  font-size: var(--text-base);
}
.dg-composer__slash { opacity: 0.6; }
.dg-composer__remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: rgb(var(--rgb-shade) / 0.4);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.dg-composer__remove .dg-icon { width: 14px; height: 14px; }
.dg-composer__remove:hover, .dg-composer__remove.is-hover { background: rgb(var(--rgb-shade) / 0.05); color: rgb(var(--rgb-shade)); }
.dg-composer__remove:focus-visible, .dg-composer__remove.is-focus { outline: none; box-shadow: 0 0 0 1px var(--color-primary); }
.dg-composer__command .dg-composer__remove { color: inherit; }
.dg-composer__command .dg-composer__remove:hover, .dg-composer__command .dg-composer__remove.is-hover { background: var(--color-primary-subtle); color: inherit; }

/* Bottom bar: attach, model, send */
.dg-composer__bar { display: flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2-5) var(--space-2-5); }
.dg-composer__attach {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  box-shadow: 0 0 0 1px rgb(var(--rgb-shade) / 0.1);
  color: rgb(var(--rgb-shade) / 0.6);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.dg-composer__attach .dg-icon { width: 16px; height: 16px; }
.dg-composer__attach:hover, .dg-composer__attach.is-hover { background: rgb(var(--rgb-shade) / 0.05); color: rgb(var(--rgb-shade)); }
.dg-composer__attach:has(:focus-visible), .dg-composer__attach.is-focus { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 50%, transparent); }
.dg-composer__attach:has(:disabled) { background: transparent; color: rgb(var(--rgb-shade) / 0.3); cursor: not-allowed; }

.dg-composer__model {
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  height: 32px;
  padding: 0 var(--space-2) 0 var(--space-2-5);
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: rgb(var(--rgb-shade) / 0.7);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.dg-composer__model > .dg-icon:first-child { width: 14px; height: 14px; opacity: 0.5; }
.dg-composer__model > .dg-icon:last-child { width: 12px; height: 12px; opacity: 0.5; transition: transform var(--dur-base) var(--ease-out); }
.dg-composer__model-name { font-weight: 500; white-space: nowrap; }
.dg-composer__model:hover, .dg-composer__model.is-hover, .dg-composer__model[aria-expanded="true"] { background: rgb(var(--rgb-shade) / 0.05); color: rgb(var(--rgb-shade)); }
.dg-composer__model[aria-expanded="true"] > .dg-icon:last-child { transform: rotate(180deg); }
.dg-composer__model:focus-visible, .dg-composer__model.is-focus { outline: none; box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 50%, transparent); }
.dg-composer__model:disabled { background: transparent; color: rgb(var(--rgb-shade) / 0.3); cursor: not-allowed; }

/* Send: one button with two faces. Grey until there is something to send, then black; Stop keeps the fill. */
.dg-composer__send {
  position: relative;
  flex: none;
  width: 32px;
  height: 32px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: rgb(var(--rgb-shade));
  color: var(--color-bg-surface);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.dg-composer__send:hover, .dg-composer__send.is-hover { background: rgb(var(--rgb-shade) / 0.8); }
.dg-composer__send:focus-visible, .dg-composer__send.is-focus { outline: none; box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 50%, transparent); }
.dg-composer__send:disabled { background: rgb(var(--rgb-shade) / 0.05); color: rgb(var(--rgb-shade) / 0.3); cursor: default; }
.dg-composer__face {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity var(--dur-base) var(--ease-out), filter var(--dur-base) var(--ease-out);
}
.dg-composer__face .dg-icon { width: 16px; height: 16px; }
.dg-composer__face--stop { opacity: 0; filter: blur(2px); }
.dg-composer__stop { width: 10px; height: 10px; border-radius: 2px; background: currentColor; }
.dg-composer__send--stop .dg-composer__face--send { opacity: 0; filter: blur(2px); }
.dg-composer__send--stop .dg-composer__face--stop { opacity: 1; filter: none; }

/* Shown while files are dragged over the box */
.dg-composer__drop {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed color-mix(in srgb, var(--color-primary) 50%, transparent);
  border-radius: 18px;
  background: color-mix(in srgb, var(--color-bg-surface) 85%, transparent);
  color: var(--color-primary);
  font-size: var(--text-sm);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) ease;
}
.dg-composer.is-dragging .dg-composer__drop { opacity: 1; }`,
      js: String.raw`root.querySelectorAll(".dg-composer").forEach((composer) => {
  const box = composer.querySelector(".dg-composer__box");
  const input = composer.querySelector(".dg-composer__input");
  const send = composer.querySelector(".dg-composer__send");
  if (!box || !input || !send) return;
  const sync = () => {
    // Grow with the text from 56px up to 280px, then scroll.
    input.style.height = "56px";
    input.style.height = Math.min(input.scrollHeight, 280) + "px";
    if (send.classList.contains("dg-composer__send--stop")) return;
    const files = composer.querySelectorAll(".dg-composer__file").length;
    send.disabled = input.disabled || (input.value.trim() === "" && files === 0);
  };
  input.addEventListener("input", sync);
  composer.querySelectorAll(".dg-composer__remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tray = btn.closest(".dg-composer__tray");
      btn.closest("li").remove();
      if (tray && !tray.children.length) tray.remove();
      input.focus();
      sync();
    });
  });
  const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files");
  box.addEventListener("dragover", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    composer.classList.add("is-dragging");
  });
  box.addEventListener("dragleave", (e) => {
    if (!box.contains(e.relatedTarget)) composer.classList.remove("is-dragging");
  });
  box.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    composer.classList.remove("is-dragging");
  });
  sync();
});`,
      examples: [
        { name: "Empty", width: 560, note: "Send stays grey until there is something to send.", html: composer({ id: "dg-ex-ask-empty" }) },
        { name: "Focus", width: 560, pin: "is-focus", note: "The ring around the white box turns violet.", html: composer({ id: "dg-ex-ask-focus" }) },
        { name: "Ready to send", width: 560, html: composer({ id: "dg-ex-ask-ready", value: "How are my margins holding up?", send: "ready" }) },
        { name: "Responding", width: 560, note: "Send turns into Stop. People can keep typing the next question.", html: composer({ id: "dg-ex-ask-stop", placeholder: "Replying… Esc to stop, or keep typing", send: "stop" }) },
        { name: "With a file", width: 560, note: "A file alone is enough to send.", html: composer({ id: "dg-ex-ask-file", value: "What does this MIS say about burn?", tray: FILE_CHIP, send: "ready" }) },
        { name: "With a command", width: 560, note: "Picked from the / menu. Backspace in an empty box takes it off.", html: composer({ id: "dg-ex-ask-command", value: "My margins and burn", tray: COMMAND_CHIP, send: "ready" }) },
        { name: "Dragging a file", width: 560, pin: "is-dragging", html: composer({ id: "dg-ex-ask-drag" }) },
        { name: "Disabled", width: 560, note: "When answers can't load, as on the summary cards.", html: composer({ id: "dg-ex-ask-disabled", placeholder: "Ask is unavailable right now", disabled: true }) },
      ],
    },

    {
      id: "search",
      name: "Search field",
      summary: "A round search field that filters a list as people type, with a count beside it and a no-results state.",
      source: "src/pages/MetricsLibrary.tsx · src/pages/StatesPage.tsx",
      guidelines: [
        "One per list page, above the results it filters (Metrics). It searches names, definitions and group names.",
        "The / key hint shows while the field is empty; pressing / anywhere on the page focuses it, and Esc clears it. Wire the / shortcut at page level.",
        "With no match, keep the query in the field, show 0 in the count and the empty state with Clear filters. Suggest a shorter word.",
        "No results uses the shared empty state (dg-empty) and Button (secondary, compact).",
      ],
      a11y: [
        "A visually hidden label names what is searched (Search metrics in Revenue & Financial Health). The clear button's hidden label is Clear search.",
        "The count is a polite live region, so the number of results is read out as people type.",
      ],
      stage: "canvas",
      css: String.raw`.dg-search { position: relative; display: block; width: 100%; max-width: 440px; font-family: var(--font-sans); }
.dg-search > .dg-icon {
  position: absolute;
  top: 50%;
  left: var(--space-4);
  width: 16px;
  height: 16px;
  transform: translateY(-50%);
  color: var(--color-text-tertiary);
  pointer-events: none;
}
.dg-search__input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: var(--control-lg);
  margin: 0;
  padding: 0 48px 0 var(--space-10);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}
.dg-search__input::placeholder { color: var(--color-text-tertiary); opacity: 1; }
.dg-search__input::-webkit-search-cancel-button { display: none; -webkit-appearance: none; }
.dg-search__input:focus { border-color: var(--color-border-hover); }
.dg-search__input:focus-visible, .dg-search.is-focus .dg-search__input {
  border-color: var(--color-border-hover);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent);
}

/* Empty: the / key hint. With a query: the clear button. */
.dg-search__clear {
  position: absolute;
  top: 50%;
  right: var(--space-2);
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-tertiary);
  transform: translateY(-50%);
  cursor: pointer;
}
.dg-search__clear .dg-icon { width: 14px; height: 14px; }
.dg-search__clear:hover, .dg-search__clear.is-hover { background: color-mix(in srgb, var(--color-text) 5%, transparent); color: var(--color-text); }
.dg-search__clear:focus-visible, .dg-search__clear.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-search__kbd {
  position: absolute;
  top: 50%;
  right: var(--space-3);
  box-sizing: border-box;
  display: grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 var(--space-1-5);
  border: 1px solid var(--color-border-strong);
  border-radius: 6px;
  background: var(--color-bg-chart);
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: 500;
  transform: translateY(-50%);
  pointer-events: none;
}
.dg-search__input:placeholder-shown ~ .dg-search__clear { display: none; }
.dg-search__input:not(:placeholder-shown) ~ .dg-search__kbd { display: none; }

/* The toolbar row: field and result count */
.dg-search-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3) var(--space-4); }
.dg-search-bar > .dg-search { flex: 1 1 280px; }
.dg-search-bar__count { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); font-variant-numeric: tabular-nums; }`,
      js: String.raw`root.querySelectorAll(".dg-search").forEach((search) => {
  const input = search.querySelector(".dg-search__input");
  const clear = search.querySelector(".dg-search__clear");
  if (!input) return;
  const reset = () => {
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  if (clear) clear.addEventListener("click", () => { reset(); input.focus(); });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") reset(); });
});`,
      examples: [
        { name: "Empty", width: 600, note: "Every metric of the KPI is listed.", html: searchBar({ id: "dg-ex-search-empty", count: "7 of 7 metrics" }) },
        { name: "Focus", width: 440, pin: "is-focus", html: searchField({ id: "dg-ex-search-focus" }) },
        { name: "Typing", width: 600, note: "Matches Burn and Cash conversion; the X clears and keeps focus.", html: searchBar({ id: "dg-ex-search-typing", value: "cash", count: "2 of 7 metrics" }) },
        {
          name: "No results",
          width: 600,
          html: `<div style="display:flex;flex-direction:column;gap:16px">
${searchBar({ id: "dg-ex-search-none", value: "inventory", count: "0 of 7 metrics" })}
<div style="border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)">
  <div class="dg-empty">
    <span class="dg-empty__icon" aria-hidden="true">{{icon:MagnifyingGlass}}</span>
    <p class="dg-empty__title">No Revenue &amp; Financial Health metrics match “inventory”</p>
    <p class="dg-empty__body">Try a shorter word, like “cash” or “margin”, or search another KPI.</p>
    <div class="dg-empty__action"><button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">Clear filters</button></div>
  </div>
</div>
</div>`,
        },
      ],
    },
  ],
};
