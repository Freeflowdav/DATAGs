# DATAGs web app: what's new

28 December 2026

**In short:** The app has a dark theme, a new logo, a guide called Flowmate and a new first-assessment animation. It is easier to read, easier to use with a keyboard or screen reader, and clearer about what it knows and what is missing. Figma and the component library match it, in light and dark.

**Status:** Everything here is on the `main` branch. The new design is now the only one: the Review changes switch and the old screens behind it were removed on 28 December. One floating switch stays in for demos:

- **Analysis** (bottom left on wide screens, top right on smaller ones) plays the first-assessment animation again. It shows on Ask me

## 1. New things that did not exist before

- **Assessment history page**: every run, with its status, whether it was event-driven or scheduled, what triggered it, the KPI or measure recalculated, the result and the change since the previous run. Failed runs say why and what to do next. Measures that need something from the founder sit in one bar above the scores, which opens over the page. Three dropdowns filter the runs by KPI, by what started them and by status, and show how many runs each choice leaves. Full reassessment is marked "Soon" and has no button
- **Help page**, with common questions and a contact section
- **"How it's worked out" panel** on both KPI pages, inside Score breakdown. The link was there before but went nowhere
- **"View as table"** on the charts on the KPI and Metrics pages
- **Report summary**: both findings, three key figures and where to start, on one screen
- **"Print or save as PDF"** for the report, with collapsed sections included
- **Upload slot for the FY 2021-22 MCA filing**, so the filing we could not read can be replaced
- **"Sample data" label** in the top bar of every page
- **"New chat" button** in Ask me
- **Flowmate, a guide character** (an orb with two eyes, turning layers and a pixel orbit in the portal's violet and rose), who greets people on Ask me and offers a tour. It can be skipped, and replayed from Flowmate or the profile menu
- **First assessment screen**: pixels stream into the card from eight directions. They build a globe while filings are fetched, then stop coming. The globe unrolls and its own pixels become a bar graph while the filings are analysed, then collapse into Flowmate, who says "Your assessment is ready". Ask me then opens by itself after about three seconds, with a grey outline of the page showing while it loads
- **Compliance KPI, with sample data**: two scored measures, each explained by two metrics. Statutory filings covers Filings up to date and Filed on time; Governance covers Board meetings and Governance records (who attended). Each measure is one card, and its details open in a window with a tab for each metric. Each filing shows its deadline and how late it was, and overdue ones are flagged in red. Each form is listed once, with its years under it. Under Filed on time, each form has a graph of how many days before or after the deadline it was filed. Board meetings has a switch between Dates, which opens first, and Heat map. Both show the four quarters of each calendar year, who came, how many days apart the two meetings were, and the earliest date that would have been far enough apart. Filings that don't apply, aren't due or couldn't be checked say so. A missing annual return counts as overdue and leaves Governance unscored. It is in the sidebar, Switch KPI, Metrics, Assessment history and Ask me
- **Tests**: `npm test` checks the Compliance rules and what the screens say
- **Colour on Metrics**: the KPI card and every measure card have the same faint purple tint as the KPI pages, with purple icons. Chart colours are unchanged
- **Tour of every page**: 18 stops across Ask me, both KPI pages, Metrics, Assessment history, Company and Report. Each stop says what the page does and what to pay attention to. A progress bar jumps between pages
- **Tour card with Flowmate built in**: Flowmate sits half in and half out of the card, and the card's edge wraps around it
- **Welcome overlay** on the first visit to Ask me: the page goes grey, and Flowmate asks whether to show the person around or not now
- **A note on the first register screen** saying what to have ready before starting

## 2. Ask me (the chat)

- The three cards now sum up the whole company: Revenue & Financial Health, Talent Pool and Compliance. All three show a score; the Compliance one is a sample
- The line under the greeting covers the whole company: good news in green, and what needs attention in amber. The wording is a placeholder until the backend can pick the biggest mover or most significant event
- Suggested questions send with one click
- When it can't answer, it says what is missing and links to the right page or upload
- The conversation stays when you change page or reload, until the tab is closed
- Score cards and suggestions fold away once a chat starts
- The model menu is gone, because it had only one option

## 3. Navigation and KPI pages

- The sidebar opens on hover when collapsed, and its toggle sits at the top beside the logo
- The signed-in person, with the company logo, name and role, sits at the bottom. Their menu holds the theme, help and log out
- Collapsed names no longer pop up beside each icon
- The toggle keeps the sidebar open, and the choice is remembered
- The sidebar is solid, so page text no longer shows through it
- The Switch KPI menu is no longer cut off
- One "5 more coming" line replaces five "Soon" items
- The date is plain text until date ranges work
- The Metrics page is now for finding a measure: rows start closed, and scores live on the KPI page only

## 4. Filings, uploads and notifications

- Checking for filings shows a clear result: checking, new filing found, nothing new, or failed
- "Last checked" updates only after a check that worked
- Uploads show each step: uploading, reading, used in score, or couldn't read, with the reason and what to do next
- A notification you have seen stays under "To fix" until the problem is solved

## 5. Report

- Sections open and close, and links to a closed section open it
- "How you compare" links to the quarter-by-quarter detail
- The "Your deck's claims" button no longer covers content

## 6. Accessibility

- A "Skip to main content" link for keyboard users
- Every chart on the KPI and Metrics pages has a written description of its trend and takeaway
- Screen readers announce chat replies
- Score band colours are stronger, and Critical now stands out
- Headings are in order, and text links are easier to tap
- Assessments show as cards on phones instead of a cut-off table
- Numbers no longer roll or count up, and the app follows the reduced-motion setting

## 7. Visual clean-up

- **Talent Pool colour**: a soft rose and peach wash in the header, and one quiet colour for each group of measures. The layout is the same
- Charts have a value scale, and are taller on phones
- "Filed" or "Inferred" labels show where a figure comes from on the Revenue & Financial Health and Metrics pages
- Fewer boxes inside boxes
- Plainer backgrounds: the pattern stays on Ask me only, the orb is smaller, and glows and sparkle dots are gone
- Buttons, filters, status labels and tags each have their own look
- One violet for things you can press, another for chart data
- Larger text: 14px for reading, 12px minimum

## 8. Logo, theme and loading

- **Dark theme** on every screen after sign-in, with light, dark and match-the-system choices in the sidebar. Light is the default. Register stays light
- **New logo** in the sidebar and top bar, with a light-ink version for the dark theme. It is 40 px tall in the sidebar and 32 px in the top bar
- **Mark only** when the sidebar is collapsed, lined up with the profile picture
- **New browser tab icon**, one for light and one for dark browsers, and an icon for phone home screens
- **Skeleton of Ask me** while it loads, in the same shapes and places as the page, instead of a loading screen

## 9. Motion

- **First assessment:** fine particles arrive from eight directions and build a globe, then stop. The globe turns with a faint band of light, unrolls, and the same particles become a bar graph, then Flowmate. Each stage takes about six seconds. A violet and rose shadow keeps moving behind the card, over a very faint layer of characters
- **Flowmate** blinks, looks around and waves. The pixel ring turns only when Flowmate is full size and centred. On the first visit Flowmate floats from the greeting to the middle of the screen
- **Tour card** moves to each thing it describes, with Skip, Back and Next, the arrow keys, or Escape
- With reduced motion turned on, stages swap without moving

## 10. Figma

- **App screens · Dec 2026**, a new page: 36 screens in 7 groups, light and dark side by side, at desktop and phone sizes. Register is light only. The three stages of the first assessment are laid out with notes on timing
- **Colour variables** have a Light and a Dark mode, with 17 new colour roles
- **Design system** page: every board has a dark copy
- **New board, "Ask me, Dot and switches":** logo, tab icon, Dot, floating switch, theme switch, summary card, Dot's welcome, tour card and first assessment card
- The new logo replaces the old one in the portal flow

## 11. Component library

- **Dark theme for all components.** Colours come from tokens, so nothing else changes: put `class="dark"` on the page
- **Light and Dark buttons** in the library switch every preview. Each colour lists its light and dark value
- **New section, "Flowmate and Ask me":** Flowmate, Flowmate's welcome, summary card (up, down, filing due, loading), theme switch and floating switch
- New logo in both themes, at the app's sizes
- **First assessment and login animations** play in the library as they do in the app, from one script other pages can use, `datags-motion.js`. The analysis animation is also there on its own, under Flowmate and Ask me, with a control for each stage

## 12. Released earlier, on 18 December

These are already in the shared code.

- New button style from the Figma component, with all its states
- Better readability: line spacing, larger small text and a clear keyboard focus ring
- Metrics page rework, with search across every KPI
- Calmer surfaces and 12px corners on the main panels
- Component library updated to match

## What to know before a demo

- All company figures are sample data
- The line under the greeting is fixed sample text, and so are the Compliance figures. Two backend routes are proposed: `/api/highlights`, and `/api/compliance` for the annual filings that are due. Compliance’s weights and scoring method are placeholders in `src/config/compliance-scoring.ts` until the real ones are agreed
- Compliance still needs decisions: whether loans and charges use DPT-3 or CHG-1, how the calendar-year meeting rule lines up with annual returns that run April to March, and a legal check of every filing rule
- The runs on Assessment history are sample data. How often scheduled runs happen, and which events start one, still need confirming with the backend team
- Filing checks and uploads are simulated. They are not connected to MCA, and uploads reset on reload
- The scoring method in "How it's worked out" and the support email are placeholders marked "to be confirmed"

## Testing

- An automated accessibility scan found no issues on the pages tested, in light and dark. This includes the finished visual clean-up
- Pages fit phone, tablet and desktop widths without sideways scrolling
- Still needed: screen reader testing with a person, real phones, 200% zoom, and printing from Safari and Firefox

## Not included yet

- Figma holds still pictures of the animations. The moving versions are in the app
- Talent Pool measures, Growth on track and Customer concentration have no source label, because they are sample data, have no value yet, or are not in MCA filings
