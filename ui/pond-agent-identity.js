// Shell S2C2 — Agents identity roster and sheet. Presentation only.
// A pure projection over four committed fixtures (D-P1 presence, D-P24
// registry evidence, D-P25 front face, D-P32 docking lane) into roster
// entries, crest keys and sheet rows. Every fact row names its source file
// and field. H2-K1: Diamond Temple is a Director-approved environment concept
// (not an agent, identity or deployment) shown with its related ecosystem
// components, each citing its own source; Keeper is an owner-controlled Pond
// Agent session identity with no current session evidence. Their copy is
// static and never derived from fixtures. Nothing here binds, admits, docks,
// verifies, connects, fetches, persists or claims a capability. Selection is
// memory-only; textContent only; every render clears before deriving.
//
// S2C2-R1 fixture integrity: each supplied source is read ONCE into a bounded
// null-prototype snapshot (the D-P34-R1 discipline) and accepted only when it
// equals the committed record exactly. A substituted, modified, malformed,
// duplicated or hostile record is "not the fixture": its source is listed as
// unavailable and contributes nothing. Every projected value comes from the
// snapshot, never from the supplied object.
import presenceRecord from "./generated/pond-stage-d-agents-fixture.js";
import registryRecord from "./generated/pond-stage-d-agent-registry.js";
import frontFaceRecord from "./generated/pond-stage-d-generic-agent-front-face.js";
import dockingRecord, { assessPondAgentDockingBrief } from "./generated/pond-stage-d-agent-docking-lane.js";

export const AGENT_IDENTITY_VERSION = "pond-agent-identity-h2-k1";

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

// ---- H2-K1 static vocabulary (Director-approved; never fixture-derived) ----
export const CONCEPT_LINE = "An environment concept. Not an agent, not a canonical identity, and not a verified deployed environment.";
export const CONCEPT_SUBTITLE = "Environment concept";
export const KEEPER_SUBTITLE = "Owner-controlled Pond Agent session identity";
export const KEEPER_SHORT = "Owner-controlled session";
export const KEEPER_LINE = "An owner-controlled Pond Agent session identity. No current session is shown or implied.";
export const NOT_ESTABLISHED = "Not established here";
export const AUTHORITY_NONE = "None — presentation only";
export const COMPONENTS_HEADING = "Related ecosystem components";
export const TOPOLOGY_NOTE = "This vocabulary does not describe runtime topology or activation.";
export const AXIS_LABELS = Object.freeze(["Evidence", "Runtime", "Identity binding", "Authority"]);
const axes = (evidence) => Object.freeze([evidence, NOT_ESTABLISHED, NOT_ESTABLISHED, AUTHORITY_NONE]
  .map((value, i) => Object.freeze({ label: AXIS_LABELS[i], value })));
const component = (name, meaning, disposition, source) => Object.freeze({ name, meaning, disposition, source });
// Six components in Director order; each cites its own source and disposition.
export const DIAMOND_COMPONENTS = Object.freeze([
  component("Diamond Home", "Persistent guest environment", "Reviewed redacted excerpt", "ToadAid/Agent0 @ b8aa456 · diamond_home/README.md L1–5, L31–33"),
  component("Diamond Temple Desktop", "Demonstration and readiness machinery", "Reviewed redacted excerpt", "ToadAid/Agent0 @ b8aa456 · diamond_temple_desktop/README.md L3–6, L41"),
  component("Diamond Agent0", "Intelligence display designation", "Exact committed source", "ToadAid/Agent0 @ b8aa456 · docs/toadaid/IDENTITY_DOCTRINE.md §1"),
  component("Diamond OS", "Engine designation", "Exact committed source", "ToadAid/Agent0 @ b8aa456 · docs/toadaid/IDENTITY_DOCTRINE.md §1"),
  component("Agent Zero", "Inherited upstream framework", "Exact committed source", "ToadAid/Agent0 @ b8aa456 · docs/toadaid/UPSTREAM_PROVENANCE.md"),
  component("Sentinel", "Separately governed protection and evidence system", "Director summary", "ToadAid/toadaid-sentinel @ 98314df · SEN-DT-001-DIAMOND-SHIELD-BLUEPRINT.md"),
]);
export const CONCEPT_SOURCE = "H1-SUPPLEMENTAL-RECONCILIATION-001 (accepted) · Director decision H2-K1-DESIGN-001";
export const CONCEPT_NOTE = "Written by Pond. Not a claim about this environment concept.";
export const KEEPER_SOURCE = "ToadAid/toadaid-pond-agent @ 1b90f8b · server/lib/keeper_session/owner_control.js L1–15";
// Presentation context by accepted fixture key only (Director D1). The D-P25
// Agent0 fixture keeps its own label; no Diamond context is attached to it.
const CONTEXT_OF_KEY = Object.freeze({
  "presence:agent:fixture:stage-d-p0:trading-desk-agent0": Object.freeze({ text: "Trading Desk context", tone: "desk" }),
  "front:toadaid.agent0": Object.freeze({ text: "D-P25 fixture", tone: "fixture" }),
});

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
// Committed presence refs that are unfilled slots: drawn as a dotted ring.
const SLOT_REFS = new Set(["agent:fixture:stage-d-p0:community-agent-slot", "agent:fixture:stage-d-p0:project-agent-slot"]);
export const CREST_KINDS = Object.freeze(["native-diamond", "native-keeper", "personal", "specialist", "community", "project", "remote", "slot"]);

