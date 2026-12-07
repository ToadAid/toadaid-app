// Shell S2B — Governance Lens Drawer.
// One non-modal drawer that previews the Scopes, Evidence and Footprints lenses
// as bounded summaries of the WHOLE committed D-P33, D-P34 and D-P35 fixture
// records, reused unchanged. Navigation context is not evidence scope: nothing
// is filtered by, bound to or inferred from the current space or page. Opening,
// switching and closing change no space, page, hash, history or storage.
// textContent-only; fails closed to "Unavailable" after clearing old content.
//
// Hostile-input discipline (D-P34-R1): each source is read ONCE into a bounded
// plain-data snapshot of null-prototype objects (no __proto__/constructor/
// prototype keys, accessors, symbols, exotic prototypes, sparse arrays, cycles
// or oversized values) and exact-matched against the committed record.
import scopesRecord from "./generated/pond-stage-d-scopes.js";
import evidenceRecord from "./generated/pond-stage-d-evidence.js";
import footprintsRecord from "./generated/pond-stage-d-footprints.js";

export const LENSES = Object.freeze(["scopes", "evidence", "footprints"]);
const COMMITTED = Object.freeze({ scopes: scopesRecord, evidence: evidenceRecord, footprints: footprintsRecord });
const VERSION = Object.freeze({ scopes: "pond-scopes-view-d-p33", evidence: "pond-evidence-view-d-p34", footprints: "pond-footprints-view-d-p35" });
const TITLE = Object.freeze({ scopes: "Scopes", evidence: "Evidence", footprints: "Footprints" });
const MAX_DEPTH = 9;
const MAX_NODES = 4000;
const MAX_STRING = 400;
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

const validRecord = (lens, s) =>
  s.contractVersion === VERSION[lens] && s.authority === "none" &&
  s.runtimeActivationPosture === "not_included" && typeof s.truthLine === "string" &&
  s.source?.sourceKind === "in_memory_fixture_only";

// Bounded summaries: counts, fixture posture, relevant scope declarations and
// the record's own truth line. No item lists.
const summarize = {
  scopes: (s) => ({
    facts: [
      ["Fixture-declared active scope", `${s.activeScope.label} (${s.activeScope.scopeKind}) — ${plain(s.activeScope.posture)}`],
      ["Your actual current scope", "not established in this workspace — the fixture declaration is not your live selection"],
      ["Scopes in the record", String(s.scopes.length)],
      ["Scope kinds", s.scopeKinds.map((k) => k.title).join(" · ")],
      ["Principals in the record", String(s.principals.length)],
      ["Membership unions personal state", s.law.membershipUnionsPersonalState ? "yes" : "no"],
    ],
  }),
  evidence: (s) => ({
    facts: [
      ["Fixture-declared fresh", String(s.entries.filter((e) => e.state === "fresh").length)],
      ["Uncertain or unavailable", String(s.entries.filter((e) => e.state !== "fresh").length)],
      ["Independently verified here", String(s.entries.filter((e) => e.verifiedCount > 0).length)],
      ["Projections in the record", String(s.entries.length)],
      ["Declared source scopes", [...new Set(s.entries.map((e) => e.scopeRef))].join(" · ")],
    ],
  }),
  footprints: (s) => ({
    facts: [
      ...s.lanes.map((lane) => [lane.title, String(s.footprints.filter((f) => f.lane === lane.id).length)]),
      ["Footprints in the record", String(s.footprints.length)],
      ["Scope declaration", "none — the record declares no scope"],
    ],
  }),
};

let drawer = null;
let opener = null;
let currentLens = null;

const spaceLabel = (doc) =>
  doc.querySelector("[data-pond-space-link][aria-current=\"true\"] span:not(.compass-space-symbol)")?.textContent.trim() || "the current space";

export const renderLensPreview = (doc, lens, source = COMMITTED[lens]) => {
  const root = doc?.querySelector?.("[data-lens-drawer]");
  const title = root?.querySelector("[data-lens-title]");
  const whole = root?.querySelector("[data-lens-whole]");
  const summary = root?.querySelector("[data-lens-summary]");
  const truth = root?.querySelector("[data-lens-truth]");
  const full = root?.querySelector("[data-lens-full]");
  if (!root || !title || !whole || !summary || !truth || !full || !LENSES.includes(lens)) return false;

  // Never retain stale content: clear everything before validating.
  summary.replaceChildren();
  truth.textContent = "";
  root.dataset.lensPreview = lens;
  root.dataset.authority = "none";
  title.textContent = `${TITLE[lens]} preview`;
  // S2B-R1: when the full page is already the current page, say so instead of
  // offering navigation that would go nowhere.
  const onPage = doc.querySelector(".pond-shell")?.dataset?.activeView === lens;
  full.setAttribute("href", `#pond-${lens}`);
  full.dataset.lensFullCurrent = String(onPage);
  if (onPage) full.setAttribute("aria-current", "page");
  else full.removeAttribute("aria-current");
  full.textContent = onPage ? `You are on the full ${TITLE[lens]} page — close preview` : `Open the full ${TITLE[lens]} page →`;

  let s = null;
  try {
    const candidate = snapshot(source);
    const committed = snapshot(COMMITTED[lens]);
    if (validRecord(lens, candidate) && sameData(candidate, committed)) s = candidate;
  } catch {
    s = null;
  }
  if (s === null) {
    whole.textContent = "";
    summary.replaceChildren(text(doc, "p", "lens-drawer-unavailable", "Unavailable"));
    root.dataset.lensRenderPosture = "fail_closed";
    return false;
  }

  whole.textContent = `Whole committed fixture record — not filtered to ${spaceLabel(doc)}. Navigation context is not evidence scope.`;
  const list = doc.createElement("dl");
  list.className = "lens-drawer-facts";
  for (const [label, value] of summarize[lens](s).facts) {
    const row = doc.createElement("div");
    row.append(text(doc, "dt", null, label), text(doc, "dd", null, value));
    list.append(row);
  }
  summary.replaceChildren(list);
  truth.textContent = s.truthLine;
  root.dataset.lensRenderPosture = "rendered_fixture_only";
  return true;
};

