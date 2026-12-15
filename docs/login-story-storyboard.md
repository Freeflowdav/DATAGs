# Registration story: storyboard

The motion graphic on the left 60% of the registration screen. In about 10 seconds it shows how Datags scores a startup
and how acting on its advice lifts the score. The form on the right is unchanged.

Built in `src/components/register/login-story.tsx`, in three layers, back to front:

1. **Background:** a purple haze (`register-haze.webp`) filling the left panel, centred.
2. **Interaction:** the dotted field, which lifts under the pointer.
3. **Motion graphics:** the story itself, centred vertically in the panel.

- **Length:** 11.7 s, then loops.
- **Graphics first.** One caption line per step and a handful of short labels. Everything else is shapes, gauges and
  motion.
- **One set of cards.** Step 2's three startup profiles sit on see-through glass cards. Nothing else sits in a box or
  panel: every other element is drawn straight onto the glow.
- **Caption:** a single white line at the top left, with a four-part white progress bar above it. It changes with
  each step. A soft shade in the haze's own deep violet (#3C14BE) evens out the haze's pale corner behind it, and the
  dots clear out there, so the caption reads at 6.5:1 or better.
- **Narrow screens (under 1024px):** the story sits under the logo and above the form, between 320px and 520px tall
  (half the screen height). It shows on the first step only, so later steps aren't pushed down the page. When the
  panel is under 600px tall, the stage crops its empty sky and floor (view box y -20 to 560 instead of -100 to 640),
  so the story draws larger, and the caption gets tighter padding and 15px type.

## The mark and the pills

The DATAGs logo mark sits in the middle: its 5 × 5 grid of dots, shrinking to the right, inside four corner brackets.
The dots are white. The brackets are a lighter tint of the logo's blue (#8E9BFF instead of #2F00FF) so they read on
the haze. The mark is redrawn in code from measurements of the logo file, so it stays sharp at any size.

Thirteen KPI pills are scattered around it at random-looking spots, each drifting slowly on its own. They're placed by
hand so they never cover each other or anything step 4 adds.

- **Eight pills are blurred.** They stand for KPIs still to come, so they carry no text.
- **Five pills are sharp:** sub-metrics of the two KPIs that are live today, Revenue & Financial Health and Talent
  Pool. Each shows one healthy measure. The KPI's own
  name doesn't appear. In step 1 they are solid frosted white with indigo text and a deeper green gauge (#12B76A).
  When they come back dimmed in step 4 they are translucent outlines with white text.

| Pill | KPI it belongs to | Reading | Gauge |
|---|---|---|---|
| Adjusted revenue | Revenue & Financial Health | $2.4M | 78% full, green |
| Hiring velocity | Talent Pool | 8/yr | 66% full, green |
| Margins | Revenue & Financial Health | 65.3% | 91% full, green |
| Founder conviction | Talent Pool | 82 | 82% full, green |
| Cash conversion | Revenue & Financial Health | 41 days | 60% full, green |

The weak measure in step 4 also comes from Talent Pool:

| Pill | Before | After the fix |
|---|---|---|
| Expert density | 28, orange | 64, green |

## Timeline

| Time | Step | What's on screen | Caption (placeholder) |
|---|---|---|---|
| 0.0 – 2.6 s | 1. Read | The mark builds in: its brackets slide in from the corners, then its dots pop in column by column. The pills fly out of it, blurred, to their spots. From 0.75 s the five live pills come into focus one by one, 0.15 s apart, alternating between the two KPIs (Adjusted revenue, Hiring velocity, Margins, Founder conviction, Cash conversion), and each one's green gauge fills. Small dots stream from every pill back into the mark, and at 1.3 s a light runs across its dots, left to right, as it reads them. | We read every measure in your filings and your team |
| 2.6 – 5.6 s | 2. Compare | The pills shrink and fade while the mark swells and fades into a rotating 3D sphere of lit glass: the cohort of similar startups inside it. The glass has a blue core, a bright fresnel edge, a reeded (fluted) texture and fine grain on its lit side, a soft caustic at the bottom, a blue bloom round it, and a rim and specular highlight over the cohort. Front points are white with a soft glow; points behind the glass's middle are pale blue. Smaller dust points fill the glass's inside so it reads full; they fade out as the sphere flattens, so only the 84 cohort points form step 3's ring. A glowing blue diamond labelled "You" sits inside. Three startups from round the world pop up on glass cards round the sphere, each tied by a thin line to its point. Then lines draw from "You" to its six nearest peers, and "You" pings twice. | We compare you with similar startups worldwide to see where you stand |
| 5.6 – 6.8 s | 3. Score | The sphere flattens. Its points slide onto a ring and fade, the ring fills to 72%, and the number counts up from 0 to 72 with "out of 100" under it. | It all comes down to one score |
| 6.8 – 11.3 s | 4. Improve | The ring shrinks to the centre and the pills come back around it, dimmed. A weak measure slides out of the Hiring velocity pill, orange, and the fix appears under it. A pointer ticks the fix, a large green check bursts open, and the gain flows through the measure into the score. | Do what your report suggests, and watch your score rise |
| 11.3 – 11.7 s | Loop | Everything fades out. | (unchanged) |

### Step 2 beats (seconds into the step)