// ---- Bounded snapshot and exact-record comparison (D-P34-R1 discipline) ----
const MAX_DEPTH = 8;
const MAX_NODES = 800;
const MAX_STRING = 240;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const snapshot = (value) => {
  let nodes = 0;
  const walk = (input, depth) => {
    nodes += 1;
    if (nodes > MAX_NODES || depth > MAX_DEPTH) throw new Error("bounds");
    if (input === null) return null;
    const kind = typeof input;
    if (kind === "boolean") return input;
    if (kind === "number") { if (!Number.isFinite(input)) throw new Error("number"); return input; }
    if (kind === "string") { if (input.length > MAX_STRING) throw new Error("string"); return input; }
    if (kind !== "object") throw new Error("type");
    const isArray = Array.isArray(input);
    const proto = Object.getPrototypeOf(input);
    if (isArray ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) throw new Error("prototype");
    if (Object.getOwnPropertySymbols(input).length > 0) throw new Error("symbol");
    const keys = Object.getOwnPropertyNames(input).filter((key) => !(isArray && key === "length"));
    const out = isArray ? [] : Object.create(null);
    for (const key of keys) {
      if (FORBIDDEN_KEYS.has(key)) throw new Error("prototype-key");
      const d = Object.getOwnPropertyDescriptor(input, key);
      if (!d || !("value" in d) || !d.enumerable) throw new Error("accessor");
      if (isArray && !/^(0|[1-9]\d*)$/.test(key)) throw new Error("array-key");
      out[key] = walk(d.value, depth + 1);
    }
    if (isArray && Object.keys(out).length !== input.length) throw new Error("sparse");
    return out;
  };
  return walk(value, 0);
};

const sameData = (a, b) => {
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).sort();
  const kb = Object.keys(b).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && sameData(a[k], b[k]));
};

const noDuplicates = (ids) => ids.every(str) && new Set(ids).size === ids.length;

// Pond's own descriptive lines. Never a claim; rendered in a separate block.
const DESCRIPTION = Object.freeze({
  "reserved:diamond-temple": "A quiet hall of facets, held open for the day its name can be earned.",
  "reserved:keeper": "A lantern by the gate, kept by its owner.",
  default: "Pond keeps a place for this agent and describes nothing beyond what the fixture says.",
});

const str = (v) => typeof v === "string" && v.length > 0 && v.length <= 200;
const row = (label, value, source, field) => Object.freeze({ label, value: String(value), source, field });
const claim = (label, declared, source, field) => Object.freeze({ label, declared: String(declared), verifiedHere: NOT_VERIFIED, source, field });
const readSafe = (fn) => { try { return fn(); } catch { return null; } };

const isNone = (r) => r && r.authority === "none";

