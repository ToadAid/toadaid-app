# Shell S2A — Pond Compass navigation foundation (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**. Director decision: Concept B "Pond Compass" (SHELL-S2 design exploration), with Concept A's rule that a lens never changes the current primary space.

## What this cut does

- **Four spaces**, HOME · AGENTS · WORK · CONNECTIONS, as one centred compass. On wide desktops (>1180px) it sits in the top bar; from 801 to 1180px it leads the navigation row.
- **Current-space pages** beneath it: Home → Home, World · Agents → Agents, Voice (Later) · Work → Knowledge (initial destination), Projects (Later), Inbox (Later) · Connections → Connections.
- **Lenses** (Scopes, Evidence, Footprints) link to their existing full-page views.
- **Narrow screens (≤800px):** the same four space links become a fixed bottom bar. The page and lens rows stay at the top.

## Route and capability preservation

All eight production hashes are unchanged (`#pond-home`, `#pond-world`, `#pond-knowledge`, `#pond-agents`, `#pond-scopes`, `#pond-evidence`, `#pond-footprints`, `#pond-connections`). The space links use these real routes; there are no prototype hashes and no placeholder pages. Every existing nav link line is moved **byte-identical** into its space group. The Home conversation, context panel, voice dock, Agents docking bay, Knowledge Forge, Lore Land, Tobyworld home, Connections and the three governance views are untouched.

## One mapping, one set of controls

`ui/pond-shell.js` adds one frozen `spaceByView` map. The same four space elements serve desktop and the narrow bottom bar (CSS repositions them), so no control is duplicated. Page groups for other spaces are `hidden`, so they leave the tab order.

## Truth

- A lens never changes the current space. The remembered space is **navigation context only, not evidence scope**; no lens is filtered by it. A lens opened by direct load or reload shows Home as the space (nothing is stored).
- The current space (`aria-current="true"`) is distinct from the current page (`aria-current="page"`).
- No activity, identity or connection posture is fabricated.

## R1 — Later indicators at narrow widths

At ≤800px only the redundant posture pills on linked pages are hidden. The Later indicators on the unavailable Voice, Projects and Inbox items stay visible and readable (10px, not truncated), and compass items size to their content instead of S1's fixed 104px narrow width. A selftest regression pins this. Browser qualification at 800, 700 and 390px confirms Agents shows Voice · Later and Work shows Projects · Later and Inbox · Later, with zero primary-label truncation, no overflow and keyboard access unchanged.

## Recorded seams

1. The S1 `<nav class="side-nav">` is replaced by `<nav class="pond-compass">`. Its link lines are reused verbatim. The S1 side-panel styles remain but no longer match an element.
2. The "Planned areas" list is removed; Projects and Inbox move into Work as Later items (still unlinked). The host-neutral note stays in the DOM but is not shown in the compass.
3. The shell grid gains a 52px navigation row. On wide desktops the stage minimum drops 650→598px so the Home composer keeps its exact original position at 1440×900 (measured: top 741px before and after).
4. On wide desktops the top-bar page title is visually hidden (still in the DOM and still updated by the shell); the top-bar context is pinned to its column.
5. CI whitespace-gate windows widened +100 for the additive step: D-P26 (1000→1100), D-P27 (900→1000), D-P28 (800→900, 1000→1100), D-P29 (700→800), D-P30 (600→700), D-P31 (500→600), D-P33 (400→500), D-P34 (300→400).
6. Test scripts 50→51.

## Qualification

`npm run test:shell-s2a` runs after D-P36 in both CI verify jobs: every route once, real destinations, groupings and order, Later items, preserved surfaces, the one frozen mapping, lens-not-scope, hygiene of the added code, focus-visible, reduced motion, the bottom bar and content clearance, and the CI wiring. All 50 prior scripts pass.

**Browser qualification** (Playwright, run outside the repository; no dependency added) at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390px. For all eight routes at every width it checked: direct hash load, the correct view, exactly one current space and one current page, zero truncated primary labels, no duplicate visible controls, no horizontal overflow and no console errors. It also checked: a lens keeps the current space; a space link goes to its real route; browser back, forward and reload; keyboard Tab reaches every space and page with a visible focus ring and never enters a hidden group; the space switch overlaps nothing; on narrow screens the content clears the bottom bar; reduced-motion transitions are effectively zero. Result: **0 failures**.

## Not included

No lens drawer, Home redesign, native identity, Proposal Cards, Work intention page, contract change, dependency change, HP change or runtime integration.
