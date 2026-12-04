# Stage D-P34 — the Evidence view (one additive, presentation-only workspace over the A4 projection-envelope matrix — nothing is verified, contacted, or released)

## Binding

- Parent: toadaid-app main `4a0ae6b` (D-P33 merged); branch `feat/stage-d-p34-evidence-view`.
- Reused **unchanged**: `src/contracts/pond-projection-envelope.ts` (A4) and `src/fixtures/stage-a4-projection-envelope.ts` (the five-envelope matrix: fresh, stale, missing, unknown, conflicting).

## Evidence capability inventory

| Existing capability | Role in D-P34 |
| --- | --- |
| A4 projection envelope + fixture matrix | **Reused** — the single data source |
| Knowledge Forge Evidence Inspector (P5D, `ui/pond-knowledge-forge-inspector.js`) | **Left untouched** — digest-bound source identity for one compiled skill package, inside Knowledge |
| D-P24 agent registration evidence | Not reused — agent-specific, stays in Agents |
| Stage A7 evidence reference panel (`evidence:fixture:stage-a7:specialist-manifest`) | Not reused — specialist-manifest reference in Agents |
| ERC-8004 identity observation/verification, visual-asset evidence composition, bridge repo-status bindings | Not reused — provider- or source-specific; coupling would violate the no-provider rule |

**Complementary, not duplicated:** the Forge Inspector answers "what is this one skill package bound to, by digest"; the Evidence workspace answers "what is the general state of evidence behind any projection". The selftest asserts the Forge inspector markup remains and the new renderer never references it.

## Goal

Five questions per projection: (1) what do we know — subject revision and observation status; (2) where did it come from — source ref, class, mechanism, trust; (3) what subject and scope — subject ref, source scope (as declared by the fixture, not a canonical ownership decision), applicability; (4) what has been verified — always zero, meaning *not independently verified by this workspace* (not a judgment that the evidence is invalid): evidence is `reference_only_not_verified` and the binding comparison is `not_performed_fixture_only`; (5) what is uncertain or unavailable — canonical outcome, redaction, freshness basis, and for the conflicting case both observations with no winner chosen. An at-a-glance strip counts fixture-declared fresh (historical A4 fixture freshness, not a current runtime observation), uncertain-or-unavailable, and verified.

## Load-bearing mechanism

- **Derived, not re-authored.** `src/evidence/pond-stage-d-evidence-record.ts` derives every entry from the A4 matrix; the selftest re-derives each field.
- **Deterministic render ceremony** `scripts/render-stage-d-evidence-view.mjs` (same esbuild shape as D-P32/D-P33, `--check` byte parity).
- **Snapshot-then-validate-then-render** (`ui/pond-evidence-view.js`, the D-P33-R1 lesson): the supplied source is read once into a bounded plain-data snapshot (depth ≤ 6, ≤ 800 nodes, strings ≤ 240; own enumerable data properties only; null-prototype object copies; `__proto__`, `constructor` and `prototype` keys refused; no accessors, symbols, exotic prototypes, sparse arrays, cycles). Shape checks and an exact-match against the committed record run on the snapshot, and only the snapshot is rendered. JSON equality is not relied on as a hostile-object boundary. The helper is local to this file — no generic validation framework.
- textContent only, fill-once, no selector, no listener, fail-closed that clears the view.

## Recorded seams (additive)

1. `ui/pond-shell.js` — `"evidence"` joins `supportedViews`, `#pond-evidence` the hash map, and an `evidence` branch is appended to the title, context and hash chains.
2. `ui/pond-desktop.html` — Evidence becomes a `data-pond-view-link="evidence"` nav link (removed from the "Planned areas" list); one `<main data-pond-view="evidence">` after Scopes; one script tag after `pond-scopes-view.js`, before `pond-shell.js`.
3. `ui/pond-desktop.css` — one `.evidence-stage`-scoped block appended at the tail ("Stage D-P34" marker).
4. `package.json` / `.github/workflows/ci.yml` — `test:stage-d-p34`, `stage-d:render-evidence-view`, and the D-P34 step after D-P33 in both verify jobs.
5. Predecessor selftests (additive widenings, each annotated in place): module-script count 24→25 in the D-P29 and D-P30 selftests; D-P26 supported-view pin accepts `"evidence"`; D-P31 CI-order window 300→500; D-P33 CSS-block scan now ends at the D-P34 marker.

## Authority ceiling

`runtimeActivationPosture: "not_included"`, `authority: "none"`. No transport, persistence, live verification, scope release, execution, or provider coupling. Showing evidence is not verifying it.

## Explicit non-goals

Live evidence retrieval, verification of any reference, selecting a winner among conflicting observations, provider-specific evidence, any runtime activation.
