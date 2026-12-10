# H2-C1 — Connections: declared intake-framing posture (presentation only)

Mission H2-C1. Base `35868301e6984d9defc24b8cef5914e8819d5f3e`.
Inputs: H1-RESEARCH-001 (R1) C1 concept, BRIDGE-LANE3-CANON-RECONCILIATION-001
and BRIDGE-LANE3-CANON-QUALIFICATION-001 (both closed and accepted).

## Source binding

| Item | Value |
| --- | --- |
| Repository | `ToadAid/mirror-desktop-bridge` (named in provenance only) |
| Commit | `a7e3e4d7ded84c8766203103a49af9331ba0c919` (merged, qualified main) |
| Tree | `e9a7d73e05ed84ea96dc52f300e6065a4f35a618` |
| Historical framing contract | `src/stage55AGovernedAgentIntakeFramingChannelContract.ts` · blob `4b81e398d8923a11cbe84d6de7f98a85efe48a0a` · `stage55a.governed_agent_intake_framing_channel.v1` |
| Canonical reconciliation record | `src/stage55ACanonReconciliation.ts` · blob `9bc818b40cca06bd2281e650fe7fd52502de88bf` · `stage55a_r1.canon_reconciliation.v1` |
| Historical law basis | `ToadAid/toadaid-architecture` @ `53de8698` — preserved, not rewritten |
| Reconciled law basis | ADR-0001 @ `e5120b2e` — D1–D4 |

The commitment is a **source binding, not runtime identity proof**.

## What changed

- New contract `src/contracts/pond-bridge-stage55a-intake-framing-source-binding.ts`
  (type-level invariants) and fixture `src/fixtures/h2-c1-bridge-stage55a-intake-framing.ts`.
  The fixture transcribes the seven channel classes in their declared order, each
  row's writer and reader labels, the four fail-closed outcomes and D1–D4.
- The D-P36 Connections record gains `intakeFraming`, derived from the fixture.
  The view adds a third boundary card: **"Intake framing: declared · no intake
  runtime · no delivery state · activation NOT_INCLUDED"**.
- The first provider-responsibility line now reads "Verify channel precedence at
  runtime — a channel ordering is declared, precedence is not verified". The
  map is declared. Its precedence still has to be verified.
- Two distinctions were added: *Declared ordering ≠ verified precedence* and
  *Assigned responsibility ≠ implemented capability*.

## Distinctions held

| Declared / assigned | Not claimed |
| --- | --- |
| `orderingPosture: declared_channel_ordering_only` | `verifiedRuntimePrecedence: not_verified` |
| D1–D4 assigned responsibilities (Bridge postures verbatim) | `implementedCapability: not_implemented` for each |
| Delivery-state runtime responsibility assigned | `runtimeImplemented: false` |
| Every channel row | `channelAuthority: not_established_by_producer` |

## Boundary

No identity binding. No intake activation. No delivery runtime. No transport,
network, listener or storage. No approval or operational controls. Authority
`none`. Activation `NOT_INCLUDED`. Provider-neutral: no repository name appears in
the view record or the rendered view.

## Verification

- `npm run test:h2-c1` (`scripts/pond-h2-c1-intake-framing-selftest.mjs`) runs in
  both CI verify jobs. Its blocks are:
  - the exact pin table
  - fixture law
  - record re-derivation
  - provider neutrality
  - the rendered card
  - 17 adversarial mutations that fail closed (each one-hex pin flip,
    precedence claimed verified, capability claimed implemented, producer
    authority widened, reorder, a dropped class/outcome/decision, identity bound,
    activation, an added control)
  - wiring
- **Source re-extraction.** The Bridge repository is private, so App CI cannot
  read it. With `POND_BRIDGE_REPO=<local Bridge clone>` the selftest:
  - proves the tree and both blob pins with git
  - re-extracts the seven classes, four outcomes, every channel row's writers,
    readers and outcome, the law commits and the D1–D4 postures from source
  - prints `POND_H2_C1_BRIDGE_SOURCE_REEXTRACTION_PASS`
- The existing D-P36 selftest was updated for seven distinctions and three
  boundary cards. Recorded seams: the `test:` count goes 58→59, and the CI
  whitespace-gate windows widen by 100.
