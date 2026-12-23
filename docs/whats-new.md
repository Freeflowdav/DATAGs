# DATAGs web app: what's new

23 December 2026

**In short:** The app has a dark theme, a new logo, a guide called Dot and a new first-assessment animation. It is easier to read, easier to use with a keyboard or screen reader, and clearer about what it knows and what is missing. Figma and the component library match it, in light and dark.

**Status:** Everything here is on the `main` branch and ready to review. Two floating switches stay in for reviews and demos:

- **Review changes** (bottom right) shows sections 1 to 7 on or off, so old and new can be compared side by side. The logo, the tab icon and the theme do not change with it
- **Analysis** (bottom left on wide screens, top right on smaller ones) plays the first-assessment animation again. It shows on Ask me while Review changes is on

## 1. New things that did not exist before

- **Help page**, with common questions and a contact section
- **"How it's worked out" panel** on both KPI pages, inside Score breakdown. The link was there before but went nowhere
- **"View as table"** on the charts on the KPI and Metrics pages
- **Report summary**: both findings, three key figures and where to start, on one screen
- **"Print or save as PDF"** for the report, with collapsed sections included
- **Upload slot for the FY 2021-22 MCA filing**, so the filing we could not read can be replaced
- **"Sample data" label** in the top bar of every page
- **"New chat" button** in Ask me
- **Review changes switch**, for comparing old and new
- **Dot, a guide character** (an orb with two eyes, turning layers and a pixel orbit in the portal's violet and rose), who greets people on Ask me and offers a short tour of the score cards, the chat box, the KPIs and the Company page. It can be skipped, and replayed from Dot or the profile menu
- **First assessment screen**: pixels stream into the card from eight directions. They build a globe while filings are fetched, then a bar graph while they are analysed, then collapse into Dot, who says "Your assessment is ready". Ask me then opens by itself after about three seconds, with a grey outline of the page showing while it loads
- **Tour card with Dot built in**: Dot sits half in and half out of the card, and the card's edge wraps around it
- **Welcome overlay** on the first visit to Ask me: the page goes grey, and Dot asks whether to show the person around or not now
- **A note on the first register screen** saying what to have ready before starting

## 2. Ask me (the chat)

- The three cards now sum up the whole company: Revenue & Financial Health, Talent Pool and Compliance. Compliance has no score yet, so its card shows which annual filing is due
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

- **First assessment:** fine particles arrive from eight directions and build a globe, then a bar graph, then Dot. Each stage takes about six seconds. A violet and rose shadow keeps moving behind the card, over a very faint layer of characters
- **Dot** blinks, looks around and waves. The pixel ring turns only when Dot is full size and centred. On the first visit Dot floats from the greeting to the middle of the screen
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
- **New section, "Dot and Ask me":** Dot, Dot's welcome, summary card (up, down, filing due, loading), theme switch and floating switch
- New logo in both themes, at the app's sizes

## 12. Released earlier, on 18 December

These are already in the shared code and are not behind the switch.

- New button style from the Figma component, with all its states
- Better readability: line spacing, larger small text and a clear keyboard focus ring
- Metrics page rework, with search across every KPI
- Calmer surfaces and 12px corners on the main panels
- Component library updated to match

## What to know before a demo

- All company figures are sample data
- The line under the greeting and the Compliance card are fixed sample text. Two backend routes are proposed for them: `/api/highlights` and `/api/compliance`
- Filing checks and uploads are simulated. They are not connected to MCA, and uploads reset on reload
- The scoring method in "How it's worked out" and the support email are placeholders marked "to be confirmed"

## Testing

- An automated accessibility scan found no issues on the pages tested, in light and dark. This includes the finished visual clean-up
- Pages fit phone, tablet and desktop widths without sideways scrolling
- Still needed: screen reader testing with a person, real phones, 200% zoom, and printing from Safari and Firefox

## Not included yet

- Figma holds still pictures of the animations. The moving versions are in the app
- The first assessment entry in the component library still shows the version from before the animation
- Talent Pool measures, Growth on track and Customer concentration have no source label, because they are sample data, have no value yet, or are not in MCA filings
