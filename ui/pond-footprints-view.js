// Stage D-P35 — the Footprints view.
// Fill-once fixture presentation of consequence history: what was proposed,
// refused, observed, recorded, and what occurred inside the fixture boundary,
// derived from the qualified D-P17..D-P20 matrices. Fixture footprints are never
// real user activity. textContent-only; no selector, no listener, no network,
// no storage, no audit ledger.
//
// Hostile-input discipline (D-P34-R1): the supplied source is read ONCE into a
// bounded plain-data snapshot built from null-prototype objects, refusing
// __proto__, constructor and prototype keys, accessors, symbols, exotic
// prototypes, sparse arrays, cycles and oversized values. Every check and every
// rendered value comes from that snapshot only.
import record from "./generated/pond-stage-d-footprints.js";

const LANES = ["proposed", "refused", "observed", "recorded", "occurred"];
const STAGES = ["proposal", "dispatch", "transport", "receipt", "inbound"];
const TRAIL_STAGES = ["proposal", "dispatch", "transport", "receipt"];
const STAGE_LABEL = {
  proposal: "Delivery candidate",
  dispatch: "Dispatch",
  transport: "Transport policy",
  receipt: "Receipt",
  inbound: "Inbound claim",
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

const plain = (value) => value.replaceAll("_", " ");

const validShape = (s) =>
  s.contractVersion === "pond-footprints-view-d-p35" &&
  s.runtimeActivationPosture === "not_included" &&
  s.authority === "none" &&
  s.law?.fixtureIsUserActivity === false &&
  s.law?.footprintsAreAuditLedger === false &&
  s.law?.recordedReceiptIsDeliveryProof === false &&
  s.law?.renderingConfersAuthority === false &&
  Array.isArray(s.lanes) && s.lanes.length === 5 &&
  s.lanes.every((lane, i) => lane?.id === LANES[i] && typeof lane.title === "string") &&
  Array.isArray(s.footprints) && s.footprints.length > 0 &&
  s.footprints.every((f) =>
    LANES.includes(f?.lane) && STAGES.includes(f.stage) &&
    typeof f.ref === "string" && typeof f.reason === "string" &&
    typeof f.state === "string" && typeof f.source === "string" &&
    typeof f.confined === "boolean" &&
    (f.stage !== "inbound" || f.lane === "observed"));

const footprintNode = (doc, f) => {
  const item = doc.createElement("li");
  item.className = "footprint";
  item.dataset.footprintLane = f.lane;
  item.dataset.footprintStage = f.stage;
  const meta = doc.createElement("div");
  meta.className = "footprint-meta";
  meta.append(text(doc, "span", "footprint-stage", STAGE_LABEL[f.stage]), text(doc, "span", "footprint-source", `${f.source} fixture`));
  if (f.confined) meta.append(text(doc, "span", "footprint-confined", "confined"));
  item.append(meta, text(doc, "strong", "footprint-ref", plain(f.ref)), text(doc, "code", "footprint-reason", f.reason));
  return item;
};

export const renderPondFootprintsView = (
  doc = (typeof document !== "undefined" ? document : undefined),
  footprintSource = record,
) => {
  if (!doc || typeof doc.querySelector !== "function") return false;
  const root = doc.querySelector("[data-footprints-view]");
  const summary = root?.querySelector("[data-footprints-summary]");
  const trail = root?.querySelector("[data-footprints-trail]");
  const lanes = root?.querySelector("[data-footprints-lanes]");
  const truthLine = root?.querySelector("[data-footprints-truth-line]");
  if (!root || !summary || !trail || !lanes || !truthLine) return false;

  const failClosed = (reason) => {
    summary.replaceChildren(text(doc, "p", "cockpit-note", "Withheld"));
    trail.replaceChildren();
    lanes.replaceChildren();
    truthLine.textContent = `Unavailable — ${reason}`;
    root.dataset.footprintsRenderPosture = "fail_closed";
    root.dataset.authority = "none";
    return false;
  };

  let s = null;
  try {
    const version = root.dataset.footprintsRecordVersion;
    const candidate = snapshot(footprintSource);
    const committed = snapshot(record);
    if (candidate.contractVersion === version && validShape(candidate) && sameData(candidate, committed)) {
      s = candidate;
    }
  } catch {
    s = null;
  }
  if (s === null) return failClosed("footprint record failed validation");

  const inLane = (id) => s.footprints.filter((f) => f.lane === id);

  summary.replaceChildren(...s.lanes.map((lane) => {
    const tile = doc.createElement("div");
    tile.className = "footprints-tile";
    tile.dataset.footprintLane = lane.id;
    tile.append(text(doc, "strong", null, inLane(lane.id).length), text(doc, "span", null, lane.title), text(doc, "small", null, lane.plainWords));
    return tile;
  }));

  // The consequence trail: separate fixture assessments arranged by stage —
  // not one linked transaction and not a timeline.
  const steps = TRAIL_STAGES.flatMap((stage) =>
    s.footprints.filter((f) => f.stage === stage && f.lane !== "refused"));
  trail.replaceChildren(...steps.map((f) => {
    const step = doc.createElement("li");
    step.className = "footprints-step";
    step.dataset.footprintLane = f.lane;
    step.append(text(doc, "span", "footprints-step-lane", f.lane), text(doc, "strong", null, STAGE_LABEL[f.stage]), text(doc, "small", null, plain(f.ref)));
    return step;
  }));

  lanes.replaceChildren(...s.lanes.map((lane) => {
    const section = doc.createElement("section");
    section.className = "footprints-lane";
    section.dataset.footprintLane = lane.id;
    const head = doc.createElement("header");
    head.append(text(doc, "h4", null, lane.title), text(doc, "span", "footprints-count", inLane(lane.id).length), text(doc, "p", null, lane.plainWords));
    const list = doc.createElement("ol");
    list.append(...inLane(lane.id).map((f) => footprintNode(doc, f)));
    section.append(head, list);
    return section;
  }));

  truthLine.textContent = s.truthLine;
  root.dataset.footprintsRenderPosture = "rendered_fixture_only";
  root.dataset.authority = "none";
  return true;
};

if (typeof document !== "undefined") renderPondFootprintsView(document);
