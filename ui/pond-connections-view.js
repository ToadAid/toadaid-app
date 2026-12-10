// Stage D-P36 — the Connections view.
// Fill-once fixture presentation of connection posture: what is declared versus
// established, which identity and admission prerequisites remain, what the
// provider boundary still owes, why each connection is unavailable, and what
// evidence would legitimately satisfy it. Composes committed D-P25, D-P32 and
// D-P20 fixtures only. textContent-only; no selector, no listener, no network,
// no storage, no connection.
//
// H2-C1 adds the intake-framing boundary card: the declared Stage 55A channel
// ordering and its R1 reconciliation, shown strictly as declarations — ordering
// is not verified by this projection, an assigned responsibility is shown apart
// from runtime implementation (not established here), and no producer
// establishes authority.
//
// Hostile-input discipline (D-P34-R1): the supplied source is read ONCE into a
// bounded plain-data snapshot built from null-prototype objects, refusing
// __proto__, constructor and prototype keys, accessors, symbols, exotic
// prototypes, sparse arrays, cycles and oversized values. Every check and every
// rendered value comes from that snapshot only.
import record from "./generated/pond-stage-d-connections.js";

const POSTURES = ["declared_only", "awaiting_admission", "admitted_fixture"];
const TYPE_LABEL = {
  front_face: "Agent front face",
  docking_request: "Docking request",
  front_face_and_docking_request: "Front face + docking request",
};
const MAX_DEPTH = 6;
const MAX_NODES = 1200;
const MAX_STRING = 240;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

// Bounded structural copy. Throws on anything that is not plain data.
const snapshot = (value) => {
  let nodes = 0;
  const walk = (input, depth) => {
    nodes += 1;
    if (nodes > MAX_NODES || depth > MAX_DEPTH) throw new Error("bounds");
    if (input === null) return null;
    const kind = typeof input;
    if (kind === "boolean") return input;
    if (kind === "number") {
      if (!Number.isFinite(input)) throw new Error("number");
      return input;
    }
    if (kind === "string") {
      if (input.length > MAX_STRING) throw new Error("string");
      return input;
    }
    if (kind !== "object") throw new Error("type");
    const isArray = Array.isArray(input);
    const proto = Object.getPrototypeOf(input);
    if (isArray ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) {
      throw new Error("prototype");
    }
    if (Object.getOwnPropertySymbols(input).length > 0) throw new Error("symbol");
    const keys = Object.getOwnPropertyNames(input).filter((key) => !(isArray && key === "length"));
    // Null-prototype objects: no own key can rewire the snapshot's prototype.
    const out = isArray ? [] : Object.create(null);
    for (const key of keys) {
      if (FORBIDDEN_KEYS.has(key)) throw new Error("prototype-key");
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) throw new Error("accessor");
      if (isArray && !/^(0|[1-9]\d*)$/.test(key)) throw new Error("array-key");
      out[key] = walk(descriptor.value, depth + 1);
    }
    if (isArray && Object.keys(out).length !== input.length) throw new Error("sparse");
    return out;
  };
  return walk(value, 0);
};

const sameData = (left, right) => {
  if (left === null || right === null || typeof left !== "object" || typeof right !== "object") {
    return left === right;
  }
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  const leftKeys = Object.keys(left).sort();
  const rightKeys = Object.keys(right).sort();
  if (leftKeys.length !== rightKeys.length) return false;
  return leftKeys.every((key, index) =>
    key === rightKeys[index] && sameData(left[key], right[key]));
};

const text = (doc, tag, className, value) => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  node.textContent = String(value);
  return node;
};

const plain = (value) => String(value).replaceAll("_", " ");

const FRAMING_CLASSES = ["trusted_runtime_configuration", "operator_task_input", "conversation_context", "retrieved_evidence", "canonical_memory", "provider_output", "authority_decisions"];
const FAIL_CLOSED = ["unsupported_trusted_framing", "unknown_channel_precedence", "provider_incompatible", "insufficient_evidence"];
const HEX40 = /^[0-9a-f]{40}$/;

