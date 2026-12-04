# TOADAID-APP-RESEARCH-001 — BLUEPRINT

> **Source-access limitation (preserved):** Agent0 (Diamond Temple), toadaid-pond-agent (Keeper), toadaid-sentinel and Mirror Desktop Bridge were NOT readable in this research session. Every statement about them is an unverified, toadaid-app-reference-only assumption, not an authoritative capability claim, pending Director source reconciliation.

Proposed future desktop experience. Research only.

## 1. Product sentence
ToadAid is where a human sees, understands and decides on the work of their agents — beautifully, honestly, without ever handing over sovereignty.

## 2. Information architecture (9 tabs → 4 spaces + lenses)
| Space | Purpose | Absorbs today |
|---|---|---|
| **Home** | Ambient pond world + Today strip (decisions, freshness, new activity) | Enter, Current, Lore Land World, Tobyworld |
| **Agents** | Identity cards for Diamond Temple, Keeper, others; conversation + collaborative read per agent | Agents, chat, voice, collab-read |
| **Work** | Proposals, routes, deliveries, receipts as one timeline of *decisions* (labelled honestly: assessments, not a transaction log) | dispatch, delivery, receipts, Knowledge Forge |
| **Connections** (D-P36) | Governed relationships: identity × scope × transport × consent × freshness | presence, docking, wallet observation, ERC-8004 |

**Lenses** (side drawer, any object): Evidence · Footprints · Scope · Raw contract. Keeps D-P34/D-P35 fully, removes them as destinations.

## 3. Reusable component system
1. **AgentCard** — avatar/guide face, profile, declared mode, presence pill, scope chips, "can propose" list.
2. **ProposalCard** — author, intent, scope, evidence lens, decision buttons → Bridge ceremony stub (inactive).
3. **ConnectionCard** — 5 governed facts as a mini-matrix, freshness ring.
4. **StatusPill** (exists, S1) — standardise: live / observed / fixture / stale / refused / not active.
5. **UnlockHint** — for refusals: "Blocked by <boundary> · unlock requires <stage>".
6. **LensDrawer** — Evidence/Footprints/Scope tabs inside a right drawer.
7. **TodayStrip** — counts by actionable category only.
8. **FixtureWatermark** — mandatory token on fixture-sourced visuals.
Tokens: keep S1 glass/grid, 212px nav (collapses to 72px icon rail <900px), lit-current indicator.

## 4. Identities (proposed presentation; unverified against Agent0/pond-agent source)
- **Diamond Temple (Agent0):** project/specialist profile, crystalline facet visual, home landmark on the island. Role: steward / reasoning partner.
- **Keeper (Pond Agent):** community profile, pond-edge figure, role: community memory and lore. 
- Both rendered from pond-agent-descriptor; visual identity is presentation-only, authority "none" unchanged.

## 5. Human–agent collaboration model
Observe → Propose → Decide → (Ceremony) → Receipt. UI owns only Observe display and Decide recording request; Bridge owns ceremony; receipts return via sanitized receipt reference. Matches Authority Matrix exactly.

## 6. Connections (input to D-P36)
D-P36 should be **fixture-only Connections space** composing existing contracts: descriptor + presence projection + transport policy + erc8004 observation + scope isolation. New contract needed only for a *connection composition projection* (read-only, authority none). Live transport stays out.
