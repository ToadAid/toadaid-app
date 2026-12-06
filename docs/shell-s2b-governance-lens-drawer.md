# Shell S2B — Governance Lens Drawer (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**. Director decisions: lens links stay full-page navigation, with a separate preview control; drawer state is transient and in memory only; summaries are bounded to counts, fixture posture, relevant scope declarations and truth lines.

## What this cut does

- **One preview control.** A native "Preview" button (`aria-label="Preview governance lenses"`, `aria-controls`, `aria-expanded`) sits in the Compass lens row. The Scopes, Evidence and Footprints links are unchanged and still go to their full pages.
- **One reusable non-modal drawer** with a Scopes · Evidence · Footprints switcher (`aria-pressed`). Above 1180px it is a right panel kept within the context column, so the Home composer is never covered. At 1180px and below it is a bottom sheet, sitting above the Compass bar at 800px and below. While it is open the page gains matching bottom padding, so all content can scroll clear of it.
- Each preview ends with "Open the full <lens> page →" to the unchanged route.

## Data and truth

- **Sources reused unchanged:** `ui/generated/pond-stage-d-scopes.js` (D-P33), `-evidence.js` (D-P34) and `-footprints.js` (D-P35). Every number is derived from those records at render time.
- **Scopes** shows the fixture-declared active scope (Project X, `fixture_active_scope_not_live_selection`) and, separately, "Your actual current scope: not established in this workspace".
- **Evidence:** fixture-declared fresh 1 · uncertain or unavailable 4 · independently verified here 0, the projection count and the declared source scopes. **Footprints:** the five lane counts (1 · 69 · 10 · 4 · 2), the total, and "the record declares no scope".
- Every preview says: *"Whole committed fixture record — not filtered to <space>. Navigation context is not evidence scope."* The space name appears only in that disclaimer; the summary is identical in every space (pinned by test).
- **Hardening:** the D-P34-R1 bounded null-prototype snapshot, exact comparison against the committed record and textContent-only rendering. On failure the drawer first clears all previous content, then shows only "Unavailable".

## Interaction

Opening, switching and closing change no space, page, hash, history or storage. On open, focus moves to the drawer heading; Escape or Close returns it to the Preview button. Following the full-page link, a space link or any page navigation closes the drawer without pulling focus back. There is no focus trap. A closed drawer is `hidden` and leaves the tab order. Reduced motion removes the slide. The shell imports the drawer module, so the module-script count is unchanged.

## Recorded seams

1. The Compass lens row gains the Preview button. The existing lens link lines are byte-identical.
2. CI whitespace-gate windows widened +100 for the additive step: D-P26 (1100→1200), D-P27 (1000→1100), D-P28 (900→1000, 1100→1200), D-P29 (800→900), D-P30 (700→800), D-P31 (600→700), D-P32 (500→600), D-P34 (400→500).
3. The S2A selftest's CSS slice (S2A marker → D-P36 marker) now also spans the S2B block; both blocks meet its checks.
4. Test scripts 51→52.

## Qualification

`npm run test:shell-s2b` runs after S2A in both CI verify jobs. It drives the real drawer module through a small DOM: exact derivation of all three summaries; whole-record wording; identical summaries across spaces; no stale content when switching; 24 fail-closed adversarial cases (8 per lens, count asserted) after a successful render (forged scope binding, live-promoted active scope, rewritten states, forged verification, lane promotion, dropped items, prototype keys, accessors, symbols, cycles, exotic prototypes, oversized values, null); and open, switch, Escape, Close and navigation-close focus behaviour. It also checks markup, wiring and hygiene (no network, storage, history or hash access in the drawer).

**Browser qualification** (Playwright, outside the repository) at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390px:
- **Opening:** keyboard open from Agents; space, page, hash and history length unchanged; focus moves to the heading.
- **Content:** Scopes shows both the declared and the actual scope; Evidence shows 1 · 4 · 0 with no stale Scopes content; Footprints shows 1 · 69 · 10 · 4 · 2.
- **Closing:** Escape and Close return focus and leave no summary; the full-page link reaches `#pond-footprints`, keeps the space and doesn't pull focus back; back returns; a space link closes the drawer.
- **Layout:** the closed drawer never takes Tab focus; the Home composer is not covered on wide desktops and scrolls clear of the sheet below 1180px; the sheet never covers the bottom bar; no truncation, overflow or console errors.
- **Motion and regression:** reduced motion is honoured; the full S2A regression was re-run.

Result: **0 failures** (S2B and S2A).

## Not included

No Home redesign, native identities, Proposal Cards, contextual filtering, contract change, dependency, HP change or runtime integration.

## S2B-R1 — interaction closeout

- **Modal precedence.** While the Lore Land deed-detail modal is open, Escape belongs to the modal alone: the drawer's listener ignores Escape when `body.is-modal-open` is set (drawer listener first) or the event is already `defaultPrevented` (modal listener first). The modal closes and returns focus to its deed card; the next Escape closes the drawer and returns focus to Preview. The deed lookup module is unchanged.
- **Current-page full link.** When the previewed lens is already the current page, the link carries `aria-current="page"` and reads "You are on the full … page — close preview"; activating it does not navigate, closes the drawer and returns focus to Preview.
- **No hidden focus.** If focus is still inside the drawer when it hides, it falls back to Preview; page navigation then moves focus to the destination view.
- **Case count.** The committed selftest has 24 adversarial cases (8 per lens); the earlier "32" in this note was wrong and is corrected. The selftest now asserts the count.
