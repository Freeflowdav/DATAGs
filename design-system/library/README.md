# DATAGs component library

The source of the engineers' portal: every DATAGs component as plain HTML and CSS, with all of its states,
ready to copy. The portal is one self-contained page built from this folder.

```
design-system/library/
  tokens.css               semantic tokens (colour, type, space, radius, elevation, motion) + 3 shared helpers
  components/<category>.mjs one file per category; each exports the category and its components
  portal.template.html     the portal's shell (navigation, search, previews, copy buttons)
  build.mjs                builds the portal and the drop-in stylesheet
  dist/datags.css          GENERATED: tokens + every component's CSS, for engineers to drop in
design-system/components.html   GENERATED: the portal, one file, works offline
```

## Build

```bash
node design-system/library/build.mjs          # check every component, then write the portal and dist/datags.css
node design-system/library/build.mjs --check  # check only
```

## Adding or changing a component

1. Find its category file in `components/` (or add a new `<category>.mjs` and list it in `build.mjs`).
2. Add an entry to `components`, following the shape below. Read the app's source for exact values.
3. Run the build. It refuses a component that breaks a rule below and says which one.

```js
{
  id: "button",                     // kebab-case, unique across the library
  name: "Button",
  summary: "One sentence on what it is for.",
  source: "src/components/datags/primitives.tsx",   // where it lives in the app
  guidelines: ["When to use it", "What not to do"],  // 2 to 5 short lines
  a11y: ["What the markup must keep"],               // 1 to 3 short lines
  stage: "canvas",                  // preview ground: canvas | surface | glass
  css: String.raw`.dg-button { ... }`,
  js: String.raw`...`,              // optional: vanilla JS, statements that act on elements inside \`root\`
  examples: [                       // one per variant and per state, errors included
    { name: "Default", html: String.raw`<button class="dg-btn dg-btn--primary" type="button">Continue</button>` },
    { name: "Hover", pin: "is-hover", html: "..." },   // pin: class added to the first element in the preview only
    { name: "Error", note: "Shown when...", html: "..." },
    { name: "In a form", width: 360, html: "..." },      // width: the preview box's width in px, when it matters
  ],
}
```

## What the portal shows for each component

The same sections as the side-nav handoff (`design-system/side-nav.html`): States (live previews, with Copy HTML),
Specs, Palette, Gradients and effects, Icons, Tokens it uses, and Code. Specs, Palette, Effects and Tokens are read
from the component's CSS when the page opens, so write the CSS with tokens and they stay right. Copy standalone CSS
gives the component, anything it composes, the shared helpers and only the tokens it uses.

## Rules

- **Tokens only.** Colours, shadows, radii, fonts and durations come from `var(--…)` in `tokens.css`.
  A raw value is allowed only for one-off geometry (a 3px bar, a 52px box).
- **Prefix every class with `dg-`.** Blocks `dg-name`, parts `dg-name__part`, variants `dg-name--variant`,
  states as real attributes first (`disabled`, `aria-invalid="true"`, `aria-current="page"`, `aria-expanded`,
  `aria-busy="true"`, `aria-selected`) and `is-…` classes only where no attribute fits.
- **Pinnable states.** Every `:hover`, `:focus-visible` and `:active` rule also matches `.is-hover`, `.is-focus`
  and `.is-active`, so the portal can show the state and static mocks can use it:
  `.dg-btn:hover, .dg-btn.is-hover { … }`.
- **Icons** are Phosphor. Write `{{icon:Name}}` for the regular weight or `{{icon:Name:fill}}`; the build inlines
  the SVG as `<svg class="dg-icon" viewBox="0 0 256 256" aria-hidden="true">`. Size icons in the component CSS.
- **Dark theme.** `tokens.css` holds the light values in `:root` and the dark ones under `.dark, [data-theme="dark"]`.
  Put `class="dark"` on `<html>`; components never change. A new token that differs in dark needs a value in both.
  For a tint of ink write `rgb(var(--rgb-ink) / 0.06)`, never `rgb(18 17 24 / 0.06)`, so it turns light in dark.
  The portal's Light and Dark buttons switch every preview.
- **Logo.** Two pictures, one per theme: `<img class="dg-on-light" src="{{logo}}" …>` and
  `<img class="dg-on-dark" src="{{logo-dark}}" …>`, both `width="118" height="32"` (1428 × 386). Copied HTML points at
  `datags-logo.png` and `datags-logo-dark.png` in `src/assets`; the portal shows the real ones.
- **Pages.** `pages.mjs` lists the components each page of the app uses. It fills the Pages dropdowns in the menu and on
  Getting started. Update a page's list when the page changes; the build fails on a component that doesn't exist.
- **KPI directory.** `components/kpis.mjs` has one component per live KPI, with a card for each of its submetrics, in the
  app's New look. Its `unit: "cards"` makes the portal count cards, not states. A new KPI gets its own entry there.
- **Images.** Write `{{asset:register-haze.webp}}` for any file in `src/assets` (or in this folder, as `dot.png` is). Copied HTML points at the file
  name; the portal shows the real image.
- **Publishing.** The build also writes `public/library/index.html` and `datags.css`. Vite copies `public/` into
  the site, so once that copy is committed and deployed, the library is at `/library/` on the app's own address.
  Netlify serves real files before the single-page redirect, so `/library/` never falls through to the app.
- **Animations.** `motion/index.tsx` bundles the app's own login story and first assessment into `datags-motion.js`, so
  the library plays the same code as the app. A component that needs it sets `motion: true`; its page then offers the
  file to download, and the deployed site serves it at `/library/datags-motion.js`. A normal build picks up any change
  made in the app.
- **Login story stills.** The four chapters shown as stills, and to pages without the script, are the app's SVG in
  `components/login-story.frames.mjs`. After the story changes, run
  `node design-system/library/capture-login-story.mjs http://localhost:<port>/register` with the dev server up, then build.
- **Composing.** Examples may use another component's classes (a header uses the copy chip and icon button);
  say so in that component's guidelines.
- **States.** Show every state the app has: default, hover, focus, active or selected, disabled, loading,
  empty, error, success. Errors use `--color-negative` with an icon and words, never colour alone.
- **Copy** reads like a person wrote it, in DATAGs' own words (SAMPARKISU PRIVATE LIMITED, Revenue & Financial
  Health, Burn, Cash conversion). No em or en dashes in prose.
- **Colour rules from the app:** no shades of one colour to tell categories apart; coral (`--color-secondary`)
  only for targets, goals, losses and overshoot; no checkbox-looking marks in legends.
- **Accessibility:** 44px targets for primary controls, visible focus, labels on icon-only buttons, `role="alert"`
  on errors, and `prefers-reduced-motion` respected (tokens.css stops `dg-` animations).