const setSwitches = (doc, lens) => {
  for (const b of doc.querySelectorAll("[data-lens-switch]")) {
    b.setAttribute("aria-pressed", String(b.dataset.lensSwitch === lens));
  }
  // S2C1 seam: targeted preview controls report expanded only for their lens.
  for (const b of doc.querySelectorAll("[data-lens-preview-target]")) {
    b.setAttribute("aria-expanded", String(lens !== null && b.dataset.lensPreviewTarget === lens));
  }
};

export const openLensDrawer = (doc, lens, from) => {
  if (!drawer || !LENSES.includes(lens)) return false;
  opener = from ?? opener;
  currentLens = lens;
  drawer.hidden = false;
  doc.querySelector(".pond-shell")?.classList.add("has-lens-drawer");
  for (const b of doc.querySelectorAll("[data-lens-preview-open]")) b.setAttribute("aria-expanded", "true");
  setSwitches(doc, lens);
  renderLensPreview(doc, lens);
  drawer.querySelector("[data-lens-title]")?.focus({ preventScroll: true });
  return true;
};

// S2C1B-R1: an opener may have been folded (inert, display:none) while the
// drawer was open. Focus then returns to a visible fallback: the restore
// control for the opener's folded Home panel, else Compass Preview.
const usable = (el) => !!el && el.isConnected !== false &&
  !el.closest?.("[inert], [hidden], .is-home-folded") &&
  (typeof el.getClientRects !== "function" || el.getClientRects().length > 0);
export const focusTargetFor = (doc, el) => {
  if (usable(el)) return el;
  const panel = el?.closest?.("[data-home-panel]")?.dataset?.homePanel;
  const candidates = [
    panel ? doc.querySelector(`[data-home-restore="${panel}"]`) : null,
    ...doc.querySelectorAll("[data-lens-preview-open]"),
  ];
  return candidates.find(usable) ?? null;
};

export const closeLensDrawer = (doc, { restoreFocus = true } = {}) => {
  if (!drawer || drawer.hidden) return false;
  drawer.hidden = true;
  doc.querySelector(".pond-shell")?.classList.remove("has-lens-drawer");
  for (const b of doc.querySelectorAll("[data-lens-preview-open]")) b.setAttribute("aria-expanded", "false");
  drawer.querySelector("[data-lens-summary]")?.replaceChildren();
  setSwitches(doc, null);
  const back = focusTargetFor(doc, opener);
  opener = null;
  currentLens = null;
  if (restoreFocus) back?.focus({ preventScroll: true });
  // Never leave keyboard focus on an element inside the hidden drawer: fall
  // back to the opener (page navigation then moves focus to its destination).
  const active = doc.activeElement;
  if (active && active !== doc.body && drawer.contains?.(active) && !restoreFocus) {
    back?.focus({ preventScroll: true });
  }
  return true;
};

export const initLensDrawer = (doc) => {
  drawer = doc.querySelector("[data-lens-drawer]");
  if (!drawer) return false;
  for (const b of doc.querySelectorAll("[data-lens-preview-open]")) {
    b.addEventListener("click", () => {
      if (!drawer.hidden) closeLensDrawer(doc);
      else openLensDrawer(doc, currentLens ?? "scopes", b);
    });
  }
  // S2C1 seam: a Home control opens the one existing drawer directly to its
  // lens and becomes the focus-restoration target. No URL, history or scope.
  for (const b of doc.querySelectorAll("[data-lens-preview-target]")) {
    b.addEventListener("click", () => openLensDrawer(doc, b.dataset.lensPreviewTarget, b));
  }
  for (const b of doc.querySelectorAll("[data-lens-switch]")) {
    b.addEventListener("click", () => {
      currentLens = b.dataset.lensSwitch;
      setSwitches(doc, currentLens);
      renderLensPreview(doc, currentLens);
    });
  }
  drawer.querySelector("[data-lens-close]")?.addEventListener("click", () => closeLensDrawer(doc));
  // Following a link out of the drawer is page navigation: close without
  // pulling focus back from the destination.
  // When the destination is already the current page there is no navigation:
  // close and return focus to the opener.
  const full = drawer.querySelector("[data-lens-full]");
  full?.addEventListener("click", (event) => {
    const here = full.dataset.lensFullCurrent === "true";
    if (here) event?.preventDefault?.();
    closeLensDrawer(doc, { restoreFocus: here });
  });
  doc.addEventListener("keydown", (event) => {
    // Modal precedence (S2B-R1): while the Lore Land deed-detail modal is
    // open, Escape belongs to the modal alone. is-modal-open covers this
    // listener running first; defaultPrevented covers the modal's running first.
    if (event.defaultPrevented || doc.body?.classList?.contains("is-modal-open")) return;
    if (event.key === "Escape" && !drawer.hidden) {
      event.preventDefault();
      closeLensDrawer(doc);
    }
  });
  return true;
};
