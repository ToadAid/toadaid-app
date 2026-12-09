# H2-K1 — Agents semantic reconciliation (presentation only)

Mission H2-K1-IMPL-001. Base `084d5793fbaa740008ba91659e37315ca782d23e`.
Inputs: H1-RESEARCH-001 (R1), H1-SUPPLEMENTAL-RECONCILIATION-001 and the
Director decisions on H2-K1-DESIGN-001 (D1, D2 and the semantic refinements).

## What changed

| Entry | Before (S2C2-R1) | After (H2-K1) |
| --- | --- | --- |
| Diamond Temple | Reserved identity; proposed binding to Agent0; descriptor row referencing the D-P25 Agent0 fixture | Environment concept. Line: "An environment concept. Not an agent, not a canonical identity, and not a verified deployed environment." The Agent0 reference and the derivation behind it are removed. |
| Keeper | Reserved identity; "No descriptor in this build" | "Owner-controlled Pond Agent session identity" (narrow roster: "Owner-controlled session"). Session: "Not established here". |
| Agent0 (D-P25) | — | Context chip "D-P25 fixture" (Director D1). No Diamond context. |
| Trading Desk (Agent0) | — | Context chip "Trading Desk context". |

Diamond Temple shows **Related ecosystem components**. Each cites its own source and disposition:

| Component | Meaning | Disposition | Source |
| --- | --- | --- | --- |
| Diamond Home | Persistent guest environment | Reviewed redacted excerpt | ToadAid/Agent0 @ b8aa456 · diamond_home/README.md L1–5, L31–33 |
| Diamond Temple Desktop | Demonstration and readiness machinery | Reviewed redacted excerpt | ToadAid/Agent0 @ b8aa456 · diamond_temple_desktop/README.md L3–6, L41 |
| Diamond Agent0 | Intelligence display designation | Exact committed source | ToadAid/Agent0 @ b8aa456 · docs/toadaid/IDENTITY_DOCTRINE.md §1 |
| Diamond OS | Engine designation | Exact committed source | ToadAid/Agent0 @ b8aa456 · docs/toadaid/IDENTITY_DOCTRINE.md §1 |
| Agent Zero | Inherited upstream framework | Exact committed source | ToadAid/Agent0 @ b8aa456 · docs/toadaid/UPSTREAM_PROVENANCE.md |
| Sentinel | Separately governed protection and evidence system | Director summary | ToadAid/toadaid-sentinel @ 98314df · SEN-DT-001-DIAMOND-SHIELD-BLUEPRINT.md |

Four independent axes appear on the concept and session sheets:

| Axis | Diamond Temple | Keeper |
| --- | --- | --- |
| Evidence | Director-approved concept | Documented in source |
| Runtime | Not established here | Not established here |
| Identity binding | Not established here | Not established here |
| Authority | None — presentation only | None — presentation only |

The umbrella relationship is labelled a Director-approved concept, not an
implementation-source fact. Documented does not mean deployed. Not established
does not mean nonexistent. The ADR-0005 numbered hierarchy is not used.

## Invariants kept

- Nine entries, same order. Crests and ghost reflections unchanged. Navigation, Knowledge Forge and the docking semantics are unchanged.
- Concept and session copy is static and does not depend on fixture availability.
- Context chips come only from accepted exact fixture projections, so a rejected source contributes no chip.
- The S2C2-R1 snapshot validation, hostile-input rejection, partial-source failure and stale-state clearing are unchanged.
- Diamond Temple is not an agent: its claims and docking blocks say so, and no docking steps are shown.
- textContent only. No network, persistence, dependency or runtime change.

## Qualification

`npm run test:shell-s2c2` carries the exact H2-K1 assertions. Visual qualification ran over local HTTP at 1440, 1180, 1024, 900, 860, 801, 800, 700 and 390, with and without reduced motion.

## Closeout refinements (Director source acceptance)

- Diamond Temple's Pond description footer reads "Written by Pond. Not a claim about this environment concept." It no longer says "this agent". Agent and session entries keep the original footer.
- The Diamond Temple sheet now cites its provenance: H1-SUPPLEMENTAL-RECONCILIATION-001 (accepted) and Director decision H2-K1-DESIGN-001.
- No fixture, runtime, binding or activation change.
