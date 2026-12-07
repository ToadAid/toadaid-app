// Shell S2C2 — Agents identity roster and sheet. Presentation only.
// A pure projection over four committed fixtures (D-P1 presence, D-P24
// registry evidence, D-P25 front face, D-P32 docking lane) into roster
// entries, crest keys and sheet rows. Every fact row names its source file
// and field. Diamond Temple and Keeper are reserved identities: a binding is
// proposed, never established (awaits H1). Nothing here binds, admits, docks,
// verifies, connects, fetches, persists or claims a capability. Selection is
// memory-only; textContent only; every render clears before deriving.
import presenceRecord from "./generated/pond-stage-d-agents-fixture.js";
import registryRecord from "./generated/pond-stage-d-agent-registry.js";
import frontFaceRecord from "./generated/pond-stage-d-generic-agent-front-face.js";
import dockingRecord, { assessPondAgentDockingBrief } from "./generated/pond-stage-d-agent-docking-lane.js";

export const AGENT_IDENTITY_VERSION = "pond-agent-identity-s2c2";

export const SOURCE = Object.freeze({
  presence: "D-P1 presence fixture",
  registry: "D-P24 registry evidence",
  frontFace: "D-P25 front face",
  docking: "D-P32 docking lane",
});

// Canonical D-P32 vocabulary (src/contracts/pond-agent-docking-lane.ts) with
// plain explanations. Order is the contract order.
export const DOCKING_STEPS = Object.freeze([
  ["external_identity_evidence", "external identity evidence", "The agent presents evidence of who it is"],
  ["evidence_verification", "verification", "Pond checks that evidence"],
  ["local_agentid_and_binding_decision", "local AgentId and binding decision", "Pond decides its local id and any binding"],
  ["explicit_scope_relationship", "explicit scope relationship where admitted", "A scope is agreed explicitly"],
  ["capability_eligibility", "capability eligibility", "Which capabilities it could be eligible for"],
  ["separate_current_capability_authorization", "separate current capability authorization", "Each capability is authorized separately, now"],
].map(([stepId, label, plain]) => Object.freeze({ stepId, label, plain })));

export const STEP_POSTURE_TEXT = "declared, not performed";
export const NOT_VERIFIED = "Not verified here";
export const DOCKING_NOTE = "The docking reference applies to remote and community agents.";
export const RESERVED_LINE = (target) => `Reserved identity, proposed binding to ${target} not established (awaits H1)`;

const PROFILE_TEXT = Object.freeze({
  personal_agent: "Personal agent",
  specialist_agent: "Specialist agent",
  community_agent: "Community agent",
  project_agent: "Project agent",
  remote_external_agent: "Remote external agent",
});

const CREST_OF_PROFILE = Object.freeze({
  personal_agent: "personal",
  specialist_agent: "specialist",
  community_agent: "community",
  project_agent: "project",
  remote_external_agent: "remote",
});
export const NATIVE_CRESTS = Object.freeze(["native-diamond", "native-keeper"]);

// Pond's own descriptive lines. Never a claim; rendered in a separate block.
const DESCRIPTION = Object.freeze({
  "reserved:diamond-temple": "A quiet hall of facets, held open for the day its name can be earned.",
  "reserved:keeper": "A lantern by the gate, waiting for a keeper to be named.",
  default: "Pond keeps a place for this agent and describes nothing beyond what the fixture says.",
});

const str = (v) => typeof v === "string" && v.length > 0 && v.length <= 200;
const row = (label, value, source, field) => Object.freeze({ label, value: String(value), source, field });
const claim = (label, declared, source, field) => Object.freeze({ label, declared: String(declared), verifiedHere: NOT_VERIFIED, source, field });
const readSafe = (fn) => { try { return fn(); } catch { return null; } };

const isNone = (r) => r && r.authority === "none";

const fromPresence = (rec) => {
  if (!isNone(rec) || !Array.isArray(rec.agents)) return null;
  const out = [];
  for (const [i, a] of rec.agents.entries()) {
    if (!a || !str(a.agentRef) || !str(a.label) || !PROFILE_TEXT[a.profileClass]) return null;
    const f = (name) => `agents[${i}].${name}`;
    out.push({
      key: `presence:${a.agentRef}`, name: a.label, kind: "fixture", crest: CREST_OF_PROFILE[a.profileClass],
      subtitle: PROFILE_TEXT[a.profileClass], dockingBrief: null,
      descriptor: [
        row("Fixture id", a.agentRef, SOURCE.presence, f("agentRef")),
        row("Profile", PROFILE_TEXT[a.profileClass], SOURCE.presence, f("profileClass")),
        row("Presence", a.presenceStatus, SOURCE.presence, f("presenceStatus")),
        row("Transport", a.transport, SOURCE.presence, f("transport")),
      ],
      claims: [claim("Identity claim", a.identityClaimStatus, SOURCE.presence, f("identityClaimStatus"))],
    });
  }
  return out;
};