The sphere turns at 0.32 radians a second and starts from the same angle every loop, so "You" and the profiles'
points take the same path each time.

| Beat | What happens |
|---|---|
| 0.1 – 0.9 | The sphere grows out of the mark. "You" fades in from 0.35. |
| 0.55, 0.9, 1.25 | The three profile cards pop up one by one: Kestrel Learn (top left), Shiksha Loop (right), Nuvola Tutors (bottom left). Each grows out of the side that faces its point. |
| card + 0.22 | A thin white line draws from the card to its startup's point on the sphere, and a ring lands on the point. The line follows the point as the sphere turns. |
| 1.6 – 2.05 | Lines draw from "You" to its six nearest peers. |
| 2.0, 2.45 | "You" pings twice while it finds its place. |
| 3.0 | Step 3 starts: the cards, their lines and "You"'s links fade out in about 0.2 s as the sphere flattens. |

The cards are glass you can see through: a faint white sheen, the lightest indigo tint, a white edge and a 5px blur
of what is behind them, so the sphere's points show through softly and the white type stays readable. Each card has
the startup's initials in a small glass tile, its name, its sector and its city and country. On short panels (phones
and tablets) the top-left card sits a little lower so it clears the two-line caption.

### Step 4 beats (seconds into the step)

The improvement is the hero of this step, so it gets the most time and the biggest moves.

| Beat | What happens |
|---|---|
| 0.0 – 0.55 | The score ring shrinks into the centre, still showing 72. |
| 0.3 – 0.8 | The pills fade back in around it at half strength. |
| 0.45 – 1.0 | Expert density slides out of the Hiring velocity pill and settles under the ring. Its border, gauge and number (28) are orange. |
| 1.0 | Expert density pulses twice. The fix fades up below it: an empty circle and "Hire a domain expert". |
| 1.05 – 1.65 | The pointer glides in from the lower right and stops on the circle. |
| 1.7 | Click. A ripple spreads and the circle bursts into a large green check (r 24, overshooting to 29), with a soft green glow, a ring and eight sparks. The tick draws in. |
| 1.85 | Green dots flow from the check up into Expert density. |
| 2.1 – 2.7 | Expert density counts from 28 to 64. Its gauge fills and its border and number turn from orange to green. |
| 2.45 | Green dots flow from Expert density into the score ring. |
| 2.75 – 3.45 | A green arc grows on the ring from 72 to 78 as the number counts up. |
| 3.2 | "+6" springs in beside the green arc in large green type. The ring bumps and a green pulse spreads out from it. |
| 2.45 onward | The pointer has left. The improved state holds until the loop. |

## On-screen text (placeholder)

- Captions: the four lines in the timeline.
- Live pills: "Adjusted revenue $2.4M" is a placeholder. "Margins 65.3%", "Cash conversion 41 days", "Hiring velocity
  8/yr" and "Founder conviction 82" carry the readings in the mock KPI data (`src/data/mock/kpi-api.ts`).
- Weak measure: "Expert density 28", rising to 64.
- Fix: "Hire a domain expert".
- Score: "72" (then "78"), "out of 100", "+6".
- In the sphere: "You".
- Profile cards: "Kestrel Learn, Edtech · Teacher training, Nairobi, Kenya", "Shiksha Loop, Edtech · School
  software, Pune, India" and "Nuvola Tutors, Edtech · Assessments, São Paulo, Brazil". Made-up edtech companies, like
  the startup in the mock data.

## Transitions

1 → 2. The pills pull back and fade while the mark swells and gives way to the glass sphere, so what the startup's
measures add up to becomes the thing being compared.

2 → 3. The profile cards fade out first. The sphere keeps turning as it flattens. Its points land on the score ring, and "You" slides to the centre,
where the number takes its place.

3 → 4. The score ring shrinks where it stands and the pills return around it, so the same 72 carries through and the
measures it came from are back in view.

## Notes

- No logo frame: the improved score is the last thing on screen.
- No LinkedIn or People Data Labs anywhere.
- All figures, names and the fix are placeholders.
- White type stays on the haze, where it reads. The caption is white too, on the shaded top-left corner. The haze and
  the story are both centred in the panel, so the story always sits on the haze's dark middle, and the adaptive paint
  (white on the haze, indigo towards its pale edges) stays aligned with it.
- The glass sphere's look follows the blue glass references: the blues #03195B, #0B2CB1, #1951FC, #3781FC and
  #CBE9FD, fluted glass, frosted grain and soft bloom.
- Reduced motion: the panel holds still on the end of step 4, with the fix checked, Expert density at 64 and the
  score at 78.
- Placeholder copy and layout live in constants at the top of `login-story.tsx`: `CHAPTERS` (captions), `PILLS` (pill
  positions, relative to the centre, and the two live readings), `PROFILES` (the three startup cards, their spots and
  where on the sphere their points sit), `WEAK` (the weak measure) and `FIX` (the fix). The
  centre is `CY`, the mark's geometry `MARK` and `MARK_DOTS`, the haze's middle and reach `HAZE_Y` and `HAZE_INK`. Timing lives in
  `PHASE_MS`, step 2's beats in `COMPARE_BEAT` and step 4's in `BEAT`.
