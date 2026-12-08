# Shell S2D1 — Work Room foundation

Presentation only. Starting checkpoint: main `644155b6e83558312c6d31f7e5da48e46bd17f4c`.

## What changes

- New route `#pond-work`: the Work overview (`<main id="pond-work" data-pond-view="work">`).
- The Compass **Work** space now opens `#pond-work`. The Work page group lists Work Room, then Knowledge. Projects · Later and Inbox · Later are unchanged.
- The eight production routes are unchanged. `#pond-knowledge` is still the Knowledge Forge page. The `supportedViews` literal is kept and `work` is added once.
- `spaceByView` maps both `work` and `knowledge` to the Work space. Lenses still have no space, so navigation context is never evidence scope.

## Four intentions

| Intention | Status | Source |
|---|---|---|
| Understand | Exists | Links to the single existing Knowledge Forge page (catalogue, Inspector, workflow previews). No Forge DOM, module or state is copied; Forge selection survives leaving and returning. |
| Decide | Reserved | Proposal Card concept only (intent, evidence, consequence, authority: who may decide, under which separately established grant and constraints). No controls, no counts. No proposal source is available, so pending state is unknown here, not zero. |
| Build | Reserved | Projects and missions direction only. No controls, no counts. Execution requires separately qualified identity, authority and runtime boundaries; H1 covers native identity reconciliation only and is not execution authorization. |
| Review | Exists | The existing `#pond-scopes`, `#pond-evidence` and `#pond-footprints` routes, plus Preview buttons on the one shared Lens Drawer. Engineering history is reserved. |

## Canonical architecture (S2D1-R1)

Wording is reconciled with `ToadAid/toadaid-architecture` main `e5120b2e0c982a527abcdc33b1c4f7db16f066d8`:

- `contracts/capability-authority-boundary.md` — Capability / Authority Boundary Contract.
- `contracts/delegated-authority-and-capability-grant-contract.md` — Delegated Authority and Capability Grant Contract.

Distinctions preserved: Proposal ≠ Approval. Approval ≠ Grant. Grant ≠ Effective authority. Effective authority ≠ Proof of execution. Missing information never implies zero pending proposals.

## Boundaries

No new dependencies, contract widening, persistence, runtime activation or execution authority. Static markup only, with no new script module. Styles sit in one work-scoped block before D-P36, with no motion beyond colour transitions; reduced motion removes those.

## Qualification

- `test:shell-s2d1` (8 blocks) runs in both verify jobs, after Lore Land ambience. 57 test scripts in total.
- Browser: Chromium at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390 px, with and without reduced motion. The behaviour checks cover all nine routes (direct load and reload), Compass focus, Tab order, Forge state across history back/forward, and the Lens Drawer opening and closing (Escape, focus return, hash unchanged).

## Recorded predecessor seams

- `test:shell-s2a`: the Work space destination `#pond-knowledge` → `#pond-work`; the Work page group `[knowledge]` → `[work, knowledge]`; the view count 8 → 9 (only the authorised overview); `spaceByView` gains `work: "work"`.
- The script count 56 → 57 in `test:shell-s2c1`, `test:shell-s2c1b`, `test:shell-s2c2` and `test:lore-ambience`.
- The whitespace-gate windows are widened by 100 for the additive S2D1 step in the D-P29, D-P30, D-P31, D-P32, D-P33 and D-P34 selftests. Only the windows that failed were changed.

## Known, separate

In native WebKitGTK, loading with a hash scrolls the document to the stage top (y = 190). This belongs to LORE-LAND-NATIVE-COMPATIBILITY-001 and predates S2D1; it is not changed here.
