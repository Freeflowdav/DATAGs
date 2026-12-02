# DATAGS design system builder (local Figma plugin)

Finishes the DATAGS design system in the **DATAGs** Figma file (page *Playground*, Section 5) without the Figma MCP, so the Starter-plan call limit doesn't apply.

## Run it (Figma desktop app)

1. Open the DATAGs file in the **Figma desktop app** (development plugins don't run in the browser).
2. Menu → **Plugins → Development → Import plugin from manifest…** and pick `manifest.json` in this folder.
3. Menu → **Plugins → Development → DATAGS design system builder → 1. Fix components**.
   A toast says how many changes it made.
4. Menu → **Plugins → Development → DATAGS design system builder → 2. Build documentation board**.
   The viewport jumps to the new board, to the right of *Components / Library*.

Both commands are safe to re-run; they skip anything already done. If a step fails, the toast says why (for example, a missing node), and nothing after that point runs.

You need edit access to the file (the same access the earlier MCP edits used).

## What each command does

**1. Fix components**
- Draws the focus ring as a real outline layer (2px `border/focus`, 2px gap) on Button and Suggestion chip, and a 3px `violet/100` halo on the focused Text field. The earlier shadow-based rings were cropped in exports.
- Restores each variant's own text that the text-property binding reset: the error message on Text field / Error, the typed values on Focus and Filled, and the tone names on every Status badge.
- Puts the Pressed button label back to 13px.
- Clears the white fills behind the component blocks.

**2. Build documentation board** (*Components / Documentation*)
- One card per component with every state as an instance of the main component, numbered.
- Numbered notes under each card: when the state appears, which tokens it uses, and behaviour/accessibility (focus-visible, aria-invalid, aria-busy…).
- An anatomy diagram of the Text field error state, with lettered call-outs (border, fill, icon, message).
- Usage rules per component.