const validIntakeFraming = (f) =>
  f?.contractVersion === "pond-connections-intake-framing-h2-c1" &&
  f.activation === "NOT_INCLUDED" && f.authority === "none" &&
  f.intakeRuntime === "no_intake_runtime_in_this_projection" && f.identityBinding === "not_established" &&
  f.sourceBinding?.posture === "source_binding_not_runtime_identity_proof" &&
  HEX40.test(f.sourceBinding.commit) && HEX40.test(f.sourceBinding.framingBlob) && HEX40.test(f.sourceBinding.reconciliationBlob) &&
  f.ordering?.verifiedRuntimePrecedence === "not_verified" &&
  f.ordering.posture === "declared_channel_ordering_only" &&
  Array.isArray(f.ordering.declared) && f.ordering.declared.length === 7 &&
  f.ordering.declared.every((id, i) => id === FRAMING_CLASSES[i]) &&
  Array.isArray(f.channels) && f.channels.length === 7 &&
  f.channels.every((c, i) => c?.id === FRAMING_CLASSES[i] &&
    c.channelAuthority === "not_established_by_producer" && FAIL_CLOSED.includes(c.whenUnknown) &&
    Array.isArray(c.writers) && Array.isArray(c.readers)) &&
  Array.isArray(f.failClosedOutcomes) && f.failClosedOutcomes.length === 4 &&
  f.failClosedOutcomes.every((o, i) => o === FAIL_CLOSED[i]) &&
  Array.isArray(f.responsibilities) && f.responsibilities.length === 4 &&
  f.responsibilities.every((d, i) => d?.decisionId === `D${i + 1}` &&
    d.implementedByThisReconciliation === false && d.runtimeImplementation === "not_established_here" &&
    (d.groundwork === null || d.groundwork === "stage_55a_declared_channel_map")) &&
  f.deliveryState?.runtimeImplementation === "not_established_here" &&
  f.deliveryState.implementedPerR1Record === false;

const validShape = (s) =>
  s.contractVersion === "pond-connections-view-d-p36" &&
  s.runtimeActivationPosture === "not_included" &&
  s.authority === "none" &&
  s.source?.sourceKind === "in_memory_fixture_only" &&
  s.law?.connectionIsEstablished === false &&
  s.law?.compositionIsConnectionContract === false &&
  s.law?.providerIsHardcoded === false &&
  s.law?.renderingConfersAuthority === false &&
  s.provider?.posture === "no_projection_available_to_this_workspace" &&
  typeof s.stepsReference === "string" &&
  Array.isArray(s.postures) && s.postures.length === 3 &&
  s.postures.every((p, i) => p?.id === POSTURES[i]) &&
  Array.isArray(s.steps) && s.steps.length === 6 &&
  Array.isArray(s.distinctions) && s.distinctions.length === 7 &&
  validIntakeFraming(s.intakeFraming) &&
  Array.isArray(s.connections) && s.connections.length > 0 &&
  s.connections.every((c) =>
    c?.established === false && c.identity?.verified === false &&
    POSTURES.includes(c.posture) && Object.hasOwn(TYPE_LABEL, c.connectionType) &&
    typeof c.displayName === "string" && Array.isArray(c.unavailableBecause) &&
    Array.isArray(c.outstandingSteps) && c.outstandingSteps.length === 6);

const fact = (doc, label, value) => {
  const row = doc.createElement("div");
  row.className = "connection-fact";
  row.append(text(doc, "dt", null, label), text(doc, "dd", null, value));
  return row;
};

