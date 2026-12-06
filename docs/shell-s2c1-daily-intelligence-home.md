# Shell S2C1 — Daily Intelligence Home (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**. Base: `3eb2d62c32ac3e5ff82fca10db49b23bf2a64326`.

Director decisions applied:
- The greeting reads "Welcome to the Pond, frog." and "A place to think, explore and work alongside intelligence. Your decisions remain your own."
- Today's intention and the Quiet mode toggle are deferred, and the existing reduced-motion behaviour is kept.
- Continue is derived only from the existing in-memory conversation records.

## What this cut does

- **Welcome.** The greeting sits over the unchanged Lore Land scene with two actions: "Start a conversation" focuses the existing composer, and "Explore World" goes to `#pond-world`. The scene, its island interactions and the existing agent presentation card are kept. Below 1180px the cards flow first and the scene keeps its own band below them.
- **Today in the Pond** (`ui/pond-home-summary.js`). Five rows, each showing its source, its meaning and one of five postures:

| Row | Source | Posture |
|---|---|---|
| Compositions | Conversation lane D-P16, `heldConversationRecordEntries()` | Known zero or current-session observation. Recorded is not delivered. |
| Delivered receipts | Receipt lane D-P19, `currentReceiptPosture({ evaluatedAtEpochMs })` | Known zero or current-session observation. These are in-process receipts over performed dispatches, not delivery to any external agent. |
| Session footprints | None exists in this build | Unavailable, never zero |
| Fixture footprints | D-P35 whole committed record (86) | Fixture-derived. Not your activity, not this session. |
| World | World page | Not loaded. Home does not read Deeds. |

  Any unreadable or malformed source shows as **Unavailable / Not available**, never as zero. Each render clears all old rows first; a failed render leaves only "Today in the Pond is unavailable." The summary uses no clock for display, no identity, connection, scope or agent reply, and never echoes composed text.
- **Continue.** It shows the addressed recipient of the latest held composition, "recorded in this session, not delivered", and a button that focuses the composer. With no records it reads "Nothing recorded this session yet." When the records can't be read it reads "Not available." No new history store is added.
- **Lenses.** Each row has **Open** (a plain link to the existing full page) and **Preview** (`data-lens-preview-target`). Preview opens the one existing S2B drawer directly to that lens.
- **Conversation dock.** The real composer, recipient selector, transcript, lane stacks and voice posture are unchanged. Three starter chips (`type="button"`) fill the draft and focus it. They never submit. There is no static agent-authored welcome message.

## S2B integration seam

`ui/pond-lens-drawer.js` adds one handler loop for `[data-lens-preview-target]`, which calls the existing `openLensDrawer(doc, lens, control)`. The clicked control becomes the focus-restoration target. `aria-expanded` on targeted controls is true only for the open lens and reset on close. Compass Preview, modal precedence, whole-record summaries, URL and history hygiene, and the single drawer are all unchanged.

## Recorded seams

1. The shell imports `initHome` (like the drawer), so the module-script count is unchanged (27).
2. The S2C1 CSS sits between the S2B block and the D-P36 marker. It adds no animation or transition.
3. The CI whitespace-gate windows were widened +100 for the additive step: D-P26 (1200→1300), D-P27 (1100→1200), D-P28 (1000→1100, 1200→1300), D-P29 (900→1000), D-P30 (800→900), D-P31 (700→800), D-P32 (600→700), D-P33 (500→600), D-P34 (500→600).
4. Test scripts went from 52 to 53. `test:shell-s2c1` runs after S2B in both verify jobs.

## Qualification

`npm run test:shell-s2c1` has 8 blocks plus 12 adversarial cases:
- default derivation over the real modules
- fixture truth (86, separate from the session)
- session counts and receipt evaluation instant
- unavailable is never zero
- render badges, sources and stale clearing under a hostile source
- chips fill the draft only
- targeted Preview through the one drawer (lens, `aria-expanded`, focus restoration, Compass unchanged)
- markup, hygiene and CI wiring

**Browser qualification** (Playwright, outside the repository) at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390px, each with and without reduced motion:
- source rows and postures
- no horizontal overflow
- chip draft without submission
- keyboard Preview to Footprints with hash and history unchanged and focus on the title
- the composer field, Send and recipient selector reachable and unobscured with the drawer open
- Escape restores focus to the Home control
- Compass Preview unchanged
- Open reaches the full page
- all eight routes
- no console errors

Result: **0 failures**.

## S2C1-R1 — UX corrections

- **Human drafts are preserved.** A starter chip fills the composer only when the draft is empty or whitespace. A nonempty human draft is left untouched, and the chip just focuses the composer. There is no draft store. Regression tests cover both cases.
- **Fixture-honest Footprints wording.** The Home lens row describes Footprints as "Consequence assessments" (it was "What acted, and when").

## Not included

Today's intention, Quiet mode, native Diamond Temple and Keeper identity binding (waits on H1), new state, persistence, network, dependencies, contract change, HP change and runtime activation.
