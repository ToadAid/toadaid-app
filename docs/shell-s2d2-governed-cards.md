# Shell S2D2 — Governed cards (reserved)

Presentation only. Starting checkpoint: main `86af9baf64991cf72b8bb9a61c11b724e613c989`.

## What changes

- The Work Room (`#pond-work`) gains one section after the four intentions: a five-rung distinction ladder and three static, reserved cards (Proposal, Project, Mission).
- The five rungs of the distinction ladder name independent governance concepts. They are not a mandatory execution sequence, and no rung implies a step before or after it.
- Decide and Build keep their place and status. Decide's S2D1 concept list is replaced by a pointer to the reserved Proposal Card; Build points to the Project and Mission Cards.
- No route, navigation, script, module, fixture, contract or runtime change.

## Cards

| Card | Fields (all reserved) | Posture strip |
|---|---|---|
| Proposal | Intent and purpose · Supporting evidence · Anticipated consequences and uncertainty · Scope and authority requirements · Decision posture (Not available — no source) | Proposal: Not available — no source · Approval: Not established · Grant: Not established · Effective authority: Not evaluated · Observed consequence: Not available — no source |
| Project | Purpose and desired outcome · Scope boundary · Participants and knowledge references · Mission relationships · Project posture (Not available — no source) | Project scope: Not established · Membership: Not established · Missions: Not available — no source · Activation: Not included |
| Mission | Bounded objective · Preconditions and constraints · Acceptance criteria · Responsible actor (Not established) · Qualification and consequence evidence | Verification: Not available — no source · Responsible actor: Not established · Grant: Not established · Execution: Not included |

Unfilled fields read "No source in this build". Missing information never implies zero.

## Canonical architecture

Reconciled with `ToadAid/toadaid-architecture` main `e5120b2e0c982a527abcdc33b1c4f7db16f066d8`:

- `contracts/capability-authority-boundary.md`: a request is not a grant; a stated requirement is not possessed authority.
- `contracts/delegated-authority-and-capability-grant-contract.md`: grant and approval separation; effective authority is an evaluated intersection; a grant is not proof of execution.
- `contracts/scope-sovereignty-contract.md`: PROJECT scope; repository access is not membership.
- `contracts/agent-identity-and-specialist-admission-contract.md`: admitted actor; admission is not joining. Responsible actor stays "Not established".
- `contracts/build-list-contract.md`: bounded objective, constraints, authority ceiling, acceptance and failure conditions.
- `contracts/derived-evidence-contract.md`: evidence does not grant authority; anticipated consequence is not observed consequence.
- `contracts/verification-applicability-contract.md`: verification lifecycle; historical proof is not current applicability.
- `contracts/failure-outcome-taxonomy.md`: canonical posture meanings.

Distinctions preserved: Proposal ≠ Approval. Approval ≠ Grant. Grant ≠ Effective authority. Effective authority ≠ Proof of execution.

## Boundaries

Static reserved markup only. The design prototype's renderer, demonstration (illustrative) state and field inspector are not imported. Future source-backed renderers require separately qualified data validation, safe rendering and canonical source bindings. Home and Agents densities are not included. One work-scoped style block sits after S2D1 and before D-P36, with no motion.

## Qualification

- `test:shell-s2d2` (8 blocks) runs in both verify jobs, after Shell S2D1. 58 test scripts in total.

## Recorded predecessor seams

- `test:shell-s2d1`: the Decide anatomy assertion (Intent, Evidence, Consequence, Authority) becomes "Decide has no concept list of its own and points to the reserved Proposal Card".
- The script count 57 → 58 in `test:shell-s2c1`, `test:shell-s2c1b`, `test:shell-s2c2` and `test:lore-ambience`.
- The whitespace-gate windows are widened by 100 for the additive S2D2 step in the D-P26 (two assertions in `test:stage-d-p28`'s file and one in its own), D-P27, D-P28, D-P31, D-P32, D-P33 and D-P34 selftests. Only the assertions that failed were changed.