const connectionCard = (doc, s, c) => {
  const card = doc.createElement("article");
  card.className = "connection-card";
  card.dataset.connectionPosture = c.posture;
  const postureTitle = s.postures.find((p) => p.id === c.posture).title;

  const head = doc.createElement("header");
  head.className = "connection-card-head";
  const who = doc.createElement("div");
  who.append(text(doc, "h4", null, c.displayName), text(doc, "span", "connection-type", `${TYPE_LABEL[c.connectionType]} · ${plain(c.profile)}`));
  head.append(who, text(doc, "span", "connection-pill", postureTitle));

  const split = doc.createElement("div");
  split.className = "connection-split";
  const declared = doc.createElement("dl");
  declared.className = "connection-declared";
  declared.append(
    text(doc, "dt", "connection-split-title", "Declared"),
    fact(doc, "Connection", c.declared.connectionState === null ? "no front-face projection" : plain(c.declared.connectionState)),
    fact(doc, "Capabilities", c.declared.capabilityRefs.length ? `${c.declared.capabilityRefs.join(", ")} — declared, not granted` : "none declared"),
  );
  if (c.declared.requestedScopeRef !== null) declared.append(fact(doc, "Requested scope", c.declared.requestedScopeRef));
  const established = doc.createElement("dl");
  established.className = "connection-established";
  established.append(
    text(doc, "dt", "connection-split-title", "Established"),
    fact(doc, "Connection", "not established"),
    fact(doc, "Identity", c.identity.presentedEvidence.length
      ? c.identity.presentedEvidence.map((e) => `${plain(e.evidenceClass)} (declared, not verified)`).join(", ")
      : c.identity.descriptorPresent ? "descriptor only — not identity proof" : "none presented"),
    fact(doc, "Admission", plain(c.admissionState)),
  );
  split.append(declared, established);

  const why = doc.createElement("ul");
  why.className = "connection-why";
  why.append(...c.unavailableBecause.map((reason) => text(doc, "li", null, reason)));

  const ladder = doc.createElement("ol");
  ladder.className = "connection-ladder";
  ladder.append(...c.outstandingSteps.map((id) => {
    const step = s.steps.find((x) => x.id === id);
    const item = doc.createElement("li");
    item.dataset.connectionStep = id;
    if (step) item.dataset.connectionStepPhase = step.phase;
    item.append(text(doc, "strong", null, step ? step.title : plain(id)), text(doc, "small", null, step ? step.wouldSatisfy : ""));
    return item;
  }));

  const satisfy = doc.createElement("details");
  satisfy.className = "connection-satisfy";
  satisfy.append(text(doc, "summary", null, `Docking reference · what evidence would satisfy each step · ${c.outstandingSteps.length} steps`), text(doc, "p", "connection-satisfy-note", s.stepsReference), ladder);

  card.append(
    head, split,
    text(doc, "h5", null, "Why it is unavailable"), why,
    satisfy,
    text(doc, "p", "connection-sources", `composed from ${c.sources.join(" + ")} fixtures`),
  );
  return card;
};

