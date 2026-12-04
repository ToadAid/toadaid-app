# Stage D-P35 — the Footprints view (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**.

## Purpose

A read-only consequence-history workspace that helps a human tell apart, within
the existing fixture boundary only:

1. **Proposed** — put forward and prepared as a candidate, never sent.
2. **Refused** — turned away by a governing check; the recorded reason is shown as written.
3. **Observed** — arrived as an outside claim and was seen at intake, never admitted.
4. **Recorded** — written as a fixture record (transport policy or receipt): historical fixture evidence, not proof of delivery.
5. **Occurred** — performed in-process inside the fixture boundary, session-scoped; nothing left the workspace.

Fixture footprints are never presented as real user activity.

## Source (reused unchanged)

The qualified D-P17 to D-P20 fixture matrices and their contracts:
delivery candidates (D-P17, 18), dispatch decisions (D-P18, 19), transport
policies (D-P20, 19), receipts (D-P19, 20) and inbound remote-message claims
(D-P20, 10). That gives 86 footprints in all. Lanes: proposed 1, refused 69,
observed 10, recorded 4, occurred 2. Lane placement uses only each contract's
own positive state; everything else stays refused, and inbound claims are
always observed, never admitted. Retraction and gate-expiry refusals carry a
`confined` mark.

No audit ledger, event store or new history authority is created. Nothing is
appended, stored, sent or audited.

## Design

- **Record** (`src/footprints/pond-stage-d-footprints-record.ts`): derived at
  build time; carries the fixture label, stage, lane, state and reason verbatim.
  Law flags: `fixtureIsUserActivity`, `footprintsAreAuditLedger`,
  `recordedReceiptIsDeliveryProof` and `renderingConfersAuthority` are all false.
- **Render ceremony** (`scripts/render-stage-d-footprints-view.mjs`): esbuild
  evaluates the record in Node and emits only the derived plain record,
  deep-frozen (about 27 KB), so the browser never loads the fixture tree.
  `--check` gives byte parity.
- **Renderer** (`ui/pond-footprints-view.js`): applies the D-P34-R1 discipline
  from the start. It reads the source once into a bounded snapshot of
  null-prototype objects, refusing `__proto__`, `constructor` and `prototype`
  keys, accessors, symbols, exotic prototypes, sparse arrays, cycles and
  oversized values. It validates and exact-matches the snapshot against the
  committed record, renders from the snapshot only, and fails closed otherwise.
  It is textContent-only, with no listener, network or storage.
- **Presentation:** five lane tiles with per-lane accents; a glowing
  consequence trail. The trail shows **separate fixture assessments arranged by
  stage**: it is not one causally linked transaction and not a chronological
  timeline. Each step is the furthest its own fixture went; lane
  columns of footprints with stage, source stage, confined mark and verbatim
  reason; a truth line; and a boundary note saying it is not an audit ledger.

## Recorded seams

1. Module scripts 25→26 (D-P29, D-P30 selftests).
2. D-P26 supported-view pin: `"footprints"` is added.
3. The D-P34 CSS scan is bounded at the D-P35 marker.
4. CI whitespace-gate windows are widened for the additive step: D-P26 (800→1000, in two selftests), D-P28 (600→800) and D-P32 (300→500).
5. Shell: the `#pond-footprints` route, title and context.

## Qualification

`npm run test:stage-d-p35` and `npm run stage-d:render-footprints-view -- --check`.
The test runs after D-P34 in both CI verify jobs.
