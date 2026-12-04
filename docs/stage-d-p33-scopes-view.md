# Stage D-P33 — the Scopes view (one additive, presentation-only view presenting the A6 scope-isolation proof — nothing is selected, switched, shared, or released)

## Binding

- Parent: toadaid-app main `3b3adbb`; branch `feat/stage-d-p33-scopes-view`.
- Architecture refs: `e5120b2` (ADR-0001, authoritative main) and `53de8698` (owner contracts).
- Reused **unchanged**: A2 `src/contracts/pond-front-agent.ts` (the four `PondScopeKind` values), A6 `src/contracts/pond-scope-isolation-proof.ts`, and `src/fixtures/stage-a6-scope-isolation-proof.ts` (2 principals × 5 scopes, 8 views, the proof law).

## Goal

The "Scopes" nav item leaves "Later" and opens a read-only view with three parts: the **active scope card** (Project X, a fixture — not a live selection), the **four scope kinds in plain words** (personal, shared, project, public), and a **"who sees what" grid** — for each fixture principal and each fixture scope, whether the A6 corpus has a view and, if so, that the view contains only that scope's own records. A truth line closes the view.

## Load-bearing mechanism

- **Derived, not re-authored.** `src/scopes/pond-stage-d-scopes-record.ts` builds the grid from `stageA6ScopeIsolationProofCorpus.views` at render time and carries the A6 `proofLaw` verbatim; the selftest re-derives every cell from the corpus and asserts all eight A6 views land in the grid (and that A↔Personal B and B↔Personal A have no view).
- **Deterministic render ceremony** (`scripts/render-stage-d-scopes-view.mjs`) — the established D-P32 esbuild shape (0.28.2, ESM, browser, es2022, unminified, keepNames, trailing whitespace stripped, `--check` byte parity) producing `ui/generated/pond-stage-d-scopes.js` + provenance.
- **Fill-once renderer** (`ui/pond-scopes-view.js`): version tie (`data-scopes-record-version`), record shape and law literals validated, textContent only, no selector, no event listener, fail-closed on any mismatch.

## Recorded seams (additive)

1. `ui/pond-shell.js` — `"scopes"` joins `supportedViews`, `#pond-scopes` joins the hash map, and a `scopes` branch is added after the `agents` branch in the title, context, and hash chains (the D-P26 agents-route pins are preserved byte-for-byte).
2. `ui/pond-desktop.html` — the Scopes nav item becomes a `data-pond-view-link="scopes"` link (`Read-only`); one additive `<main data-pond-view="scopes">` after the Agents view; one script tag after `pond-agent-docking-lane.js`, before `pond-shell.js`.
3. `ui/pond-desktop.css` — one `.scopes-stage`-scoped block appended at the tail ("Stage D-P33" marker).
4. `package.json` / `.github/workflows/ci.yml` — `test:stage-d-p33`, `stage-d:render-scopes-view`, and the D-P33 step after D-P32 in both verify jobs.
5. Predecessor selftests (recorded seams, additive widenings only — three): module-script count 23→24 in the D-P29 and D-P30 selftests (the additive scopes renderer joins the set); the D-P26 supported-view-set pin accepts the additive `"scopes"`; the D-P30 P30→gate CI-order window widened 300→500. Each is annotated in place with a D-P33 comment.

## Authority ceiling

`runtimeActivationPosture: "not_included"`, `authority: "none"`. No scope selection or switching, no membership, no read-authorization evaluation, no cross-scope release, no storage, no network. Showing is not release; the proof confers no authority; later scope-bearing layers must re-prove isolation.

## Explicit non-goals

Live scope switching, a membership store, sharing or release operations, provider wiring (Lane 3 D1/D2/D3 not ready), and any runtime activation.
