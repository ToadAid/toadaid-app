# Stage D-P36 — the Connections view (presentation only)

Authority: **NONE**. Activation: **NOT_INCLUDED**.

## Purpose

A read-only workspace that answers, within the existing fixture boundary only:

1. Which connection types are represented (agent front face, docking request, or both).
2. What each one **declares** versus what is actually **established** (nothing is established).
3. Which identity and admission prerequisites exist.
4. Which provider responsibilities remain outstanding.
5. Why each connection is unavailable.
6. What evidence would legitimately satisfy each missing prerequisite.

The view keeps five distinctions explicit and never collapses them:
Descriptor ≠ identity proof · Reachability ≠ admission · Admission ≠ Grant ·
Transport ≠ authority · Receipt ≠ proof of delivery.

## Source (reused unchanged)

The qualified D-P25 front-face projections (3), the D-P32 docking briefs (2) and
the D-P20 transport-policy matrix (19), with the frozen D-P32 six-step canonical
sequence reused verbatim as the evidence ladder. This gives four represented
connections (Agent0, Agent1, Community Scout, Lore Mason): posture
**declared only 2 · awaiting admission 2 · admitted (fixture) 0 · established 0**.
Transport: 2 recorded, 17 refused. Profiles are copied verbatim from the
fixtures and are never inferred.

## The one authorized composition projection

`src/connections/pond-stage-d-connections-record.ts` — the single bounded,
presentation-only composition. It is **not** a connection state machine and
**not** a canonical connection contract. Its three postures are display
groupings over the existing frozen admission and connection vocabularies.
Law flags: `connectionIsEstablished`, `compositionIsConnectionContract`,
`providerIsHardcoded` and `renderingConfersAuthority` are all false.

## Provider neutrality

The provider boundary is described by its outstanding responsibilities
(channel map, admission-first intake, delivery-state runtime, projection feed
through the existing exact-shape seams per L3-P1). ADR-0001 is cited as the
assignment record. No host name is hardcoded into the projected data (pinned by
test). `sourceKind` stays `in_memory_fixture_only`. The frozen D-P25 and D-P32
shapes and the L3-P1 candidate literals are untouched.

## Design

- **Render ceremony** (`scripts/render-stage-d-connections-view.mjs`): esbuild
  evaluates the record in Node and emits only the derived plain record,
  deep-frozen (about 10 KB). `--check` gives byte parity and is run inside the selftest.
- **Renderer** (`ui/pond-connections-view.js`): the D-P34-R1 discipline. Bounded
  null-prototype snapshot, exact match against the committed record, render
  from the snapshot only, fail closed otherwise. textContent-only, with no
  listener, network or storage.
- **ConnectionCard:** name, connection type and profile, posture pill;
  Declared vs Established split (established side dashed); why unavailable; a
  native collapsible evidence ladder (six numbered steps, each saying what would
  legitimately satisfy it); source stamp. Built to move into a future
  Connections primary space without a rewrite.
- **Boundary cards:** transport policies (recorded/refused counts) and the
  connection provider (no conforming projection available to this workspace —
  not a claim that no provider exists elsewhere; responsibilities outstanding).
- Styles appended after the S1 block, all scoped to `.connections-stage`, with a
  720px single-column breakpoint.

## R1 semantic correction

- Admission wording is fixture-bounded: "no admission decision is established by
  this projection". It never claims that no decision exists in any scope, and
  `unknown` stays `unknown`.
- The six-step ladder is labelled the D-P32 remote/community docking reference;
  not every agent profile necessarily requires the same admission ceremony.
- Steps 5-6 are marked as separate capability authorization: a Grant is needed
  only to use a capability, never merely to establish a connection.
- Provider wording: no conforming provider projection is available to this
  workspace — not that no provider exists elsewhere.
- Four cards, classifications, the six step identifiers, transport counts and
  the visual design are unchanged. Wording regressions pin all of this.

## Recorded seams

1. Module scripts 26→27 (D-P29, D-P30 selftests).
2. D-P26 supported-view pin: `"connections"` is added.
3. CI whitespace-gate windows widened +100 for the additive step: D-P27 (800→900), D-P29 (600→700), D-P30 (500→600), D-P33 (300→400), D-P34 (200→300).
4. Nav: Connections leaves "Planned areas" for a Read-only nav item.
5. Shell: the `#pond-connections` route, title and context.

## Qualification

`npm run test:stage-d-p36` (derivation, renderer, adversarial fail-closed,
seams, hygiene, render parity, CI wiring). It runs after D-P35 in both CI verify
jobs. All 49 prior scripts are preserved and pass.

## Not included

No live connections, discovery, transport, listeners, admission backend,
credentials, wallet signing, persistence or execution. The four-space
navigation redesign is not part of this cut.