const fromRegistry = (rec) => {
  if (!isNone(rec) || !str(rec.registrationName) || !str(rec.agentEvidenceRef)) return null;
  return [
    row("Registration name", rec.registrationName, SOURCE.registry, "registrationName"),
    row("Registration evidence", rec.agentEvidenceRef, SOURCE.registry, "agentEvidenceRef"),
    row("On-chain slot", rec.onchainEvidenceSlotStatus, SOURCE.registry, "onchainEvidenceSlotStatus"),
  ];
};

const fromFrontFace = (rec) => {
  if (!isNone(rec) || !Array.isArray(rec.projections)) return null;
  const out = [];
  for (const [i, p] of rec.projections.entries()) {
    if (!p || p.authority !== "none" || !str(p.agentId) || !str(p.displayName) || !PROFILE_TEXT[p.profile]) return null;
    const f = (name) => `projections[${i}].${name}`;
    const caps = Array.isArray(p.declaredCapabilityRefs) ? p.declaredCapabilityRefs.filter(str) : [];
    out.push({
      key: `front:${p.agentId}`, agentId: p.agentId, name: p.displayName, kind: "fixture", crest: CREST_OF_PROFILE[p.profile],
      subtitle: PROFILE_TEXT[p.profile], dockingBrief: null,
      descriptor: [
        row("Fixture id", p.agentId, SOURCE.frontFace, f("agentId")),
        row("Profile", PROFILE_TEXT[p.profile], SOURCE.frontFace, f("profile")),
        ...(str(p.installationId) ? [row("Installation", p.installationId, SOURCE.frontFace, f("installationId"))] : []),
        row("Connection state", p.connectionState, SOURCE.frontFace, f("connectionState")),
      ],
      claims: [
        claim("Admission", p.admissionState, SOURCE.frontFace, f("admissionState")),
        ...caps.map((c) => claim("Declared capability", c, SOURCE.frontFace, f("declaredCapabilityRefs"))),
      ],
    });
  }
  return out;
};

const dockingSequence = (brief) => {
  const a = readSafe(() => assessPondAgentDockingBrief({ brief }));
  const seq = a?.sequence;
  if (!Array.isArray(seq) || seq.length !== DOCKING_STEPS.length) return null;
  for (const [i, s] of seq.entries()) {
    if (s?.stepId !== DOCKING_STEPS[i].stepId || s.stepLabel !== DOCKING_STEPS[i].label || s.stepPosture !== "declared_not_performed") return null;
  }
  return DOCKING_STEPS.map((s) => Object.freeze({ ...s, posture: STEP_POSTURE_TEXT, reached: false }));
};

const fromDocking = (rec) => {
  if (!isNone(rec) || !Array.isArray(rec.briefs)) return null;
  const out = [];
  for (const [i, b] of rec.briefs.entries()) {
    if (!b || b.authority !== "none" || !str(b.agentId) || !str(b.displayName) || !PROFILE_TEXT[b.profile]) return null;
    const steps = dockingSequence(b);
    if (!steps) return null;
    const f = (name) => `briefs[${i}].${name}`;
    out.push({
      key: `dock:${b.agentId}`, agentId: b.agentId, name: b.displayName, kind: "fixture", crest: CREST_OF_PROFILE[b.profile],
      subtitle: PROFILE_TEXT[b.profile], dockingBrief: steps,
      descriptor: [
        row("Fixture id", b.agentId, SOURCE.docking, f("agentId")),
        row("Profile", PROFILE_TEXT[b.profile], SOURCE.docking, f("profile")),
        row("Requested scope", b.requestedScopeRelationshipRef, SOURCE.docking, f("requestedScopeRelationshipRef")),
      ],
      claims: [
        claim("Admission", b.admissionState, SOURCE.docking, f("admissionState")),
        ...(Array.isArray(b.presentedEvidence) ? b.presentedEvidence : []).filter((e) => str(e?.presentedRef))
          .map((e) => claim(`Presented evidence (${e.evidenceClass})`, e.presentedRef, SOURCE.docking, f("presentedEvidence"))),
      ],
    });
  }
  return out;
};

