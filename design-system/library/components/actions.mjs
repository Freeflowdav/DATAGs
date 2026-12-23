// Actions: buttons, links and chips. The pattern every other category follows.
export default {
  id: "actions",
  name: "Actions",
  intro: "One black pill per screen for the main action, white outline pills for second choices, and plain text for the rest.",
  components: [
    {
      id: "button",
      name: "Button",
      summary: "The ink pill is the one main action on a screen; the white outline pill is for second choices.",
      source: "src/components/register/fields.tsx · src/components/datags/primitives.tsx",
      guidelines: [
        "One primary button per screen or step. Everything else is secondary or a text button.",
        "Labels start with a verb and name the thing: Continue, Upload pitch deck, Try again.",
        "While it works, keep the button's width and say what is happening (Verifying…), with aria-busy.",
        "On phones the primary button in a form runs the full width (dg-btn--block).",
      ],
      a11y: [
        "A real <button type=\"button\"> or <button type=\"submit\">; a link that looks like a button stays an <a>.",
        "Disabled buttons use the disabled attribute. A busy button also gets aria-busy=\"true\".",
      ],
      stage: "canvas",
      css: String.raw`.dg-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--control-lg);
  padding: 0 var(--space-6);
  border: 1px solid transparent;
  border-radius: var(--radius-full);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}
.dg-btn .dg-icon { width: 16px; height: 16px; }
.dg-btn:focus-visible, .dg-btn.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; }
.dg-btn:active, .dg-btn.is-active { transform: scale(0.985); }

/* Primary: the ink pill, a dark gradient with a light rim (Figma 14118:6872) */
.dg-btn--primary {
  background-color: var(--color-action);
  background-image: var(--gradient-action);
  border-color: var(--color-action-rim);
  color: var(--color-on-action);
  box-shadow: var(--shadow-action);
}
.dg-btn--primary:hover:not(:disabled), .dg-btn--primary.is-hover { background-image: var(--gradient-action-hover); box-shadow: var(--shadow-action-hover); }
.dg-btn--primary:active:not(:disabled), .dg-btn--primary.is-active {
  background-image: var(--gradient-action-pressed);
  box-shadow: var(--shadow-action-pressed);
  transform: translateY(1px) scale(0.985);
}
.dg-btn--primary:disabled {
  background-image: none;
  border-color: transparent;
  background: var(--color-bg-disabled);
  color: var(--color-text-tertiary);
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}

/* Secondary: the white outline pill */
.dg-btn--secondary {
  padding: 0 var(--space-4);
  background: var(--color-bg-surface);
  border-color: var(--color-border-strong);
  color: var(--color-text);
  font-size: 13.5px;
}
.dg-btn--secondary:hover, .dg-btn--secondary.is-hover { border-color: var(--color-border-hover); }
.dg-btn--secondary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

/* Compact: 40px, for cards and toolbars */
.dg-btn--sm { height: var(--control-md); padding: 0 var(--space-5); font-size: var(--text-md); }

/* Full width, for forms on phones */
.dg-btn--block { width: 100%; }

/* Busy: the label changes and breathes; the width stays */
.dg-btn[aria-busy="true"] { cursor: wait; }
.dg-btn[aria-busy="true"]:disabled { background-color: var(--color-action); background-image: var(--gradient-action); border-color: var(--color-action-rim); color: var(--color-on-action); box-shadow: var(--shadow-action); }
.dg-btn[aria-busy="true"] .dg-btn__label { animation: dg-btn-pulse 1.4s ease-in-out infinite; }
@keyframes dg-btn-pulse { 50% { opacity: 0.5; } }`,
      examples: [
        { name: "Primary", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">Continue</button>` },
        { name: "Primary, hover", pin: "is-hover", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">Continue</button>` },
        { name: "Primary, focus", pin: "is-focus", note: "Keyboard focus only (:focus-visible).", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">Continue</button>` },
        { name: "Primary, pressed", pin: "is-active", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">Continue</button>` },
        { name: "Primary, busy", note: "Same width, a label that says what is happening.", html: String.raw`<button class="dg-btn dg-btn--primary" type="button" aria-busy="true" disabled><span class="dg-btn__label">Verifying…</span></button>` },
        { name: "Primary, disabled", note: "Until the step can be completed.", html: String.raw`<button class="dg-btn dg-btn--primary" type="button" disabled>Continue</button>` },
        { name: "Primary with icon", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">{{icon:UploadSimple}}Upload pitch deck</button>` },
        { name: "Secondary", html: String.raw`<button class="dg-btn dg-btn--secondary" type="button">Choose file</button>` },
        { name: "Secondary, hover", pin: "is-hover", html: String.raw`<button class="dg-btn dg-btn--secondary" type="button">Choose file</button>` },
        { name: "Secondary, disabled", html: String.raw`<button class="dg-btn dg-btn--secondary" type="button" disabled>Try again</button>` },
        { name: "Compact", html: String.raw`<button class="dg-btn dg-btn--primary dg-btn--sm" type="button">Open report</button>
<button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">Download</button>` },
        { name: "Full width", width: 360, html: String.raw`<button class="dg-btn dg-btn--primary dg-btn--block" type="submit">Send code</button>` },
      ],
    },

    {
      id: "text-button",
      name: "Text button",
      summary: "A borderless action beside the primary button: Back, Not my company, Later, Replace.",
      source: "src/components/register/fields.tsx",
      guidelines: [
        "Use for the quiet way out of a step, next to a primary button.",
        "The accent tone (violet) is for an action on a value, such as Replace or Resend code.",
      ],
      a11y: ["Keep at least 36px of height so it stays easy to tap."],
      stage: "canvas",
      css: String.raw`.dg-text-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  min-height: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: none;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--dur-fast) ease;
}
.dg-text-btn .dg-icon { width: 16px; height: 16px; }
.dg-text-btn:hover, .dg-text-btn.is-hover { color: var(--color-text); }
.dg-text-btn:focus-visible, .dg-text-btn.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; }
.dg-text-btn:disabled { color: var(--color-text-tertiary); cursor: not-allowed; }
.dg-text-btn--accent { color: var(--color-primary); }
.dg-text-btn--accent:hover, .dg-text-btn--accent.is-hover { color: var(--color-primary-deep); }`,
      examples: [
        { name: "Neutral", html: String.raw`<button class="dg-text-btn" type="button">{{icon:ArrowLeft}}Back</button>` },
        { name: "Neutral, hover", pin: "is-hover", html: String.raw`<button class="dg-text-btn" type="button">Not my company</button>` },
        { name: "Accent", html: String.raw`<button class="dg-text-btn dg-text-btn--accent" type="button">Resend code</button>` },
        { name: "Accent, hover", pin: "is-hover", html: String.raw`<button class="dg-text-btn dg-text-btn--accent" type="button">Replace</button>` },
        { name: "Disabled", note: "Resend is locked while the timer runs.", html: String.raw`<button class="dg-text-btn dg-text-btn--accent" type="button" disabled>Resend code in 0:24</button>` },
        { name: "Beside a primary", html: String.raw`<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><button class="dg-btn dg-btn--primary" type="button">Yes, this is us</button><button class="dg-text-btn" type="button">Not my company</button></div>` },
      ],
    },

    {
      id: "icon-button",
      name: "Icon button",
      summary: "A round button with one icon: on white, on the glass header, or quiet inside a row.",
      source: "src/components/datags/primitives.tsx · overview-sections.tsx · upload-slot.tsx",
      guidelines: [
        "Only for actions everyone recognises by icon: refresh, close, remove, menu.",
        "Use the glass variant on the page header, the outline variant on white, the quiet one inside rows.",
      ],
      a11y: ["Always an aria-label naming the action (Check for new filings, Remove pitch deck).", "The SVG stays aria-hidden."],
      stage: "glass",
      css: String.raw`.dg-icon-btn {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--control-md);
  height: var(--control-md);
  padding: 0;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text);
  cursor: pointer;
  transition: transform var(--dur-fast) ease, border-color var(--dur-fast) ease, background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-icon-btn .dg-icon { width: 16px; height: 16px; }
.dg-icon-btn:hover, .dg-icon-btn.is-hover { border-color: var(--color-border-hover); }
.dg-icon-btn:active, .dg-icon-btn.is-active { transform: scale(0.95); }
.dg-icon-btn:focus-visible, .dg-icon-btn.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-icon-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

/* On the glass page header */
.dg-icon-btn--glass {
  background: var(--glass-control-bg);
  border-color: var(--glass-control-stroke);
  box-shadow: var(--glass-control-shadow);
  -webkit-backdrop-filter: var(--glass-control-blur);
  backdrop-filter: var(--glass-control-blur);
}
.dg-icon-btn--glass:hover, .dg-icon-btn--glass.is-hover { border-color: rgb(var(--rgb-ink) / 0.2); }

/* Quiet: 32px, no outline, inside rows and panels */
.dg-icon-btn--quiet { width: var(--control-sm); height: var(--control-sm); border-color: transparent; background: transparent; color: var(--color-text-tertiary); }
.dg-icon-btn--quiet:hover, .dg-icon-btn--quiet.is-hover { border-color: transparent; background: var(--color-bg-sunken); color: var(--color-text); }

/* Working: the icon turns (refresh) */
.dg-icon-btn[aria-busy="true"] .dg-icon { animation: dg-icon-btn-spin 1s linear infinite; }
@keyframes dg-icon-btn-spin { to { transform: rotate(360deg); } }`,
      examples: [
        { name: "Glass", html: String.raw`<button class="dg-icon-btn dg-icon-btn--glass" type="button" aria-label="Check for new filings">{{icon:ArrowClockwise}}</button>` },
        { name: "Glass, hover", pin: "is-hover", html: String.raw`<button class="dg-icon-btn dg-icon-btn--glass" type="button" aria-label="Check for new filings">{{icon:ArrowClockwise}}</button>` },
        { name: "Glass, working", note: "While MCA is being checked.", html: String.raw`<button class="dg-icon-btn dg-icon-btn--glass" type="button" aria-label="Checking for new filings" aria-busy="true">{{icon:ArrowClockwise}}</button>` },
        { name: "Outline", stage: "surface", html: String.raw`<button class="dg-icon-btn" type="button" aria-label="Open navigation">{{icon:List}}</button>` },
        { name: "Outline, focus", stage: "surface", pin: "is-focus", html: String.raw`<button class="dg-icon-btn" type="button" aria-label="Open navigation">{{icon:List}}</button>` },
        { name: "Outline, disabled", stage: "surface", html: String.raw`<button class="dg-icon-btn" type="button" aria-label="Open navigation" disabled>{{icon:List}}</button>` },
        { name: "Quiet", stage: "surface", html: String.raw`<button class="dg-icon-btn dg-icon-btn--quiet" type="button" aria-label="Remove pitch deck">{{icon:X}}</button>` },
        { name: "Quiet, hover", stage: "surface", pin: "is-hover", html: String.raw`<button class="dg-icon-btn dg-icon-btn--quiet" type="button" aria-label="Remove pitch deck">{{icon:X}}</button>` },
      ],
    },

    {
      id: "link",
      name: "Link",
      summary: "Underlined text: ink for links between pages, violet for links inside a sentence.",
      source: "src/components/datags/primitives.tsx · src/components/register/fields.tsx",
      guidelines: [
        "Text links go to another page (See all metrics, Open the report).",
        "Inline links sit inside running text, such as terms or an email address.",
      ],
      a11y: ["The words alone say where it goes; avoid Click here.", "Keep the underline: colour is not the only cue."],
      stage: "surface",
      css: String.raw`.dg-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
}
/* The underline: a quiet line that an ink line draws over on hover and focus (skiper40) */
.dg-link::after, .dg-link::before {
  content: "";
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 100%;
  height: 1px;
  pointer-events: none;
}
.dg-link::after { background: var(--color-border-strong); }
.dg-link::before {
  z-index: 1;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
.dg-link:hover::before, .dg-link.is-hover::before,
.dg-link:focus-visible::before, .dg-link.is-focus::before { transform: scaleX(1); transform-origin: left; }
.dg-link .dg-icon { width: 14px; height: 14px; }
.dg-link:focus-visible, .dg-link.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 4px; }

.dg-link--inline {
  display: inline;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  color: var(--color-primary);
  font-size: inherit;
  white-space: normal;
  text-decoration-color: var(--color-primary-muted);
  text-underline-offset: 4px;
}
.dg-link--inline::after, .dg-link--inline::before { content: none; }
.dg-link--inline:hover, .dg-link--inline.is-hover { text-decoration-color: var(--color-primary); }`,
      examples: [
        { name: "Text link", html: String.raw`<a class="dg-link" href="#">See all metrics</a>` },
        { name: "Text link, hover", pin: "is-hover", html: String.raw`<a class="dg-link" href="#">See all metrics</a>` },
        { name: "Inline link", html: String.raw`<p style="margin:0;max-width:44ch;font:400 13px/1.55 var(--font-sans);color:var(--color-text-secondary)">By continuing you agree to the <a class="dg-link dg-link--inline" href="#">terms of use</a> and how we handle your filings.</p>` },
        { name: "Inline link, hover", pin: "is-hover", html: String.raw`<a class="dg-link dg-link--inline" href="#">terms of use</a>` },
      ],
    },

    {
      id: "copy-chip",
      name: "Copy chip",
      summary: "A glass chip that shows an identifier and copies it in one click: the company's CIN in the header.",
      source: "src/components/datags/overview-sections.tsx (CinChip)",
      guidelines: [
        "For identifiers people paste elsewhere: CIN, GSTIN, a report link.",
        "Confirm with a green tick for about 1.6 seconds, then return to the copy icon.",
      ],
      a11y: [
        "aria-label says what is copied (Copy CIN U80100KA2021PTC154319).",
        "A polite live region announces Copied.",
      ],
      stage: "glass",
      css: String.raw`.dg-copy-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--control-sm);
  padding: 0 var(--space-3);
  border: 1px solid var(--glass-control-stroke);
  border-radius: var(--radius-full);
  background: var(--glass-control-bg);
  box-shadow: var(--glass-control-shadow);
  -webkit-backdrop-filter: var(--glass-control-blur);
  backdrop-filter: var(--glass-control-blur);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: border-color var(--dur-fast) ease;
}
.dg-copy-chip:hover, .dg-copy-chip.is-hover { border-color: var(--color-rim); }
.dg-copy-chip:focus-visible, .dg-copy-chip.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-copy-chip__label { color: var(--color-text-tertiary); }
.dg-copy-chip__value { font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-copy-chip .dg-icon { width: 14px; height: 14px; }
.dg-copy-chip__done { display: none; color: var(--color-positive); }
.dg-copy-chip.is-copied .dg-copy-chip__copy { display: none; }
.dg-copy-chip.is-copied .dg-copy-chip__done { display: block; }`,
      js: String.raw`root.querySelectorAll(".dg-copy-chip").forEach((chip) => {
  chip.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(chip.dataset.copy); } catch { /* blocked: the tick still confirms */ }
    chip.classList.add("is-copied");
    chip.querySelector("[aria-live]").textContent = "Copied";
    clearTimeout(chip._dgTimer);
    chip._dgTimer = setTimeout(() => {
      chip.classList.remove("is-copied");
      chip.querySelector("[aria-live]").textContent = "";
    }, 1600);
  });
});`,
      examples: [
        { name: "Default", html: String.raw`<button class="dg-copy-chip" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
  <span class="dg-copy-chip__label">CIN</span>
  <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
  <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
  <span class="dg-copy-chip__done">{{icon:Check}}</span>
  <span class="dg-sr-only" aria-live="polite"></span>
</button>` },
        { name: "Hover", pin: "is-hover", html: String.raw`<button class="dg-copy-chip" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
  <span class="dg-copy-chip__label">CIN</span>
  <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
  <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
  <span class="dg-copy-chip__done">{{icon:Check}}</span>
  <span class="dg-sr-only" aria-live="polite"></span>
</button>` },
        { name: "Copied", pin: "is-copied", note: "For 1.6 seconds after a click.", html: String.raw`<button class="dg-copy-chip" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
  <span class="dg-copy-chip__label">CIN</span>
  <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
  <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
  <span class="dg-copy-chip__done">{{icon:Check}}</span>
  <span class="dg-sr-only" aria-live="polite"></span>
</button>` },
      ],
    },

    {
      id: "suggestion-chip",
      name: "Suggestion chip",
      summary: "A white pill holding a question someone can ask Datags; a click drops it into the chat box.",
      source: "src/components/datags/ask-datags.tsx",
      guidelines: [
        "Three at most, each a full question in the person's words.",
        "Don't repeat a question that a card on the same screen already asks.",
        "On phones the row scrolls sideways inside itself; on wider screens it wraps, centred.",
      ],
      a11y: ["A list (aria-label Suggested questions) of buttons.", "40px tall, so they are easy to tap."],
      stage: "canvas",
      css: String.raw`.dg-suggestions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.dg-suggestion {
  min-height: var(--control-md);
  padding: 0 var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-chip);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  white-space: nowrap;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-suggestion:hover, .dg-suggestion.is-hover { border-color: color-mix(in srgb, var(--color-primary) 40%, transparent); color: var(--color-text); }
.dg-suggestion:focus-visible, .dg-suggestion.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
@media (max-width: 639px) {
  .dg-suggestions { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; }
  .dg-suggestions > li { flex: none; }
}`,
      examples: [
        { name: "Row", html: String.raw`<ul class="dg-suggestions" aria-label="Suggested questions">
  <li><button class="dg-suggestion" type="button">How do I compare with similar companies?</button></li>
  <li><button class="dg-suggestion" type="button">How are my margins holding up?</button></li>
  <li><button class="dg-suggestion" type="button">What should I fix first?</button></li>
</ul>` },
        { name: "Hover", pin: "is-hover", html: String.raw`<button class="dg-suggestion" type="button">What should I fix first?</button>` },
        { name: "Focus", pin: "is-focus", html: String.raw`<button class="dg-suggestion" type="button">What should I fix first?</button>` },
      ],
    },
  ],
};
