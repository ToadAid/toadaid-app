# TOADAID-APP-RESEARCH-001 — RESEARCH

> **Source-access limitation (preserved):** Agent0 (Diamond Temple), toadaid-pond-agent (Keeper), toadaid-sentinel and Mirror Desktop Bridge were NOT readable in this research session. Every statement about them is an unverified, toadaid-app-reference-only assumption, not an authoritative capability claim, pending Director source reconciliation.

Native Ecosystem Integration · research only · no activation · main dca33e1

## 1. Sources read
- ToadAid/toadaid-app @ dca33e1: 70 contracts in src/contracts, 31 ui modules, 60+ stage docs, BUILD_LIST.md (North Stars), docs/authority-and-host-boundaries.md, 49 test:* scripts.
- ToadAid/ToadAid-A2A (public): Canonical A2A Master Note v0, Work-Market Blueprint v0.1, Agent-Native Web P0A topology (NOT DEPLOYED), P0B-A offline Agent Card inspector, P0B-B localhost probe.
- NOT reachable from this session (private / no credentials): Agent0 (Diamond Temple), toadaid-pond-agent (Keeper), toadaid-sentinel, Mirror Desktop Bridge. Findings about them come only from how toadaid-app contracts reference them. Disclosed gap — a follow-up read with Tommy's access is item H1 in BUILD_LIST.

## 2. What exists today (honest inventory)
- **Identity:** pond-agent-descriptor (5 profiles: personal, community, project, specialist, remote_external + service_tool; authority "none"; reachability "fixture_declaration_not_transport_proof"); pond-agent-registration-evidence; erc8004 identity observation/mapping/verification (D-P9).
- **Presence:** presence channel establishment → source binding → observation intake → live-observation admission → projection; declared operational mode + routing; docking lane.
- **Conversation:** conversation surface posture, record admission, reply-request decision, claimed-reply/voice/collab-read refusals, voice input + transcription provider decisions, cognition provider decision (provider-sovereign boundary).
- **Collaboration:** collaborative read (counterpart declaration → session request → live admission → activation), private read, live session establishment + read gate.
- **Delivery:** route candidate → dispatch decision → transport policy → delivery candidate → stdio delivery admission → delivery receipt → sanitized receipt reference.
- **Truth surfaces:** projection envelope (A4), relationship projections (A5), scope isolation proof (A6), host-neutral state (B1), cross-host conformance (B4), Evidence (D-P34), Footprints (D-P35).
- **Shell:** S1 side panel — nav: Enter, Current, Agents, Scopes, Evidence, Footprints, Knowledge Forge, Lore Land World, Tobyworld; status pills; world/guide visuals (B2-P4b P1–P22).

**Key finding:** the governance spine is unusually complete. What is missing is not law — it is *a human's daily loop*. Every surface today answers "what is the state of X?" Almost none answers "what should I do next, and with whom?"

## 3. Challenged assumptions
1. **"Navigation tabs = product."** Nine peer tabs organised by *contract family* (Evidence, Footprints, Scopes) mirror our build history, not user intent. A human thinks in *agents, work, and decisions*. Recommendation: collapse to 4 intent spaces (see BLUEPRINT §2); Evidence/Footprints/Scopes become *lenses* available on any object, not destinations.
2. **"Agents are rows in a registry."** Diamond Temple and Keeper are relationships with continuity. They deserve persistent *identity cards* (face, role, scope, mode, last seen, what they can propose) — the descriptor already carries this data.
3. **"Refusal is the main output."** Footprints showed 69 of 86 lanes refused. Correct law, poor experience if shown raw. Refusals should be grouped as *"why this can't happen yet → what would unlock it"* (the unlocking boundary is already named in each contract).
4. **"Chat is the primary interface."** Chat is weak for governed work. Better primitive: the **Proposal Card** — an agent-authored, human-decided object with scope, evidence lens and a single Approve/Decline that routes to the Bridge ceremony (no authority in the UI, per Authority Matrix).
5. **"Connections = integrations list."** For D-P36, a connection is a *governed relationship* (identity + scope + transport + consent + freshness), not an OAuth tile. Reuse the descriptor/presence/delivery chain instead of inventing a new model.
6. **"Visual world and cockpit are separate."** The Lore Land world (B2-P4b) is the strongest emotional asset. It should be the *ambient background of Home*, where agent presence is visible (Diamond Temple glow, Keeper at the pond edge) — not a separate tab.

## 4. Daily-use scenario (illustrative only — no live state implied)
06:00 Numair opens ToadAid. **Home** shows the pond at dawn; Diamond Temple is lit (live, observed 2 min ago), Keeper is dim (fixture only). A **Today strip** lists: 2 proposals awaiting decision, 1 stale connection, 3 new footprints. He opens a proposal from Keeper ("summarise ToadGang feedback into a lore draft"), taps the *Evidence* lens → sees sources and scope (community, not personal). He approves; the card states plainly "approval recorded — execution needs Bridge ceremony (not active)". Every state is honest; nothing is pretended live.

## 5. Design research principles applied
- Calm technology: ambient status > alerts; one clear next action.
- Progressive disclosure: verdict first, provenance one click deeper.
- Honest affordances: never render a disabled-looking control that implies a capability exists; use "Not active — needs X" chips.
- Consistent object model: every object (agent, proposal, connection, footprint) uses one card anatomy.
- 700px truncation issue (PR #109) solved by the 4-space model: 4 icon+label tabs fit at 136px.

## 6. Risks
- Over-polishing fixtures can imply liveness → mandate the "fixture" watermark token.
- ERC-8004 identity display could be read as trust → show as "observed claim", never "verified" unless D-P9 verification passes.
- Private repo gap (§1) may change Diamond Temple/Keeper recommendations.