const finish = (e) => Object.freeze({
  ...e,
  description: DESCRIPTION[e.key] ?? DESCRIPTION.default,
  descriptor: Object.freeze(e.descriptor),
  claims: Object.freeze(e.claims),
  docking: e.dockingBrief ? Object.freeze({ applies: true, steps: Object.freeze(e.dockingBrief) }) : Object.freeze({ applies: false, note: DOCKING_NOTE }),
});

export const defaultIdentitySources = Object.freeze({
  presence: () => presenceRecord,
  registry: () => registryRecord,
  frontFace: () => frontFaceRecord,
  docking: () => dockingRecord,
});

// Returns { ok, entries, unavailable }. A malformed or throwing source drops
// all of its entries and is listed as unavailable; nothing is invented.
export const projectAgentIdentities = (sources = defaultIdentitySources) => {
  const unavailable = [];
  const take = (name, project) => {
    const r = readSafe(() => project(sources[name]()));
    if (!r) unavailable.push(SOURCE[name]);
    return r;
  };
  const presence = take("presence", fromPresence) ?? [];
  const registry = take("registry", fromRegistry);
  const front = take("frontFace", fromFrontFace) ?? [];
  const docking = take("docking", fromDocking) ?? [];

  const dockIds = new Set(docking.map((d) => d.agentId));
  const fixtures = [...front.filter((p) => !dockIds.has(p.agentId)), ...presence, ...docking];
  if (registry) {
    const desk = presence.find((p) => p.key === "presence:agent:fixture:stage-d-p0:trading-desk-agent0");
    if (desk) desk.descriptor.push(...registry);
  }
  const agent0 = front.find((p) => p.agentId === "toadaid.agent0");

  const reserved = [
    {
      key: "reserved:diamond-temple", name: "Diamond Temple", kind: "reserved", crest: "native-diamond",
      subtitle: "Reserved identity", dockingBrief: null,
      reservedLine: RESERVED_LINE("Agent0"),
      descriptor: agent0
        ? [row("References descriptor", `${agent0.name} (${agent0.agentId})`, SOURCE.frontFace, agent0.descriptor[0].field)]
        : [row("References descriptor", "Agent0 descriptor unavailable here", SOURCE.frontFace, "projections")],
      claims: [],
    },
    {
      key: "reserved:keeper", name: "Keeper", kind: "reserved", crest: "native-keeper",
      subtitle: "Reserved identity", dockingBrief: null,
      reservedLine: RESERVED_LINE("a Pond agent"),
      descriptor: [row("Descriptor", "No descriptor in this build", "This build", "none")],
      claims: [],
    },
  ];
  const entries = Object.freeze([...reserved, ...fixtures].map(finish));
  return Object.freeze({ ok: unavailable.length === 0, entries, unavailable: Object.freeze(unavailable) });
};

// ---- DOM ----
let state = null; // { doc, root, entries, selected } — memory only

const el = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
};

const crestNode = (doc, entry) => {
  const c = el(doc, "span", `agent-crest crest-${entry.crest}`);
  c.setAttribute("aria-hidden", "true");
  c.dataset.crest = entry.crest;
  c.append(el(doc, "span", "agent-crest-mark", entry.name.slice(0, 1)));
  c.append(el(doc, "span", "agent-crest-reflection", entry.name.slice(0, 1)));
  return c;
};

const factList = (doc, rows) => {
  const dl = el(doc, "dl", "identity-facts");
  for (const r of rows) {
    const d = el(doc, "div");
    const dd = el(doc, "dd");
    dd.append(el(doc, "span", "identity-fact-value", r.value), el(doc, "small", "identity-source", `${r.source} · ${r.field}`));
    d.append(el(doc, "dt", null, r.label), dd);
    dl.append(d);
  }
  return dl;
};

