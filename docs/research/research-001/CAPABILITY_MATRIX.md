# TOADAID-APP-RESEARCH-001 — CAPABILITY MATRIX

> **Source-access limitation (preserved):** Agent0 (Diamond Temple), toadaid-pond-agent (Keeper), toadaid-sentinel and Mirror Desktop Bridge were NOT readable in this research session. Every statement about them is an unverified, toadaid-app-reference-only assumption, not an authoritative capability claim, pending Director source reconciliation.

EXISTING = shipped & usable · IMPROVE = shipped, needs UX rework · BUILD = new (fixture/presentation only) · DEPENDENCY = needs another repo/owner · HOLD = do not start (activation/authority)

| Capability | Class | Source / owner | Note |
|---|---|---|---|
| Agent descriptor & profiles | EXISTING | pond-agent-descriptor | basis of AgentCard |
| Agent presence projection | EXISTING | presence-* contracts | |
| Evidence view | IMPROVE | D-P34 | move to LensDrawer |
| Footprints view | IMPROVE | D-P35 | lens + UnlockHint grouping |
| Scopes view | IMPROVE | scope-isolation-proof | lens |
| S1 side panel / pills | IMPROVE | #109 | 4 spaces, icon rail, fixes 700px truncation |
| Lore Land world / guide | IMPROVE | B2-P4b | becomes Home backdrop |
| Chat / conversation surface | IMPROVE | pond-chat-surface | per-agent, inside AgentCard |
| Knowledge Forge | IMPROVE | knowledge-forge-* | moves under Work |
| Home Today strip | BUILD | app | read-only aggregation |
| AgentCard component | BUILD | app | |
| ProposalCard component | BUILD | app | decide = request only |
| Connections space (D-P36) | BUILD | app | fixture composition |
| Connection composition projection contract | BUILD | app | authority none |
| UnlockHint vocabulary | BUILD | app | from existing refusal reasons |
| FixtureWatermark token | BUILD | app | |
| Diamond Temple real identity data | DEPENDENCY | Agent0 (private, unverified) | pending reconciliation |
| Keeper real identity data | DEPENDENCY | toadaid-pond-agent (private, unverified) | pending reconciliation |
| A2A Agent Card shape | DEPENDENCY | ToadAid-A2A P0B | align descriptor fields, offline |
| Bridge decision ceremony | DEPENDENCY | Mirror Desktop Bridge (unverified) | assigned provider boundary; app stays provider-neutral |
| CI / host | DEPENDENCY | Sentinel (unverified) | |
| ERC-8004 verified identity display | HOLD | D-P9 | show as observed claim only |
| Live transport / delivery | HOLD | Director ruling | |
| Approval execution | HOLD | Bridge + Director | |
| Wallet signing | HOLD | — | never in UI |
| Live cognition provider | HOLD | provider boundary | |