export const renderPondConnectionsView = (
  doc = (typeof document !== "undefined" ? document : undefined),
  connectionSource = record,
) => {
  if (!doc || typeof doc.querySelector !== "function") return false;
  const root = doc.querySelector("[data-connections-view]");
  const summary = root?.querySelector("[data-connections-summary]");
  const distinctions = root?.querySelector("[data-connections-distinctions]");
  const cards = root?.querySelector("[data-connections-cards]");
  const boundary = root?.querySelector("[data-connections-boundary]");
  const truthLine = root?.querySelector("[data-connections-truth-line]");
  if (!root || !summary || !distinctions || !cards || !boundary || !truthLine) return false;

  const failClosed = (reason) => {
    summary.replaceChildren(text(doc, "p", "cockpit-note", "Withheld"));
    distinctions.replaceChildren();
    cards.replaceChildren();
    boundary.replaceChildren();
    truthLine.textContent = `Unavailable — ${reason}`;
    root.dataset.connectionsRenderPosture = "fail_closed";
    root.dataset.authority = "none";
    return false;
  };

  let s = null;
  try {
    const version = root.dataset.connectionsRecordVersion;
    const candidate = snapshot(connectionSource);
    const committed = snapshot(record);
    if (candidate.contractVersion === version && validShape(candidate) && sameData(candidate, committed)) {
      s = candidate;
    }
  } catch {
    s = null;
  }
  if (s === null) return failClosed("connection record failed validation");

  const inPosture = (id) => s.connections.filter((c) => c.posture === id).length;
  summary.replaceChildren(
    ...s.postures.map((p) => {
      const tile = doc.createElement("div");
      tile.className = "connections-tile";
      tile.dataset.connectionPosture = p.id;
      tile.append(text(doc, "strong", null, inPosture(p.id)), text(doc, "span", null, p.title), text(doc, "small", null, p.plainWords));
      return tile;
    }),
    (() => {
      const tile = doc.createElement("div");
      tile.className = "connections-tile";
      tile.dataset.connectionPosture = "established";
      tile.append(text(doc, "strong", null, s.connections.filter((c) => c.established === true).length), text(doc, "span", null, "Established"), text(doc, "small", null, "Live connections. None exist — no transport is opened by this app."));
      return tile;
    })(),
  );

  distinctions.replaceChildren(...s.distinctions.map((d) => text(doc, "li", null, d)));
  cards.replaceChildren(...s.connections.map((c) => connectionCard(doc, s, c)));

  const transport = doc.createElement("article");
  transport.className = "connections-boundary-card";
  transport.dataset.connectionBoundary = "transport";
  transport.append(
    text(doc, "h4", null, "Transport policies"),
    text(doc, "p", "connections-boundary-count", `${s.transport.recorded} recorded · ${s.transport.refused} refused · ${s.transport.policies} ${s.transport.source} fixtures`),
    text(doc, "p", null, s.transport.plainWords),
  );
  const provider = doc.createElement("article");
  provider.className = "connections-boundary-card";
  provider.dataset.connectionBoundary = "provider";
  const owed = doc.createElement("ul");
  owed.append(...s.provider.outstanding.map((o) => text(doc, "li", null, o)));
  provider.append(
    text(doc, "h4", null, "Connection provider · no projection available here"),
    text(doc, "p", null, s.provider.plainWords),
    text(doc, "h5", null, "Responsibilities still outstanding"),
    owed,
  );
  const f = s.intakeFraming;
  const framing = doc.createElement("article");
  framing.className = "connections-boundary-card";
  framing.dataset.connectionBoundary = "intake_framing";
  const order = doc.createElement("ol");
  order.className = "connections-framing-order";
  order.append(...f.channels.map((c) => {
    const item = doc.createElement("li");
    item.dataset.framingChannel = c.id;
    item.append(
      text(doc, "strong", null, plain(c.id)),
      text(doc, "small", null, `writers: ${c.writers.map(plain).join(", ")} · readers: ${c.readers.map(plain).join(", ")}`),
      text(doc, "small", null, `${c.precedence === "not_applicable" ? "precedence not applicable" : "precedence requires verification — not verified"} · if unknown: ${plain(c.whenUnknown)} · authority not established by producer`),
    );
    return item;
  }));
  const duties = doc.createElement("ul");
  duties.className = "connections-framing-duties";
  duties.append(...f.responsibilities.map((d) => {
    const item = doc.createElement("li");
    item.dataset.framingDecision = d.decisionId;
    item.append(
      text(doc, "strong", null, `${d.decisionId} · assigned`),
      text(doc, "small", null, plain(d.assigned)),
      text(doc, "small", null, `implemented by this reconciliation: no · runtime implementation: not established here${d.groundwork ? ` · existing groundwork: ${plain(d.groundwork)}` : ""}`),
    );
    return item;
  }));
  const outcomes = doc.createElement("ul");
  outcomes.className = "connections-framing-outcomes";
  outcomes.append(...f.failClosedOutcomes.map((o) => text(doc, "li", null, plain(o))));
  const details = doc.createElement("details");
  details.className = "connection-satisfy";
  details.append(
    text(doc, "summary", null, `Declared channel ordering · ${f.channels.length} classes · precedence not verified here`),
    text(doc, "p", "connection-satisfy-note", f.ordering.plainWords),
    order,
  );
  framing.append(
    text(doc, "h4", null, "Intake framing · declared"),
    text(doc, "p", "connections-boundary-count", f.statusLine),
    details,
    text(doc, "h5", null, `Fails closed · ${f.failClosedOutcomes.length} outcomes`),
    outcomes,
    text(doc, "h5", null, "Responsibilities · assigned · runtime not established here"),
    duties,
    text(doc, "p", "connection-sources", `source binding (not runtime identity proof) · commit ${f.sourceBinding.commit.slice(0, 12)} · framing blob ${f.sourceBinding.framingBlob.slice(0, 12)} · reconciliation blob ${f.sourceBinding.reconciliationBlob.slice(0, 12)} · historical law ${f.lawBasis.historicalCommit.slice(0, 8)} preserved · reconciled to ${f.lawBasis.reconciledAdr} @ ${f.lawBasis.reconciledCommit.slice(0, 8)}`),
  );
  boundary.replaceChildren(transport, provider, framing);

  truthLine.textContent = s.truthLine;
  root.dataset.connectionsRenderPosture = "rendered_fixture_only";
  root.dataset.authority = "none";
  return true;
};

if (typeof document !== "undefined") renderPondConnectionsView(document);