const fromPresence = (rec) => {
  if (!isNone(rec) || !Array.isArray(rec.agents) || !noDuplicates(rec.agents.map((a) => a?.agentRef))) return null;
  const out = [];
  for (const [i, a] of rec.agents.entries()) {
    if (!a || !str(a.agentRef) || !str(a.label) || !PROFILE_TEXT[a.profileClass]) return null;
    const f = (name) => `agents[${i}].${name}`;
    out.push({
      key: `presence:${a.agentRef}`, name: a.label, kind: "fixture", crest: SLOT_REFS.has(a.agentRef) ? "slot" : CREST_OF_PROFILE[a.profileClass],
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
  if (!isNone(rec) || !Array.isArray(rec.projections) || !noDuplicates(rec.projections.map((p) => p?.agentId))) return null;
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
  if (!isNone(rec) || !Array.isArray(rec.briefs) || !noDuplicates(rec.briefs.map((b) => b?.agentId))) return null;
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
  context: CONTEXT_OF_KEY[e.key] ?? null,
  descriptor: Object.freeze(e.descriptor),
  claims: Object.freeze(e.claims),
  docking: e.dockingBrief ? Object.freeze({ applies: true, steps: Object.freeze(e.dockingBrief) }) : Object.freeze({ applies: false, note: DOCKING_NOTE }),
});

const COMMITTED = Object.freeze({
  presence: presenceRecord, registry: registryRecord, frontFace: frontFaceRecord, docking: dockingRecord,
});

export const defaultIdentitySources = Object.freeze({
  presence: () => presenceRecord,
  registry: () => registryRecord,
  frontFace: () => frontFaceRecord,
  docking: () => dockingRecord,
});

// Returns { ok, entries, unavailable }. A source that is not exactly the
// committed record (malformed, modified, substituted, duplicated, hostile or
// throwing) drops all of its entries and is listed as unavailable; nothing is
// invented. Duplicate keys across sources also fail closed.
export const projectAgentIdentities = (sources = defaultIdentitySources) => {
  const unavailable = [];
  const take = (name, project) => {
    const r = readSafe(() => {
      const candidate = snapshot(sources[name]());
      if (!sameData(candidate, snapshot(COMMITTED[name]))) return null;
      return project(candidate);
    });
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

  // Static concept and session entries: independent of fixture availability.
  const reserved = [
    {
      key: "reserved:diamond-temple", name: "Diamond Temple", kind: "concept", crest: "native-diamond",
      subtitle: CONCEPT_SUBTITLE, dockingBrief: null, reservedLine: CONCEPT_LINE,
      components: DIAMOND_COMPONENTS, axes: axes("Director-approved concept"), sourceLine: CONCEPT_SOURCE,
      descriptor: [], claims: [],
    },
    {
      key: "reserved:keeper", name: "Keeper", kind: "session", crest: "native-keeper",
      subtitle: KEEPER_SUBTITLE, shortSubtitle: KEEPER_SHORT, dockingBrief: null, reservedLine: KEEPER_LINE,
      components: null, axes: axes("Documented in source"), sourceLine: KEEPER_SOURCE,
      descriptor: [row("Session", NOT_ESTABLISHED, "This build", "none")], claims: [],
    },
  ];
  const all = [...reserved, ...fixtures];
  if (new Set(all.map((e) => e.key)).size !== all.length) {
    return Object.freeze({ ok: false, entries: Object.freeze(reserved.map(finish)), unavailable: Object.freeze(Object.values(SOURCE)) });
  }
  const entries = Object.freeze(all.map(finish));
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

// Crest artwork: tiny local SVG on a 40×40 grid. Pure presentation; the
// shape names a kind of identity, never a status. [tag, attributes, class].
const CREST_ART = Object.freeze({
  // Faceted gold prism.
  "native-diamond": [
    ["path", { d: "M20 5 L32 15 L20 35 L8 15 Z" }, "fill"],
    ["path", { d: "M8 15 H32 M14 15 L20 5 L26 15 M14 15 L20 35 L26 15" }, "line"],
    ["path", { d: "M20 5 L26 15 L20 35 Z" }, "shade"],
  ],
  // Lantern arch: a gate with a small flame held inside.
  "native-keeper": [
    ["path", { d: "M10 34 V19 A10 10 0 0 1 30 19 V34" }, "line"],
    ["path", { d: "M15 34 V21 A5 5 0 0 1 25 21 V34" }, "line soft"],
    ["path", { d: "M20 22 C23 25 22.5 29 20 30 C17.5 29 17 25 20 22 Z" }, "fill"],
    ["path", { d: "M7 34 H33" }, "line"],
  ],
  // Lotus.
  personal: [
    ["path", { d: "M20 9 C25 15 25 23 20 29 C15 23 15 15 20 9 Z" }, "fill"],
    ["path", { d: "M20 29 C14 28 9 23 8 16 C14 17 18 22 20 29 Z" }, "line"],
    ["path", { d: "M20 29 C26 28 31 23 32 16 C26 17 22 22 20 29 Z" }, "line"],
    ["path", { d: "M10 32 C16 30 24 30 30 32" }, "line soft"],
  ],
  // Four-point compass star.
  specialist: [
    ["path", { d: "M20 6 L23 17 L34 20 L23 23 L20 34 L17 23 L6 20 L17 17 Z" }, "fill"],
    ["circle", { cx: "20", cy: "20", r: "13" }, "line soft"],
  ],
  // Ripples.
  community: [
    ["circle", { cx: "20", cy: "20", r: "3" }, "fill"],
    ["circle", { cx: "20", cy: "20", r: "8" }, "line"],
    ["circle", { cx: "20", cy: "20", r: "13" }, "line soft"],
  ],
  // Hex lattice.
  project: [
    ["path", { d: "M20 7 L31 13.5 V26.5 L20 33 L9 26.5 V13.5 Z" }, "line"],
    ["path", { d: "M20 14 L25.5 17 V23 L20 26 L14.5 23 V17 Z" }, "fill"],
  ],
  // Dashed portal.
  remote: [
    ["ellipse", { cx: "20", cy: "20", rx: "10", ry: "14" }, "line dashed"],
    ["path", { d: "M14 26 C17 21 23 21 26 26" }, "line soft"],
    ["circle", { cx: "20", cy: "16", r: "2.5" }, "fill"],
  ],
  // Dotted ring: a place held, nothing in it.
  slot: [
    ["circle", { cx: "20", cy: "20", r: "12" }, "line dotted"],
  ],
});
const SVG_NS = "http://www.w3.org/2000/svg";

const crestArt = (doc, crest) => {
  const svg = doc.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "crest-art");
  for (const [tag, attrs, cls] of CREST_ART[crest] ?? CREST_ART.slot) {
    const n = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.setAttribute("class", `crest-${cls.split(" ").join(" crest-")}`);
    svg.append(n);
  }
  return svg;
};

// The reflection is a ghost copy of the same crest: presentation only, never
// verification, for every identity including Diamond Temple.
const crestNode = (doc, entry) => {
  const c = el(doc, "span", `agent-crest crest-${entry.crest}`);
  c.setAttribute("aria-hidden", "true");
  c.dataset.crest = entry.crest;
  const mark = el(doc, "span", "agent-crest-mark");
  mark.append(crestArt(doc, entry.crest));
  const ghost = el(doc, "span", "agent-crest-reflection");
  ghost.append(crestArt(doc, entry.crest));
  c.append(mark, ghost);
  return c;
};

const contextChip = (doc, ctx) => {
  const c = el(doc, "span", `identity-context-chip is-${ctx.tone}`, ctx.text);
  c.dataset.identityContext = ctx.tone;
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
  if (entry.context) sheet.append(contextChip(doc, entry.context));
  if (entry.reservedLine) sheet.append(el(doc, "p", "identity-reserved-line", entry.reservedLine));

  if (entry.components) {
    const comp = el(doc, "section", "identity-section identity-components");
    comp.dataset.identityBlock = "components";
    const ul = el(doc, "ul", "identity-component-list");
    for (const c of entry.components) {
      const li = el(doc, "li", "identity-component");
      li.append(el(doc, "strong", null, c.name), el(doc, "span", "identity-component-meaning", c.meaning),
        el(doc, "span", "identity-component-disposition", c.disposition), el(doc, "small", "identity-source", c.source));
      ul.append(li);
    }
    comp.append(el(doc, "h4", null, COMPONENTS_HEADING), ul, el(doc, "p", "identity-note", TOPOLOGY_NOTE));
    sheet.append(comp);
  }
  if (entry.axes) {
    const ax = el(doc, "dl", "identity-axes");
    ax.dataset.identityBlock = "axes";
    for (const a of entry.axes) {
      const d = el(doc, "div");
      d.append(el(doc, "dt", null, a.label), el(doc, "dd", null, a.value));
      ax.append(d);
    }
    sheet.append(ax);
    if (entry.sourceLine) sheet.append(el(doc, "small", "identity-source identity-source-line", entry.sourceLine));
  }

  if (entry.descriptor.length) {
    const desc = el(doc, "section", "identity-section identity-descriptor");
    desc.dataset.identityBlock = "descriptor";
    desc.append(el(doc, "h4", null, "Descriptor"), factList(doc, entry.descriptor));
    sheet.append(desc);
  }

  const claims = el(doc, "section", "identity-section identity-claims");
  claims.dataset.identityBlock = "claims";
  claims.append(el(doc, "h4", null, "Declared / Verified here"));
  if (entry.kind === "concept") {
    claims.append(el(doc, "p", "identity-note", "Not an agent: no agent claims apply to an environment concept."));
  } else if (entry.claims.length === 0) {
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
    dock.append(el(doc, "p", "identity-note", entry.kind === "concept" ? "Not an agent: docking does not apply to an environment concept." : entry.docking.note));
  }
  sheet.append(dock);

  const persona = el(doc, "aside", "identity-section identity-personality");
  persona.dataset.identityBlock = "personality";
  persona.append(el(doc, "h4", null, "Pond's description"), el(doc, "p", null, entry.description), el(doc, "small", "identity-note", entry.kind === "concept" ? CONCEPT_NOTE : "Written by Pond. Not a claim about this agent."));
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
    label.append(el(doc, "strong", null, e.name), el(doc, "small", "identity-roster-subtitle", e.subtitle));
    if (e.shortSubtitle) {
      const short = el(doc, "small", "identity-roster-short", e.shortSubtitle);
      short.setAttribute("aria-hidden", "true");
      label.append(short);
    }
    if (e.context) label.append(contextChip(doc, e.context));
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
