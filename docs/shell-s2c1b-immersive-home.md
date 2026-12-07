# Shell S2C1B — Immersive Home and collapsible workspace (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**. Base: `a6d9fa3710d39e182c276b002c122e4b65c0ada8`.

Director decisions applied:
- Workspace, Relaxed and Immersive presets. Relaxed keeps Today, Lenses and Conversation open.
- An independent change produces a **Custom layout**.
- Layout state is **memory-only**, so a reload returns to Workspace.
- "Your Lore Land" is reserved for LORE-LAND-PERSONALIZATION-001.

## What this cut does

- **Six existing panels fold independently:** Welcome, Lenses, Continue, Today in the Pond, Context and diagnostics (the right context panel), and Conversation (the voice and conversation dock). Each has a Fold button with `aria-expanded`.
- **Folding hides; it never unmounts.** A folded panel gets `.is-home-folded` (display none) plus `inert`. Nothing is removed, cloned, reset or re-rendered, so the human draft, recipient selection, transcript, every lane stack, the Today summary and Continue all keep their state. The shell's own view switching keeps using `hidden`, so the two mechanisms never conflict.
- **Presets:**
  - **Workspace:** everything open.
  - **Relaxed:** Welcome, Continue and diagnostics fold.
  - **Immersive:** all six fold, and the Lore Land scene, its three islands and the centre-land swap (click, Enter, Space) are fully reachable.
- **Restore is always discoverable.** A shelf lists "Restore <panel>" for every folded panel. "Restore all panels" appears whenever anything is folded. The Conversation restore control shows the selected recipient and "Draft kept" or "No draft", updated as you type.
- **Focus:**
  - Folding moves focus to that panel's restore control.
  - Restoring moves focus to the panel heading, or to the composer for Conversation.
  - A preset keeps focus on its button.
  - Restore all moves focus to Workspace.
- **Posture seal, always visible on Home in every layout.** Its text is derived on every render from the context panel's own fixture wording (authority, gate rows, scope). For example: "Authority none · Gates 6 of 6 off · Scope Project X (fixture)". It never claims more than the gates say, and it fails closed to "Posture unavailable here". Folding diagnostics hides details only; it does not change or imply authority.
- **Unchanged:** the Pond Compass, the bottom space bar, the S2B drawer (Home Preview and Compass Preview), modal precedence, the land swap, and reduced motion. No animation is added.

## Recorded seams

1. The shell imports `initHomeLayout` (no new module script).
2. The S2C1B CSS sits between the S2C1 block and the D-P36 marker. The Home grid gains a bar row, a shelf row and a flexible spare row, so a tall Today card never stretches the left column.
3. The CI whitespace-gate windows were widened +100 for the additive step: D-P26 (1300→1400), D-P27 (1200→1300), D-P28 (1100→1200, 1300→1400), D-P29 (1000→1100), D-P30 (900→1000), D-P31 (800→900), D-P32 (700→800), D-P33 (600→700). D-P34 still fits.
4. The S2C1 selftest's script count went 53 → 54. `test:shell-s2c1b` runs after S2C1 in both verify jobs.

## Qualification

`npm run test:shell-s2c1b` has 6 blocks:
1. presets and Custom detection
2. seal derivation, including partial gates and fail-closed
3. every panel folded and restored, with mounted state, focus, Custom status, Restore all and the draft, recipient and transcript kept
4. presets, Restore all and the live draft note
5. the DOM seal reflecting real gate text, and failing closed
6. markup, hygiene (no storage, history, location, fetch, innerHTML or removal) and CI wiring

**Browser qualification** (Playwright, outside the repository) at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390px, each with and without reduced motion:
- every panel folded and restored on its own, with its focus targets
- all three presets and Custom
- restore controls hit-testable and never covered (including by the bottom bar at 800px and below)
- seal visible and truthful in every layout and absent on other views
- layout state kept across views
- draft, recipient and transcript kept
- islands reachable in Immersive; keyboard and click land swap
- Home and Compass drawer Preview with focus restore
- no horizontal overflow and no console errors

Result: **0 failures**. The lotus island is hidden on phone widths in the existing baseline, and that is unchanged.

## Not included

Your Lore Land (LORE-LAND-PERSONALIZATION-001), persistence of layout, a waterfall animation, wallet or chain reads, new dependencies, contract change, HP change and runtime activation.
