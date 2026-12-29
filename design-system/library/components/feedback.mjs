// Feedback and status: notices, errors, empty and loading states, status pills, change, tags, progress, tooltips.
// Several shared classes live here and other categories compose them:
//   .dg-skeleton  .dg-empty  .dg-error  .dg-retry  .dg-inline-error  .dg-status  .dg-change  .dg-tag  .dg-progress  .dg-tooltip
export default {
  id: "feedback",
  name: "Feedback and status",
  intro: "How DATAGs says what is going on: loading, empty, failed, changed, waiting. Always in words as well as colour, and always with the one thing that fixes it.",
  components: [
    /* ------------------------------------------------------------------------------------------------ Notice */
    {
      id: "notice",
      name: "Notice",
      summary: "An inline message inside a form step: an error from the registry or a short explanation, with an optional action.",
      source: "src/components/register/fields.tsx (Notice) · steps-verify.tsx",
      guidelines: [
        "Error for something that went wrong outside the person's control (MCA didn't respond). Info for how to get unstuck.",
        "Title says what happened in one line. The body says why and what to do next, in one or two sentences.",
        "At most one action, a secondary button (dg-btn dg-btn--secondary). Inside a notice it is 36px tall.",
        "Put it directly above the step's primary button, so the next move is right there.",
        "Mistakes in a single field belong under that field, not in a notice.",
      ],
      a11y: [
        "Error notices are role=\"alert\"; info notices are role=\"status\".",
        "The icon is decorative (aria-hidden); the title carries the meaning.",
      ],
      stage: "surface",
      css: String.raw`.dg-notice {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2-5);
  padding: var(--space-3) var(--space-3-5);
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  font-family: var(--font-sans);
  line-height: 1.5;
}
.dg-notice > .dg-icon { width: 16px; height: 16px; margin-top: 1px; }
.dg-notice--error { border-color: var(--color-negative-border); background: var(--color-negative-surface); }
.dg-notice--error > .dg-icon { color: var(--color-negative); }
.dg-notice--info { border-color: var(--color-primary-subtle); background: var(--color-primary-wash); }
.dg-notice--info > .dg-icon { color: var(--color-primary); }
.dg-notice__content { flex: 1; min-width: 0; }
.dg-notice__title { margin: 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-notice__body { margin: 2px 0 0; color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.625; }
.dg-notice__action { margin-top: var(--space-2); }
/* The secondary button is 36px inside a notice */
.dg-notice__action .dg-btn { height: 36px; padding: 0 var(--space-3-5); font-size: var(--text-md); }`,
      examples: [
        {
          name: "Error with action",
          note: "The company registry didn't answer the CIN lookup.",
          width: 420,
          html: String.raw`<div class="dg-notice dg-notice--error" role="alert">
  {{icon:WarningCircle}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">We couldn’t reach the company registry</p>
    <p class="dg-notice__body">MCA’s service didn’t respond. Your CIN looks right, so try again in a moment.</p>
    <div class="dg-notice__action">
      <button class="dg-btn dg-btn--secondary" type="button">{{icon:ArrowCounterClockwise}}Try again</button>
    </div>
  </div>
</div>`,
        },
        {
          name: "Error, title only",
          width: 420,
          html: String.raw`<div class="dg-notice dg-notice--error" role="alert">
  {{icon:WarningCircle}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">We couldn’t reach the company registry</p>
  </div>
</div>`,
        },
        {
          name: "Info",
          note: "After Not listed? on the director step.",
          width: 420,
          html: String.raw`<div class="dg-notice dg-notice--info" role="status">
  {{icon:Info}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">Only a current director can register this company</p>
    <p class="dg-notice__body">Ask one of the directors above to sign up. If the list is out of date, the company has to update its director details with MCA first.</p>
  </div>
</div>`,
        },
        {
          name: "Info with action",
          note: "After I can’t access this email, on the code step.",
          width: 420,
          html: String.raw`<div class="dg-notice dg-notice--info" role="status">
  {{icon:Info}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">Get the code on your phone instead</p>
    <p class="dg-notice__body">We can text it to the mobile number filed with MCA, <span style="white-space:nowrap">+91 ••••• ••318</span>. If you can reach neither, <a class="dg-link dg-link--inline" href="mailto:support@datags.example">contact support</a>.</p>
    <div class="dg-notice__action">
      <button class="dg-btn dg-btn--secondary" type="button">Text me the code</button>
    </div>
  </div>
</div>`,
        },
        {
          name: "Info with action, by email",
          width: 420,
          html: String.raw`<div class="dg-notice dg-notice--info" role="status">
  {{icon:Info}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">Get the code by email instead</p>
    <p class="dg-notice__body">We can email it to the director email filed with MCA, a***@gmail.com. If you can reach neither, <a class="dg-link dg-link--inline" href="mailto:support@datags.example">contact support</a>.</p>
    <div class="dg-notice__action">
      <button class="dg-btn dg-btn--secondary" type="button">Email me the code</button>
    </div>
  </div>
</div>`,
        },
        {
          name: "Error on a phone",
          width: 320,
          html: String.raw`<div class="dg-notice dg-notice--error" role="alert">
  {{icon:WarningCircle}}
  <div class="dg-notice__content">
    <p class="dg-notice__title">We couldn’t reach the company registry</p>
    <p class="dg-notice__body">MCA’s service didn’t respond. Your CIN looks right, so try again in a moment.</p>
    <div class="dg-notice__action">
      <button class="dg-btn dg-btn--secondary" type="button">{{icon:ArrowCounterClockwise}}Try again</button>
    </div>
  </div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Inline error */
    {
      id: "inline-error",
      name: "Inline error",
      summary: "One red line with an icon for tight spaces: a summary card, a chat answer, a list row. Retry sits at the end.",
      source: "src/components/datags/states.tsx (InlineError) · ask-datags.tsx",
      guidelines: [
        "Use where a full error state won't fit. Anywhere with room for a title and body, use the error state.",
        "Say what failed in a few words: Couldn’t load this. In a chat answer, say what to check.",
        "Offer Retry whenever trying again can help. Leave it out when the person stopped the request.",
      ],
      a11y: [
        "The line is role=\"alert\", so it is announced when it appears.",
        "Retry is a real button. Its underline stays, so it reads as an action without colour.",
      ],
      stage: "surface",
      css: String.raw`.dg-inline-error {
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  margin: 0;
  color: var(--color-negative);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: 16px;
}
.dg-inline-error > .dg-icon { width: 14px; height: 14px; }
.dg-inline-error__text { flex: 1; min-width: 0; }
.dg-inline-error__retry {
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 4px;
  cursor: pointer;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-inline-error__retry:hover, .dg-inline-error__retry.is-hover, .dg-inline-error.is-hover .dg-inline-error__retry { text-decoration-color: var(--color-text); }
.dg-inline-error__retry:focus-visible, .dg-inline-error__retry.is-focus, .dg-inline-error.is-focus .dg-inline-error__retry {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
  border-radius: 4px;
}`,
      examples: [
        {
          name: "With Retry",
          note: "A summary card whose figure didn't load.",
          width: 260,
          html: String.raw`<p class="dg-inline-error" role="alert">
  {{icon:WarningCircle}}
  <span class="dg-inline-error__text">Couldn’t load this.</span>
  <button class="dg-inline-error__retry" type="button">Retry</button>
</p>`,
        },
        {
          name: "Retry, hover",
          pin: "is-hover",
          width: 260,
          html: String.raw`<p class="dg-inline-error" role="alert">
  {{icon:WarningCircle}}
  <span class="dg-inline-error__text">Couldn’t load this.</span>
  <button class="dg-inline-error__retry" type="button">Retry</button>
</p>`,
        },
        {
          name: "Retry, focus",
          pin: "is-focus",
          note: "Keyboard focus only (:focus-visible).",
          width: 260,
          html: String.raw`<p class="dg-inline-error" role="alert">
  {{icon:WarningCircle}}
  <span class="dg-inline-error__text">Couldn’t load this.</span>
  <button class="dg-inline-error__retry" type="button">Retry</button>
</p>`,
        },
        {
          name: "Wrapping, with Retry",
          note: "A chat answer that failed. The question above it stays visible.",
          width: 340,
          html: String.raw`<p class="dg-inline-error" role="alert">
  {{icon:WarningCircle}}
  <span class="dg-inline-error__text">I couldn’t answer that just now. Check your connection and try again.</span>
  <button class="dg-inline-error__retry" type="button">Retry</button>
</p>`,
        },
        {
          name: "Without Retry",
          note: "When there is nothing to retry from here.",
          width: 340,
          html: String.raw`<p class="dg-inline-error" role="alert">
  {{icon:WarningCircle}}
  <span class="dg-inline-error__text">I couldn’t answer that just now. Check your connection and try again.</span>
</p>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Error state */
    {
      id: "error-state",
      name: "Error state",
      summary: "Replaces a component whose data failed to load: what failed, that the data is safe, and Retry.",
      source: "src/components/datags/states.tsx (ErrorState) · notifications.tsx · kpi/metric-chart.tsx",
      guidelines: [
        "Fill the space the component would have used, so the layout doesn't jump.",
        "Title: Couldn’t load and the thing (Couldn’t load notifications). Body: reassure, usually that the data is safe.",
        "Compact inside panels, charts and small cards. Full inside a card or on a page.",
        "While retrying, the button says Retrying…, its icon turns and it can't be pressed again.",
        "dg-retry is shared: use it wherever a failed load can be tried again.",
      ],
      a11y: [
        "The block is role=\"alert\". The icon is aria-hidden.",
        "A busy Retry has aria-busy=\"true\" and the disabled attribute.",
      ],
      stage: "surface",
      css: String.raw`.dg-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-6);
  font-family: var(--font-sans);
  line-height: 1.5;
  text-align: center;
}
.dg-error__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--control-md);
  height: var(--control-md);
  border-radius: var(--radius-md);
  background: var(--color-negative-icon-bg);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-negative) 15%, transparent); /* between the -halo and -border tokens */
  color: var(--color-negative);
}
.dg-error__icon .dg-icon { width: 20px; height: 20px; }
.dg-error__title { margin: 0; color: var(--color-text); font-size: var(--text-base); font-weight: 500; line-height: 20px; }
.dg-error__body { max-width: 44ch; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-error__action { margin-top: var(--space-1-5); }

.dg-error--compact { gap: var(--space-1-5); padding: var(--space-4); }
.dg-error--compact .dg-error__icon { width: var(--control-sm); height: var(--control-sm); }
.dg-error--compact .dg-error__icon .dg-icon { width: 16px; height: 16px; }
.dg-error--compact .dg-error__title { font-size: var(--text-md); line-height: 1.5; }
.dg-error--compact .dg-error__body { font-size: var(--text-sm); line-height: 16px; }

/* Retry: the 32px outline pill */
.dg-retry {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  height: var(--control-sm);
  padding: 0 var(--space-3-5);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-retry .dg-icon { width: 14px; height: 14px; }
.dg-retry:hover, .dg-retry.is-hover { border-color: var(--color-border-hover); }
.dg-retry:focus-visible, .dg-retry.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-retry:disabled, .dg-retry[aria-busy="true"] { color: var(--color-text-tertiary); cursor: progress; }
.dg-retry[aria-busy="true"] .dg-icon { animation: dg-retry-spin 1s linear infinite; }
@keyframes dg-retry-spin { to { transform: rotate(360deg); } }`,
      examples: [
        {
          name: "Full",
          note: "The default copy, when nothing more specific is known.",
          width: 420,
          html: String.raw`<div class="dg-error" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load this</p>
  <p class="dg-error__body">Something went wrong on our side. Your data is safe.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
  </div>
</div>`,
        },
        {
          name: "Full, a page",
          note: "A whole page that failed to load.",
          width: 420,
          html: String.raw`<div class="dg-error" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">This page didn’t load</p>
  <p class="dg-error__body">We couldn’t reach DATAGS. Check your connection; your data is safe.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
  </div>
</div>`,
        },
        {
          name: "Full, retrying",
          width: 420,
          html: String.raw`<div class="dg-error" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">This page didn’t load</p>
  <p class="dg-error__body">We couldn’t reach DATAGS. Check your connection; your data is safe.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button" aria-busy="true" disabled>{{icon:ArrowClockwise}}Retrying…</button>
  </div>
</div>`,
        },
        {
          name: "Compact",
          note: "Inside the notifications panel.",
          width: 340,
          html: String.raw`<div class="dg-error dg-error--compact" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load notifications</p>
  <p class="dg-error__body">We’ll keep trying in the background.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
  </div>
</div>`,
        },
        {
          name: "Compact, retrying",
          note: "Same width; the label says Retrying… and the icon turns.",
          width: 340,
          html: String.raw`<div class="dg-error dg-error--compact" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load notifications</p>
  <p class="dg-error__body">We’ll keep trying in the background.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button" aria-busy="true" disabled>{{icon:ArrowClockwise}}Retrying…</button>
  </div>
</div>`,
        },
        {
          name: "Compact, a score",
          note: "The KPI header's stats row. The title and switcher stay usable.",
          width: 340,
          html: String.raw`<div class="dg-error dg-error--compact" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load this KPI’s score</p>
  <p class="dg-error__body">The scoring service didn’t respond. Your filings are safe.</p>
  <div class="dg-error__action">
    <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
  </div>
</div>`,
        },
        {
          name: "Without Retry",
          note: "When the parent offers no way to try again.",
          width: 340,
          html: String.raw`<div class="dg-error dg-error--compact" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load this chart</p>
  <p class="dg-error__body">Your numbers are fine; the chart didn’t load.</p>
</div>`,
        },
        {
          name: "In a metric card",
          note: "Replaces the facts and chart with one message, on a red-tinted box.",
          width: 480,
          html: String.raw`<div style="border:1px solid var(--color-negative-border);border-radius:16px;background:var(--color-negative-surface)">
  <div class="dg-error" role="alert">
    <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
    <p class="dg-error__title">Couldn’t load cash conversion</p>
    <p class="dg-error__body">We couldn’t reach the scoring service. Your filings and scores are safe.</p>
    <div class="dg-error__action">
      <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
    </div>
  </div>
</div>`,
        },
        { name: "Retry", html: String.raw`<button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>` },
        { name: "Retry, hover", pin: "is-hover", html: String.raw`<button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>` },
        { name: "Retry, focus", pin: "is-focus", note: "Keyboard focus only (:focus-visible).", html: String.raw`<button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>` },
        { name: "Retry, busy", html: String.raw`<button class="dg-retry" type="button" aria-busy="true" disabled>{{icon:ArrowClockwise}}Retrying…</button>` },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Empty state */
    {
      id: "empty-state",
      name: "Empty state",
      summary: "Shown when there is nothing to show yet: what is missing, why, and the one action that fixes it.",
      source: "src/components/datags/states.tsx (EmptyState) · notifications.tsx · pages/StatesPage.tsx · pages/NotBuilt.tsx",
      guidelines: [
        "Title names what is missing (Not scored yet). The body says why or what will fill it.",
        "One action at most, and only when the person can fix it from here (Clear search, Go to Ask me).",
        "The action is a 32px pill: dg-btn dg-btn--secondary dg-btn--sm, or dg-btn--primary for the way out of a dead end.",
        "Compact inside panels, charts and small cards; full inside a card or on a page.",
        "Good news is an empty state too: You’re all caught up.",
      ],
      a11y: [
        "The icon is aria-hidden; the title carries the meaning.",
        "Not an alert: an empty state is not announced on its own.",
      ],
      stage: "surface",
      css: String.raw`.dg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-6);
  font-family: var(--font-sans);
  line-height: 1.5;
  text-align: center;
}
.dg-empty__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--control-md);
  height: var(--control-md);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-bg-surface) 80%, transparent); /* a tinted card shows through */
  box-shadow: inset 0 1px 0 var(--color-rim), 0 0 0 1px var(--color-border);
  color: var(--color-text-tertiary);
}
.dg-empty__icon .dg-icon { width: 20px; height: 20px; }
.dg-empty__title { margin: 0; color: var(--color-text); font-size: var(--text-base); font-weight: 500; line-height: 20px; }
.dg-empty__body { max-width: 44ch; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-empty__action { margin-top: var(--space-1-5); }
/* The action button is a 32px pill with 12px text */
.dg-empty__action .dg-btn { height: var(--control-sm); padding: 0 var(--space-3-5); font-size: var(--text-sm); }

.dg-empty--compact { gap: var(--space-1-5); padding: var(--space-4); }
.dg-empty--compact .dg-empty__icon { width: var(--control-sm); height: var(--control-sm); }
.dg-empty--compact .dg-empty__icon .dg-icon { width: 16px; height: 16px; }
.dg-empty--compact .dg-empty__title { font-size: var(--text-md); line-height: 1.5; }
.dg-empty--compact .dg-empty__body { font-size: var(--text-sm); line-height: 16px; }`,
      examples: [
        {
          name: "Full, with an action",
          note: "Metrics search with no matches.",
          width: 420,
          html: String.raw`<div class="dg-empty">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:MagnifyingGlass}}</span>
  <p class="dg-empty__title">No metrics match “inventory”</p>
  <p class="dg-empty__body">Try a shorter word, like “cash” or “margin”.</p>
  <div class="dg-empty__action">
    <button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">Clear search</button>
  </div>
</div>`,
        },
        {
          name: "Full, a way out",
          note: "A page that doesn't exist. The action is a link styled as the primary pill.",
          width: 420,
          html: String.raw`<div class="dg-empty">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:Compass}}</span>
  <p class="dg-empty__title">This page doesn’t exist</p>
  <p class="dg-empty__body">The link may be old or mistyped. Ask me is one click away.</p>
  <div class="dg-empty__action">
    <a class="dg-btn dg-btn--primary dg-btn--sm" href="/ask-me">Go to Ask me</a>
  </div>
</div>`,
        },
        {
          name: "Title and action only",
          note: "A filtered group with nothing in it.",
          width: 420,
          html: String.raw`<div class="dg-empty">
  <p class="dg-empty__title">No metrics in this group</p>
  <div class="dg-empty__action">
    <button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">Clear filters</button>
  </div>
</div>`,
        },
        {
          name: "Compact, all caught up",
          note: "The notifications panel with nothing new.",
          width: 340,
          html: String.raw`<div class="dg-empty dg-empty--compact">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:BellSimpleSlash}}</span>
  <p class="dg-empty__title">You’re all caught up</p>
  <p class="dg-empty__body">Filing alerts and score changes will show up here.</p>
</div>`,
        },
        {
          name: "Compact, a chart",
          note: "A metric with no series for the period.",
          width: 340,
          html: String.raw`<div class="dg-empty dg-empty--compact">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:ChartLine}}</span>
  <p class="dg-empty__title">No data for this period yet</p>
  <p class="dg-empty__body">Needs your FY 2021-22 filing. Upload it to unlock this metric.</p>
</div>`,
        },
        {
          name: "Compact, not scored",
          note: "Under the unfilled score dial.",
          width: 340,
          html: String.raw`<div class="dg-empty dg-empty--compact">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:Gauge}}</span>
  <p class="dg-empty__title">Not scored yet</p>
  <p class="dg-empty__body">Upload at least one year of filings to get your score.</p>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Skeleton */
    {
      id: "skeleton",
      name: "Loading",
      summary: "Pulsing blocks in the component's own shape while data loads, so nothing jumps when it lands.",
      source: "src/components/datags/states.tsx (Skeleton, LoadingLabel) · notifications.tsx · ask-datags.tsx",
      guidelines: [
        "Draw the shape of what is coming: lines for text, a square for an icon, a pill for a badge.",
        "Size each block with an inline width and height. Change the radius only to match the real shape.",
        "Keep everything that doesn't depend on the data (titles, tabs, the KPI switcher) real and usable.",
        "dg-skeleton is shared: every data component uses it for its loading state.",
      ],
      a11y: [
        "The region gets aria-busy=\"true\" and one visually hidden role=\"status\" label (Loading notifications).",
        "Each block is aria-hidden. With reduced motion the blocks hold still.",
      ],
      stage: "surface",
      css: String.raw`.dg-skeleton {
  display: block;
  border-radius: 6px; /* no 6px radius token */
  background: var(--color-bg-disabled); /* ink at 7% */
  animation: dg-skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes dg-skeleton-pulse { 50% { opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) {
  .dg-skeleton { animation: none; }
}`,
      examples: [
        {
          name: "Block",
          html: String.raw`<span class="dg-skeleton" aria-hidden="true" style="width:160px;height:12px"></span>`,
        },
        {
          name: "Text lines",
          note: "A paragraph loading: full, nearly full, then a short last line.",
          width: 320,
          html: String.raw`<div aria-busy="true" style="display:flex;flex-direction:column;gap:8px">
  <span class="dg-sr-only" role="status">Loading Cash conversion</span>
  <span class="dg-skeleton" aria-hidden="true" style="width:100%;height:12px"></span>
  <span class="dg-skeleton" aria-hidden="true" style="width:92%;height:12px"></span>
  <span class="dg-skeleton" aria-hidden="true" style="width:60%;height:12px"></span>
</div>`,
        },
        {
          name: "List rows",
          note: "The notifications panel loading: an icon square and two lines per row.",
          width: 340,
          html: String.raw`<div aria-busy="true" style="display:flex;flex-direction:column;gap:12px;padding:10px 12px">
  <span class="dg-sr-only" role="status">Loading notifications</span>
  <div style="display:flex;gap:12px">
    <span class="dg-skeleton" aria-hidden="true" style="flex:none;width:28px;height:28px;border-radius:8px"></span>
    <div style="display:flex;flex:1;flex-direction:column;gap:6px">
      <span class="dg-skeleton" aria-hidden="true" style="width:80%;height:12px"></span>
      <span class="dg-skeleton" aria-hidden="true" style="width:60%;height:10px"></span>
    </div>
  </div>
  <div style="display:flex;gap:12px">
    <span class="dg-skeleton" aria-hidden="true" style="flex:none;width:28px;height:28px;border-radius:8px"></span>
    <div style="display:flex;flex:1;flex-direction:column;gap:6px">
      <span class="dg-skeleton" aria-hidden="true" style="width:80%;height:12px"></span>
      <span class="dg-skeleton" aria-hidden="true" style="width:60%;height:10px"></span>
    </div>
  </div>
</div>`,
        },
        {
          name: "Tile",
          note: "A summary card on Ask me: the name stays, the figure, change and Ask row load.",
          width: 260,
          html: String.raw`<div style="overflow:hidden;border-radius:var(--radius-xl);background:var(--color-category-1-bg);box-shadow:0 0 0 1px var(--color-hairline), var(--shadow-tile);font-family:var(--font-sans)">
  <div aria-busy="true" style="padding:16px 20px">
    <h3 style="margin:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13px;font-weight:500;color:var(--color-text-secondary)">Revenue &amp; Financial Health</h3>
    <span class="dg-sr-only" role="status">Loading Revenue &amp; Financial Health</span>
    <span class="dg-skeleton" aria-hidden="true" style="width:80px;height:20px;margin-top:8px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="width:112px;height:12px;margin-top:8px"></span>
  </div>
  <div style="display:flex;align-items:center;min-height:44px;padding:0 20px;border-top:1px solid var(--color-hairline);background:color-mix(in srgb, var(--color-bg-surface) 50%, transparent)">
    <span class="dg-skeleton" aria-hidden="true" style="width:128px;height:12px"></span>
  </div>
</div>`,
        },
        {
          name: "Figure and badge",
          note: "A metric's value with its status pill still loading.",
          html: String.raw`<div aria-busy="true" style="display:flex;align-items:center;gap:12px">
  <span class="dg-sr-only" role="status">Loading Margins</span>
  <span class="dg-skeleton" aria-hidden="true" style="width:56px;height:32px"></span>
  <span class="dg-skeleton" aria-hidden="true" style="width:64px;height:20px;border-radius:var(--radius-full)"></span>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Status pill */
    {
      id: "status-pill",
      name: "Status pill",
      summary: "A white pill with a dot and a word: a score band, a warning, not scored, or a plain label in violet.",
      source: "src/components/datags/primitives.tsx (Pill) · kpi/change.tsx (HealthBadge) · src/data/overview.ts (BANDS)",
      guidelines: [
        "The word carries the meaning; the colour backs it up. Healthy and Strong share green, Weak and warnings share amber.",
        "Score bands use the band's own name: Critical, Weak, Developing, Healthy, Strong.",
        "Not scored uses the hollow dot (na). Accent is for neutral labels such as KPI RFH or Verified with MCA.",
        "One pill per item. Don't stack two statuses on the same thing.",
      ],
      a11y: ["The dot is aria-hidden. Never show a dot without its word."],
      stage: "surface",
      css: String.raw`.dg-status {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-1-5);
  padding: 3px var(--space-2-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
}
.dg-status__dot { flex: none; width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }
.dg-status--critical { color: var(--color-critical); }
.dg-status--weak { color: var(--color-warning); }
.dg-status--developing { color: var(--color-developing); }
.dg-status--healthy { color: var(--color-positive); }
.dg-status--strong { color: var(--color-positive); }
.dg-status--warn { color: var(--color-warning); }
.dg-status--na { color: var(--color-neutral); }
.dg-status--na .dg-status__dot { background: transparent; box-shadow: 0 0 0 1px currentColor; }
.dg-status--accent { color: var(--color-primary); }`,
      examples: [
        {
          name: "Score bands",
          html: String.raw`<div style="display:flex;flex-wrap:wrap;gap:8px">
  <span class="dg-status dg-status--critical"><span class="dg-status__dot" aria-hidden="true"></span>Critical</span>
  <span class="dg-status dg-status--weak"><span class="dg-status__dot" aria-hidden="true"></span>Weak</span>
  <span class="dg-status dg-status--developing"><span class="dg-status__dot" aria-hidden="true"></span>Developing</span>
  <span class="dg-status dg-status--healthy"><span class="dg-status__dot" aria-hidden="true"></span>Healthy</span>
  <span class="dg-status dg-status--strong"><span class="dg-status__dot" aria-hidden="true"></span>Strong</span>
</div>`,
        },
        { name: "Critical", html: String.raw`<span class="dg-status dg-status--critical"><span class="dg-status__dot" aria-hidden="true"></span>Critical</span>` },
        { name: "Developing", note: "Retention, at 57%.", html: String.raw`<span class="dg-status dg-status--developing"><span class="dg-status__dot" aria-hidden="true"></span>Developing</span>` },
        { name: "Healthy", note: "Also used for done: Up to date, Ready.", html: String.raw`<span class="dg-status dg-status--healthy"><span class="dg-status__dot" aria-hidden="true"></span>Up to date</span>` },
        { name: "Warning", note: "Investor readiness from the pitch deck.", html: String.raw`<span class="dg-status dg-status--warn"><span class="dg-status__dot" aria-hidden="true"></span>Operational gap</span>` },
        { name: "Not scored", note: "A hollow ring, not a filled dot.", html: String.raw`<span class="dg-status dg-status--na"><span class="dg-status__dot" aria-hidden="true"></span>Not scored</span>` },
        { name: "Accent", html: String.raw`<span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>` },
        { name: "Accent, verified", html: String.raw`<span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>Verified with MCA</span>` },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Change */
    {
      id: "change",
      name: "Change",
      summary: "A figure's change against the comparison year: an arrow, the amount and vs FY 2023-24, coloured by whether it is good.",
      source: "src/components/datags/kpi/change.tsx (ChangeIndicator) · src/data/mock/kpi-api.ts",
      guidelines: [
        "Colour follows whether the change is good for this metric, not the arrow: fewer days of cash conversion is a green ▼.",
        "An observation, neither good nor bad (hiring, retention on Talent Pool), keeps a neutral ink.",
        "Use the − sign and the ▲ ▼ glyphs. Keep the unit with the figure (+35 pts, −8 days).",
        "When there is nothing to compare, say No data in grey.",
        "Large size sits beside a big figure, such as a KPI's score.",
      ],
      a11y: [
        "The glyph is aria-hidden; a visually hidden word says Up, Down or No change.",
        "Colour is never the only cue: the arrow and the sign carry direction.",
      ],
      stage: "surface",
      css: String.raw`.dg-change {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--space-1-5);
  font-family: var(--font-sans);
  line-height: 1.5;
}
.dg-change__value {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
}
.dg-change__glyph { font-size: 9px; }
.dg-change__unit { color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-change__vs { color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }

.dg-change--good .dg-change__value { color: var(--color-positive); }
.dg-change--bad .dg-change__value { color: var(--color-negative); }
.dg-change--flat .dg-change__value { color: var(--color-text-tertiary); }
.dg-change--neutral .dg-change__value { color: var(--color-text-secondary); }
.dg-change--none .dg-change__value { color: var(--color-text-tertiary); font-weight: 400; }

.dg-change--lg .dg-change__value { font-size: 16px; line-height: 24px; } /* no 16px text token */
.dg-change--lg .dg-change__glyph { font-size: var(--text-xs); }`,
      examples: [
        {
          name: "Up, good",
          note: "The Revenue & Financial Health score.",
          html: String.raw`<span class="dg-change dg-change--good">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+35 pts</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Down, good",
          note: "Cash conversion: fewer days is better, so the ▼ is green.",
          html: String.raw`<span class="dg-change dg-change--good">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−8 days</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Up, bad",
          note: "Illustrative: had Cash conversion gone the other way, the ▲ would be red.",
          html: String.raw`<span class="dg-change dg-change--bad">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+8 days</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Down, bad",
          note: "Margins.",
          html: String.raw`<span class="dg-change dg-change--bad">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−2.2 pts</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "No change",
          note: "Flat changes are grey whatever the metric.",
          html: String.raw`<span class="dg-change dg-change--flat">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">&ndash;</span><span class="dg-sr-only">No change </span>0 pts</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Observation",
          note: "Hiring velocity: more hires is neither good nor bad on its own.",
          html: String.raw`<span class="dg-change dg-change--neutral">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+3</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Observation, quiet unit",
          note: "Role coverage, as a metric's header shows it: the unit smaller and grey.",
          html: String.raw`<span class="dg-change dg-change--neutral">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−2</span>
  <span class="dg-change__unit">departments</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Large",
          note: "Beside the KPI score.",
          html: String.raw`<span class="dg-change dg-change--good dg-change--lg">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+35 pts</span>
  <span class="dg-change__vs">vs FY 2023-24</span>
</span>`,
        },
        {
          name: "Without comparison",
          note: "In a table whose header already names the year.",
          html: String.raw`<span class="dg-change dg-change--good">
  <span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+68%</span>
</span>`,
        },
        {
          name: "No data",
          note: "Customer concentration has nothing to compare yet.",
          html: String.raw`<span class="dg-change dg-change--none"><span class="dg-change__value">No data</span></span>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Tags and counts */
    {
      id: "tag",
      name: "Tags and counts",
      summary: "Small quiet labels after a name: a tab's metric count, Example, Soon, and the unread count on the bell.",
      source: "src/components/datags/metrics/kpi-tabs.tsx · nav.tsx (SoonPill) · notifications.tsx",
      guidelines: [
        "A tag adds one detail to the name before it. It is never a button.",
        "Tab counts are grey, and violet when their tab is selected (dg-tag--selected).",
        "Example (dashed) marks illustrative data. Soon marks something not built yet: dashed in the side rail, plain (dg-tag--plain) in the KPI tabs.",
        "The unread count sits on the bell's top right corner, 2px out, and disappears once the panel is opened.",
      ],
      a11y: [
        "Counts say what they count to screen readers (7 metrics). Soon adds “, coming soon”.",
        "The bell's count is aria-hidden; the bell's own label says it (Notifications, 1 new).",
      ],
      stage: "surface",
      css: String.raw`.dg-tag {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  padding: 0 var(--space-1-5);
  border-radius: var(--radius-full);
  background: rgb(var(--rgb-ink) / 0.05);
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dg-tag--selected { background: var(--color-primary-wash); color: var(--color-primary); }
.dg-tag--plain { background: transparent; }
.dg-tag--example { border: 1px dashed var(--color-border-strong); background: transparent; line-height: 16px; }
.dg-tag--example.dg-tag--selected { border: 0; background: var(--color-primary-wash); line-height: 18px; }

/* Soon, in the side rail */
.dg-tag--soon {
  padding: 1px var(--space-2);
  border: 1px dashed var(--color-border-strong);
  background: transparent;
  font-size: var(--text-2xs);
  line-height: 1.5;
  letter-spacing: 0.02em;
}

/* Unread count on the bell */
.dg-tag--count {
  min-width: 16px;
  height: 16px;
  padding: 0 var(--space-1);
  background: var(--color-warning);
  box-shadow: 0 0 0 2px var(--color-bg-surface);
  color: var(--color-on-primary); /* also the colour that reads on warning, in both themes */
  font-size: var(--text-2xs);
  line-height: 1;
}`,
      examples: [
        {
          name: "Unread count on the bell",
          stage: "glass",
          html: String.raw`<span style="position:relative;display:inline-flex">
  <button class="dg-icon-btn dg-icon-btn--glass" type="button" aria-label="Notifications, 1 new" aria-expanded="false">{{icon:Bell}}</button>
  <span class="dg-tag dg-tag--count" aria-hidden="true" style="position:absolute;top:-2px;right:-2px">1</span>
</span>`,
        },
        { name: "Count", html: String.raw`<span class="dg-tag dg-tag--count" aria-hidden="true">1</span>` },
        { name: "Tab count", html: String.raw`<span class="dg-tag">5<span class="dg-sr-only"> metrics</span></span>` },
        { name: "Tab count, selected", html: String.raw`<span class="dg-tag dg-tag--selected">7<span class="dg-sr-only"> metrics</span></span>` },
        { name: "Example", note: "A tab with illustrative data.", html: String.raw`<span class="dg-tag dg-tag--example">Example</span>` },
        { name: "Example, selected", note: "The dashes go when its tab is selected.", html: String.raw`<span class="dg-tag dg-tag--example dg-tag--selected">Example</span>` },
        { name: "Soon", note: "A KPI in the side rail that isn't live yet.", html: String.raw`<span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span>` },
        { name: "Soon, in tabs", html: String.raw`<span class="dg-tag dg-tag--plain">Soon</span>` },
        {
          name: "In the KPI tabs",
          width: 520,
          html: String.raw`<div style="display:flex;gap:28px;font:500 14px/20px var(--font-sans)">
  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--color-text)">Revenue &amp; Financial Health<span class="dg-tag dg-tag--selected">7<span class="dg-sr-only"> metrics</span></span></span>
  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--color-text-secondary)">Talent Pool<span class="dg-tag">5<span class="dg-sr-only"> metrics</span></span></span>
  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--color-text-tertiary)">Customer Growth<span class="dg-tag dg-tag--plain">Soon</span></span>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Progress */
    {
      id: "progress",
      name: "Progress bar",
      summary: "A thin violet bar on a pale track for an upload in progress, with the file name above it when there is room.",
      source: "src/components/register/upload-slot.tsx",
      guidelines: [
        "Only for work with a known end, such as adding a file. For waiting with no end, use a skeleton or thinking text.",
        "Set the bar's width inline from the same number as aria-valuenow.",
        "Show what is being added above the bar: the slot's name, then the file name, cut short with an ellipsis.",
      ],
      a11y: [
        "role=\"progressbar\" with aria-valuenow, aria-valuemin, aria-valuemax and an aria-label (Adding Pitch deck).",
        "Keep a cancel button beside it in the row.",
      ],
      stage: "surface",
      css: String.raw`.dg-progress {
  height: 4px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-bg-sunken);
}
.dg-progress__bar { height: 100%; border-radius: var(--radius-full); background: var(--color-primary); }

/* With the file name above */
.dg-progress-field { min-width: 0; font-family: var(--font-sans); line-height: 1.5; }
.dg-progress-field__label { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-progress-field__name {
  margin: 0;
  overflow: hidden;
  color: var(--color-text);
  font-size: var(--text-base);
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dg-progress-field .dg-progress { margin-top: var(--space-2); }`,
      examples: [
        {
          name: "Starting",
          width: 320,
          html: String.raw`<div class="dg-progress" role="progressbar" aria-label="Adding Pitch deck" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="dg-progress__bar" style="width:0%"></div></div>`,
        },
        {
          name: "In progress",
          width: 320,
          html: String.raw`<div class="dg-progress" role="progressbar" aria-label="Adding Pitch deck" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"><div class="dg-progress__bar" style="width:40%"></div></div>`,
        },
        {
          name: "Done",
          note: "At 100 the row turns into the added file.",
          width: 320,
          html: String.raw`<div class="dg-progress" role="progressbar" aria-label="Adding Pitch deck" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><div class="dg-progress__bar" style="width:100%"></div></div>`,
        },
        {
          name: "With file name",
          width: 320,
          html: String.raw`<div class="dg-progress-field">
  <p class="dg-progress-field__label">Pitch deck</p>
  <p class="dg-progress-field__name" title="Samparkisu_Pitch_Deck_FY26.pdf">Samparkisu_Pitch_Deck_FY26.pdf</p>
  <div class="dg-progress" role="progressbar" aria-label="Adding Pitch deck" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"><div class="dg-progress__bar" style="width:40%"></div></div>
</div>`,
        },
        {
          name: "Long file name",
          note: "The name is cut short; the full name is in the title.",
          width: 200,
          html: String.raw`<div class="dg-progress-field">
  <p class="dg-progress-field__label">MIS</p>
  <p class="dg-progress-field__name" title="Samparkisu_MIS_Nov_2026.xlsx">Samparkisu_MIS_Nov_2026.xlsx</p>
  <div class="dg-progress" role="progressbar" aria-label="Adding MIS" aria-valuemin="0" aria-valuemax="100" aria-valuenow="75"><div class="dg-progress__bar" style="width:75%"></div></div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Tooltip */
    {
      id: "tooltip",
      name: "Tooltip",
      summary: "A small black pill that names an icon-only control, beside it or above it, on hover and keyboard focus.",
      source: "src/components/datags/nav.tsx (Tooltip)",
      guidelines: [
        "For names and short facts only: Metrics, Expand sidebar. Never put an action or a link in one.",
        "To the right of rows in the collapsed side rail; above (dg-tooltip--top) when there is no room beside.",
        "Wrap the trigger and the tooltip in dg-tooltip-anchor. It opens on hover and on keyboard focus, never on a mouse click.",
        "It fades in over 150ms while sliding 4px from the trigger. Escape closes it.",
      ],
      a11y: [
        "When the tooltip repeats the trigger's aria-label, hide it (aria-hidden). When it adds a description, give it role=\"tooltip\" and point aria-describedby at it.",
        "Escape hides it without moving focus.",
      ],
      stage: "canvas",
      css: String.raw`.dg-tooltip-anchor { position: relative; display: inline-flex; vertical-align: middle; }
.dg-tooltip {
  position: absolute;
  top: 50%;
  left: calc(100% + 12px);
  z-index: 50;
  padding: var(--space-1-5) var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-action);
  box-shadow: var(--shadow-float);
  color: var(--color-on-action);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate(-4px, -50%);
  transition: opacity var(--dur-fast) ease-out, transform var(--dur-fast) ease-out, visibility 0s linear var(--dur-fast);
}
/* The arrow: an 8px square turned 45 degrees */
.dg-tooltip::before {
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
.dg-tooltip-anchor:hover > .dg-tooltip, .dg-tooltip-anchor.is-hover > .dg-tooltip,
.dg-tooltip-anchor:has(:focus-visible) > .dg-tooltip, .dg-tooltip-anchor.is-focus > .dg-tooltip {
  opacity: 1;
  visibility: visible;
  transform: translate(0, -50%);
  transition-delay: 0s;
}

/* Above the trigger */
.dg-tooltip--top { top: auto; bottom: calc(100% + 12px); left: 50%; transform: translate(-50%, 4px); }
.dg-tooltip--top::before { top: auto; bottom: -4px; left: 50%; transform: translateX(-50%) rotate(45deg); }
.dg-tooltip-anchor:hover > .dg-tooltip--top, .dg-tooltip-anchor.is-hover > .dg-tooltip--top,
.dg-tooltip-anchor:has(:focus-visible) > .dg-tooltip--top, .dg-tooltip-anchor.is-focus > .dg-tooltip--top {
  transform: translate(-50%, 0);
}

/* Escape closes it until the pointer or focus leaves */
.dg-tooltip-anchor.is-dismissed > .dg-tooltip { opacity: 0; visibility: hidden; }`,
      js: String.raw`root.querySelectorAll(".dg-tooltip-anchor").forEach((anchor) => {
  anchor.addEventListener("keydown", (e) => {
    if (e.key === "Escape") anchor.classList.add("is-dismissed");
  });
  const reset = () => anchor.classList.remove("is-dismissed");
  anchor.addEventListener("pointerleave", reset);
  anchor.addEventListener("focusout", reset);
});`,
      examples: [
        {
          name: "Right, on hover",
          pin: "is-hover",
          width: 260,
          html: String.raw`<span class="dg-tooltip-anchor">
  <button class="dg-icon-btn" type="button" aria-label="Expand sidebar">{{icon:SidebarSimple}}</button>
  <span class="dg-tooltip" aria-hidden="true">Expand sidebar</span>
</span>`,
        },
        {
          name: "Right, on keyboard focus",
          pin: "is-focus",
          note: "Opens on :focus-visible only, so a mouse click doesn't leave it open.",
          width: 260,
          html: String.raw`<span class="dg-tooltip-anchor">
  <button class="dg-icon-btn" type="button" aria-label="Log out">{{icon:SignOut}}</button>
  <span class="dg-tooltip" aria-hidden="true">Log out</span>
</span>`,
        },
        {
          name: "Closed",
          note: "Hover or tab to the button to open it.",
          width: 260,
          html: String.raw`<span class="dg-tooltip-anchor">
  <button class="dg-icon-btn" type="button" aria-label="Expand sidebar">{{icon:SidebarSimple}}</button>
  <span class="dg-tooltip" aria-hidden="true">Expand sidebar</span>
</span>`,
        },
        {
          name: "On the glass rail",
          pin: "is-hover",
          stage: "glass",
          width: 260,
          html: String.raw`<span class="dg-tooltip-anchor">
  <a class="dg-icon-btn dg-icon-btn--glass" href="/metrics" aria-label="Metrics">{{icon:Angle}}</a>
  <span class="dg-tooltip" aria-hidden="true">Metrics</span>
</span>`,
        },
        {
          name: "Above, as a description",
          pin: "is-hover",
          note: "Adds meaning the trigger doesn't have, so it is role=\"tooltip\".",
          width: 260,
          html: String.raw`<span class="dg-tooltip-anchor">
  <button class="dg-text-btn" type="button" aria-describedby="dg-tip-filed">Filed</button>
  <span class="dg-tooltip dg-tooltip--top" id="dg-tip-filed" role="tooltip">From statutory filings</span>
</span>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Small notes */
    {
      id: "note",
      name: "Small notes",
      summary: "Quiet grey lines under a form: what can't be changed later, how long something takes, and the dashed demo hint.",
      source: "src/components/register/fields.tsx (LockNote, DemoHint) · steps-setup.tsx · steps-verify.tsx",
      guidelines: [
        "The lock note warns before a choice that can't be undone. Put it right under that choice.",
        "Without an icon, the same line is a status under the primary button (Takes a few minutes).",
        "The demo hint (dg-note--demo) says honestly that data is mocked, with a one-click fill as an inline link.",
        "One note per spot. If it needs a title, it is a notice.",
      ],
      a11y: [
        "The lock icon is aria-hidden; the sentence says what is locked.",
        "A status line that changes gets aria-live=\"polite\".",
      ],
      stage: "surface",
      css: String.raw`.dg-note {
  display: flex;
  align-items: flex-start;
  gap: var(--space-1-5);
  margin: 0;
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: 12.5px;
  line-height: 1.375;
}
.dg-note > .dg-icon { width: 14px; height: 14px; margin-top: 1px; }

/* Demo hint: a dashed box */
.dg-note--demo {
  display: block;
  padding: var(--space-2) var(--space-3);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
}
/* The inline link inside is often a button */
.dg-note--demo .dg-link { padding: 0; border: 0; background: none; font-family: inherit; cursor: pointer; }`,
      examples: [
        {
          name: "Lock note",
          note: "Under the business type choice.",
          width: 400,
          html: String.raw`<p class="dg-note">{{icon:LockSimple}}You can’t change this after your first assessment.</p>`,
        },
        {
          name: "Lock note, documents",
          width: 400,
          html: String.raw`<p class="dg-note">{{icon:LockSimple}}Used only for your assessment. Replace them any time in Company.</p>`,
        },
        {
          name: "Status line",
          note: "Under Start my first assessment; it says what is missing until the step can be completed.",
          width: 400,
          html: String.raw`<p class="dg-note" id="docs-status" aria-live="polite">Takes a few minutes. We’ll email you when it’s ready.</p>`,
        },
        {
          name: "Demo hint",
          width: 400,
          html: String.raw`<p class="dg-note dg-note--demo">No backend yet: any 6 digits work, and 000000 shows a wrong code.</p>`,
        },
        {
          name: "Demo hint with a fill",
          width: 400,
          html: String.raw`<p class="dg-note dg-note--demo">No backend yet: files stay in your browser. <button class="dg-link dg-link--inline" type="button">Use sample files</button></p>`,
        },
        {
          name: "Demo hint, longer",
          width: 400,
          html: String.raw`<p class="dg-note dg-note--demo">No backend yet. <button class="dg-link dg-link--inline" type="button">Use the demo CIN</button>, or try U00000KA2020PTC000001 to see what happens when MCA doesn’t respond.</p>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Thinking text */
    {
      id: "thinking",
      name: "Thinking text",
      summary: "Grey text with a light band sweeping across it while Datags works out an answer or a chart loads.",
      source: "src/components/kokonutui/ai-text-loading.tsx · src/components/shimmering-text.tsx · ask-datags.tsx",
      guidelines: [
        "Say what is happening in the person's terms, such as Reading your filings… or Comparing with peers…",
        "Two or three lines at most, swapped every 1.1 seconds (data-lines, split by |). A single line doesn't cycle.",
        "Pause the sweep (dg-thinking--paused) when it scrolls out of view. With reduced motion the text holds still.",
        "For data with a known shape, a skeleton is better. Thinking text is for answers and charts in progress.",
      ],
      a11y: [
        "role=\"status\" with one steady, visually hidden label (Flowmate is answering); the changing words are aria-hidden.",
        "When the text itself is the status, as over a chart, leave it visible to screen readers.",
      ],
      stage: "surface",
      css: String.raw`.dg-thinking {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  margin: 0;
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  line-height: 20px;
}
.dg-thinking__text {
  display: inline-block;
  white-space: nowrap;
  background-image: linear-gradient(90deg, var(--color-text-tertiary) 0%, var(--color-text-tertiary) 40%, var(--color-text) 50%, var(--color-text-tertiary) 60%, var(--color-text-tertiary) 100%);
  background-size: 300% 100%;
  background-repeat: no-repeat;
  background-position: 0% 0;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: dg-thinking-sweep 2.1s ease-in-out infinite, dg-thinking-in 280ms var(--ease-out);
}
/* 1.5s sweep, left to right, then a 0.6s rest */
@keyframes dg-thinking-sweep {
  0% { background-position: 100% 0; }
  71.4%, 100% { background-position: 0% 0; }
}
@keyframes dg-thinking-in { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } }

.dg-thinking--paused .dg-thinking__text { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .dg-thinking__text { animation: none; background: none; color: var(--color-text-tertiary); -webkit-text-fill-color: currentColor; }
}`,
      js: String.raw`root.querySelectorAll(".dg-thinking[data-lines]").forEach((el) => {
  const lines = el.dataset.lines.split("|");
  if (lines.length < 2) return;
  let i = 0;
  const timer = setInterval(() => {
    const current = el.querySelector(".dg-thinking__text");
    if (!current || !el.isConnected) return clearInterval(timer);
    if (el.classList.contains("dg-thinking--paused")) return;
    i = (i + 1) % lines.length;
    // A fresh node replays the entrance and restarts the sweep.
    const next = current.cloneNode(false);
    next.textContent = lines[i];
    current.replaceWith(next);
  }, Number(el.dataset.interval) || 1100);
});`,
      examples: [
        {
          name: "Answering",
          note: "Cycles through three lines while an answer loads.",
          width: 320,
          html: String.raw`<p class="dg-thinking" role="status" data-lines="Reading your filings…|Checking the metrics…|Comparing with peers…">
  <span class="dg-sr-only">Flowmate is answering</span>
  <span class="dg-thinking__text" aria-hidden="true">Reading your filings…</span>
</p>`,
        },
        {
          name: "One line",
          width: 320,
          html: String.raw`<p class="dg-thinking" role="status">
  <span class="dg-sr-only">Flowmate is answering</span>
  <span class="dg-thinking__text" aria-hidden="true">Reading your filings…</span>
</p>`,
        },
        {
          name: "Over a chart",
          note: "Centred on the chart ground while its line draws in.",
          width: 320,
          html: String.raw`<div style="display:grid;place-items:center;height:120px;border-radius:var(--radius-xl);background:var(--color-bg-chart)">
  <p class="dg-thinking" role="status"><span class="dg-thinking__text">Loading</span></p>
</div>`,
        },
        {
          name: "Paused",
          note: "Out of view, or with reduced motion: plain grey text.",
          width: 320,
          html: String.raw`<p class="dg-thinking dg-thinking--paused" role="status">
  <span class="dg-sr-only">Flowmate is answering</span>
  <span class="dg-thinking__text" aria-hidden="true">Checking the metrics…</span>
</p>`,
        },
        {
          name: "In a chat answer",
          width: 380,
          html: String.raw`<div style="max-width:92%;padding:12px 16px;border:1px solid var(--color-border);border-radius:20px 20px 20px 6px;background:var(--color-bg-surface)">
  <p class="dg-thinking" role="status" data-lines="Reading your filings…|Checking the metrics…|Comparing with peers…">
    <span class="dg-sr-only">Flowmate is answering</span>
    <span class="dg-thinking__text" aria-hidden="true">Reading your filings…</span>
  </p>
</div>`,
        },
      ],
    },
  ],
};