export const renderSheet = (doc, sheet, entry) => {
  sheet.replaceChildren();
  sheet.dataset.identityKind = entry ? entry.kind : "none";
  if (!entry) {
    sheet.append(el(doc, "p", "identity-empty", "Identity sheet unavailable here."));
    return;
  }
  const head = el(doc, "header", "identity-sheet-head");
  const titles = el(doc, "div");
  titles.append(el(doc, "span", "eyebrow", entry.subtitle), el(doc, "h3", null, entry.name));
  head.append(crestNode(doc, entry), titles);
  sheet.append(head);
  if (entry.reservedLine) sheet.append(el(doc, "p", "identity-reserved-line", entry.reservedLine));

  const desc = el(doc, "section", "identity-section identity-descriptor");
  desc.dataset.identityBlock = "descriptor";
  desc.append(el(doc, "h4", null, "Descriptor"), factList(doc, entry.descriptor));
  sheet.append(desc);

  const claims = el(doc, "section", "identity-section identity-claims");
  claims.dataset.identityBlock = "claims";
  claims.append(el(doc, "h4", null, "Declared / Verified here"));
  if (entry.claims.length === 0) {
    claims.append(el(doc, "p", "identity-note", "No claims in this build."));
  } else {
    const table = el(doc, "table", "identity-claim-table");
    const thead = el(doc, "thead");
    const hr = el(doc, "tr");
    for (const h of ["Claim", "Declared", "Verified here", "Source"]) hr.append(el(doc, "th", null, h));
    thead.append(hr);
    const tbody = el(doc, "tbody");
    for (const c of entry.claims) {
      const tr = el(doc, "tr");
      tr.append(el(doc, "td", null, c.label), el(doc, "td", null, c.declared), el(doc, "td", "identity-unverified", c.verifiedHere), el(doc, "td", "identity-source", `${c.source} · ${c.field}`));
      tbody.append(tr);
    }
    table.append(thead, tbody);
    claims.append(table);
  }
  sheet.append(claims);

  const dock = el(doc, "section", "identity-section identity-docking");
  dock.dataset.identityBlock = "docking";
  dock.append(el(doc, "h4", null, "Remote and community docking reference"));
  if (entry.docking.applies) {
    dock.append(el(doc, "p", "identity-note", `${SOURCE.docking}. No step is performed for any agent.`));
    const ol = el(doc, "ol", "identity-steps");
    for (const s of entry.docking.steps) {
      const li = el(doc, "li", "identity-step");
      li.dataset.stepId = s.stepId;
      li.dataset.stepReached = "false";
      li.append(el(doc, "strong", null, s.label), el(doc, "span", "identity-step-plain", s.plain), el(doc, "small", "identity-step-posture", s.posture));
      ol.append(li);
    }
    dock.append(ol);
  } else {
    dock.append(el(doc, "p", "identity-note", entry.docking.note));
  }
  sheet.append(dock);

  const persona = el(doc, "aside", "identity-section identity-personality");
  persona.dataset.identityBlock = "personality";
  persona.append(el(doc, "h4", null, "Pond's description"), el(doc, "p", null, entry.description), el(doc, "small", "identity-note", "Written by Pond. Not a claim about this agent."));
  sheet.append(persona);
};

export const selectIdentity = (key) => {
  if (!state) return false;
  const entry = state.entries.find((e) => e.key === key) ?? null;
  state.selected = entry ? entry.key : null;
  for (const b of state.root.querySelectorAll("[data-identity-key]")) {
    b.setAttribute("aria-pressed", String(b.dataset.identityKey === state.selected));
  }
  const sheet = state.root.querySelector("[data-agent-identity-sheet]");
  if (sheet) renderSheet(state.doc, sheet, entry);
  return !!entry;
};

export const renderAgentIdentity = (doc, root, sources = defaultIdentitySources) => {
  const roster = root.querySelector("[data-agent-identity-roster]");
  const sheet = root.querySelector("[data-agent-identity-sheet]");
  const status = root.querySelector("[data-agent-identity-status]");
  roster?.replaceChildren();
  sheet?.replaceChildren();
  if (status) status.textContent = "";
  state = null;
  if (!roster || !sheet) return null;
  const projected = readSafe(() => projectAgentIdentities(sources));
  if (!projected) {
    if (status) status.textContent = "Identity roster unavailable here.";
    renderSheet(doc, sheet, null);
    return null;
  }
  state = { doc, root, entries: projected.entries, selected: null };
  for (const e of projected.entries) {
    const li = el(doc, "li", `identity-roster-item is-${e.kind}`);
    const b = el(doc, "button", "identity-roster-button");
    b.type = "button";
    b.dataset.identityKey = e.key;
    b.setAttribute("aria-pressed", "false");
    const label = el(doc, "span", "identity-roster-label");
    label.append(el(doc, "strong", null, e.name), el(doc, "small", null, e.subtitle));
    b.append(crestNode(doc, e), label);
    b.addEventListener("click", () => selectIdentity(e.key));
    li.append(b);
    roster.append(li);
  }
  if (status && projected.unavailable.length) status.textContent = `Unavailable here: ${projected.unavailable.join(", ")}.`;
  selectIdentity(projected.entries[0]?.key);
  return projected;
};

export const initAgentIdentity = (doc) => {
  const root = doc.querySelector("[data-agent-identity]");
  if (!root) return false;
  return !!renderAgentIdentity(doc, root);
};
