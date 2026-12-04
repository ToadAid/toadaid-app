// Stage D-P34 — the Evidence view.
// Fill-once fixture presentation of the A4 projection-envelope matrix, one card
// per projection answering five plain questions. textContent-only; no selector,
// no listener, no network, no storage, no verification.
//
// Hostile-input discipline (D-P33-R1 lesson): the supplied source is read ONCE
// into a bounded plain-data snapshot (own enumerable data properties only — no
// accessors, symbols, exotic prototypes, cycles or oversized values). Every
// check and every rendered value then comes from that snapshot, never from the
// original object again. JSON equality is not the boundary; the snapshot is.
import record from "./generated/pond-stage-d-evidence.js";

const STATES = ["fresh", "stale", "missing", "unknown", "conflicting"];
const QUESTION_IDS = ["know", "origin", "scope", "verified", "uncertain"];
const MAX_DEPTH = 6;
const MAX_NODES = 800;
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

const validShape = (s) =>
  s.contractVersion === "pond-evidence-view-d-p34" &&
  s.runtimeActivationPosture === "not_included" &&
  s.authority === "none" &&
  s.law?.evidenceReferenceIsVerification === false &&
  s.law?.renderingIsVerification === false &&
  s.law?.liveVerificationPerformed === false &&
  s.law?.evidenceConfersAuthority === false &&
  Array.isArray(s.questions) && s.questions.length === 5 &&
  s.questions.every((q, i) => q?.id === QUESTION_IDS[i]) &&
  Array.isArray(s.entries) && s.entries.length === 5 &&
  s.entries.every((e, i) =>
    e?.state === STATES[i] &&
    e.verifiedCount === 0 &&
    e.source?.sourceClass === "fixture" &&
    Array.isArray(e.evidence) &&
    e.evidence.every((r) => r?.posture === "reference_only_not_verified"));

const SUMMARY = {
  fresh: "Current as declared by the fixture",
  stale: "Observation has expired",
  missing: "Subject was not observed",
  unknown: "Freshness cannot be observed",
  conflicting: "Two observations disagree — no winner chosen",
};

const row = (doc, label, value) => {
  const line = doc.createElement("div");
  line.append(text(doc, "dt", null, label), text(doc, "dd", null, value));
  return line;
};

const card = (doc, s, entry, questions) => {
  const article = doc.createElement("article");
  article.className = "evidence-card";
  article.dataset.evidenceState = entry.state;
  const o = entry.observation;
  const when = o.freshUntil ? `until ${o.freshUntil}` : o.expiredAt ? `expired ${o.expiredAt}` : "no observation time";
  const sections = [
    [questions[0], [["Subject revision", entry.subject.subjectRevision], ["Status", SUMMARY[entry.state]], ["Observation", when]]],
    [questions[1], [["Source", entry.source.sourceRef], ["Class", `${entry.source.sourceClass} · ${entry.source.projectionMechanism}`], ["Trust", entry.source.trustPosture]]],
    [questions[2], [["Subject", entry.subject.subjectRef], ["Source scope", entry.scopeRef], ["Applicability", entry.applicability]]],
    [questions[3], [["Verified here", "0 — not independently verified by this workspace"], ["Meaning", "not a judgment of validity"], ["References", entry.evidence.length === 0 ? "none listed" : entry.evidence.map((r) => r.evidenceRef).join(", ")], ["Binding check", entry.subject.bindingComparison]]],
    [questions[4], [["Outcome", entry.canonicalOutcome ?? "none — observation is fresh"], ["Redaction", entry.redactionPosture], ["Basis", o.freshnessBasis ?? "—"]]],
  ];
  if (o.observations) {
    sections[4][1].push(["Conflict", o.observations.map((x) => `${x.subjectRevision} @ ${x.observedAt}`).join(" vs ")]);
  }
  const head = doc.createElement("header");
  head.append(text(doc, "span", "evidence-state", entry.state), text(doc, "code", null, entry.subject.subjectRef));
  article.append(head);
  for (const [question, rows] of sections) {
    const section = doc.createElement("section");
    section.dataset.evidenceQuestion = question.id;
    const dl = doc.createElement("dl");
    dl.append(...rows.map(([label, value]) => row(doc, label, value)));
    section.append(text(doc, "h4", null, question.title), dl);
    article.append(section);
  }
  return article;
};

export const renderPondEvidenceView = (
  doc = (typeof document !== "undefined" ? document : undefined),
  projectionSource = record,
) => {
  if (!doc || typeof doc.querySelector !== "function") return false;
  const root = doc.querySelector("[data-evidence-view]");
  const summary = root?.querySelector("[data-evidence-summary]");
  const cards = root?.querySelector("[data-evidence-cards]");
  const truthLine = root?.querySelector("[data-evidence-truth-line]");
  if (!root || !summary || !cards || !truthLine) return false;

  const failClosed = (reason) => {
    summary.replaceChildren(text(doc, "p", "cockpit-note", "Withheld"));
    cards.replaceChildren();
    truthLine.textContent = `Unavailable — ${reason}`;
    root.dataset.evidenceRenderPosture = "fail_closed";
    root.dataset.authority = "none";
    return false;
  };

  // Complete bounded validation first; the original object is read only inside
  // snapshot(), and only the snapshot is ever used afterwards.
  let s = null;
  try {
    const version = root.dataset.evidenceRecordVersion;
    const candidate = snapshot(projectionSource);
    const committed = snapshot(record);
    if (
      candidate.contractVersion === version &&
      validShape(candidate) &&
      sameData(candidate, committed)
    ) s = candidate;
  } catch {
    s = null;
  }
  if (s === null) return failClosed("projection record failed validation");

  const count = (predicate) => s.entries.filter(predicate).length;
  const tile = (label, value, tone) => {
    const node = doc.createElement("div");
    node.className = "evidence-tile";
    node.dataset.tone = tone;
    node.append(text(doc, "strong", null, value), text(doc, "span", null, label));
    return node;
  };
  summary.replaceChildren(
    tile("fixture-declared fresh", count((e) => e.state === "fresh"), "known"),
    tile("uncertain or unavailable", count((e) => e.state !== "fresh"), "uncertain"),
    tile("independently verified here", count((e) => e.verifiedCount > 0), "verified"),
  );
  cards.replaceChildren(...s.entries.map((entry) => card(doc, s, entry, s.questions)));
  truthLine.textContent = s.truthLine;
  root.dataset.evidenceRenderPosture = "rendered_fixture_only";
  root.dataset.authority = "none";
  return true;
};

if (typeof document !== "undefined") renderPondEvidenceView(document);
