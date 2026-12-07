// Shell S2C1B — Immersive Home and collapsible workspace.
// Six existing Home panels can be folded independently. Folding HIDES a panel
// (class + inert); it never unmounts, resets or re-renders it, so drafts,
// recipient selection, transcript, lane stacks and summaries keep their state.
// Presets: Workspace (all open), Relaxed (Today, Lenses, Conversation open),
// Immersive (all folded). Any other combination is a Custom layout.
// Layout state is memory-only: no storage, hash or history; reload returns to
// Workspace. The posture seal is derived from the context panel's own fixture
// text on every render and stays visible in every layout; folding diagnostics
// hides details only and never changes or implies authority.

export const PANELS = Object.freeze(["welcome", "lenses", "continue", "today", "context", "dock"]);
export const LABEL = Object.freeze({
  welcome: "Welcome",
  lenses: "Lenses",
  continue: "Continue",
  today: "Today in the Pond",
  context: "Context and diagnostics",
  dock: "Conversation",
});
export const PRESETS = Object.freeze({
  workspace: Object.freeze([]),
  relaxed: Object.freeze(["welcome", "continue", "context"]),
  immersive: PANELS,
});

// Pure: which preset (if any) a folded set matches.
export const presetOf = (folded) => {
  const set = new Set(folded);
  for (const [name, list] of Object.entries(PRESETS)) {
    if (list.length === set.size && list.every((p) => set.has(p))) return name;
  }
  return "custom";
};

// Pure: the seal text, derived from the context panel's own fixture wording.
// S2C1B-R1 hardening: the authority must be in the known vocabulary and the
// gate list must be exactly the six expected gates, each OFF or ON, with no
// duplicates. Anything malformed, missing or inconsistent fails closed.
export const AUTHORITY_VOCABULARY = Object.freeze(["NONE"]);
export const EXPECTED_GATES = Object.freeze(["Live tools", "Network", "Persistence", "Delivery", "Approval recording", "Execution"]);
const GATE_STATES = new Set(["OFF", "ON"]);
const UNAVAILABLE = Object.freeze({ ok: false, text: "Posture unavailable here. Open Context and diagnostics." });

export const deriveSeal = ({ authority, gates, scope } = {}) => {
  const a = typeof authority === "string" ? authority.trim().toUpperCase() : "";
  const sc = typeof scope === "string" ? scope.trim() : "";
  if (!AUTHORITY_VOCABULARY.includes(a) || !sc || sc.length > 80 || !Array.isArray(gates)) return UNAVAILABLE;
  if (gates.length !== EXPECTED_GATES.length) return UNAVAILABLE;
  const seen = new Set();
  for (const gate of gates) {
    const label = typeof gate?.label === "string" ? gate.label.trim() : "";
    const state = typeof gate?.state === "string" ? gate.state.trim().toUpperCase() : "";
    if (!EXPECTED_GATES.includes(label) || seen.has(label) || !GATE_STATES.has(state)) return UNAVAILABLE;
    seen.add(label);
  }
  const g = gates.map((gate) => gate.state.trim().toUpperCase());
  const off = g.filter((s) => s === "OFF").length;
  return Object.freeze({
    ok: true,
    authority: a.toLowerCase(),
    text: `Authority ${a.toLowerCase()} · Gates ${off} of ${g.length} off · Scope ${sc} (fixture)`,
  });
};

const folded = new Set();
let doc = null;

const panelEl = (id) => doc.querySelector(`[data-home-panel="${id}"]`);
const headingOf = (el) => el?.querySelector("h1, h2, label");

const readSeal = () => {
  const ctx = panelEl("context");
  return deriveSeal({
    authority: ctx?.querySelector(".authority-seal strong")?.textContent,
    gates: [...(ctx?.querySelectorAll(".gate-panel li") ?? [])].map((li) => ({
      label: li.querySelector("span")?.textContent,
      state: li.querySelector("strong")?.textContent,
    })),
    scope: [...(ctx?.querySelectorAll(".fixture-context div") ?? [])]
      .find((d) => d.querySelector("dt")?.textContent.trim() === "Scope")?.querySelector("dd")?.textContent,
  });
};

const draftNote = () => {
  const text = doc.querySelector("#pond-conversation-message")?.value ?? "";
  const to = doc.querySelector("[data-conversation-address]")?.selectedOptions?.[0]?.textContent?.trim();
  const parts = [to ? `To ${to}` : "No recipient selected", text.trim() ? "Draft kept" : "No draft"];
  return parts.join(" · ");
};

const render = () => {
  for (const id of PANELS) {
    const el = panelEl(id);
    if (!el) continue;
    const isFolded = folded.has(id);
    el.classList.toggle("is-home-folded", isFolded);
    el.toggleAttribute("inert", isFolded);
    doc.querySelector(`[data-home-fold="${id}"]`)?.setAttribute("aria-expanded", String(!isFolded));
  }
  const preset = presetOf([...folded]);
  for (const b of doc.querySelectorAll("[data-home-preset]")) {
    b.setAttribute("aria-pressed", String(b.dataset.homePreset === preset));
  }
  const status = doc.querySelector("[data-home-layout-status]");
  if (status) status.textContent = preset === "custom" ? "Custom layout" : "";

  const shelf = doc.querySelector("[data-home-shelf]");
  if (shelf) {
    shelf.replaceChildren();
    for (const id of PANELS.filter((p) => folded.has(p))) {
      const b = doc.createElement("button");
      b.type = "button";
      b.className = "home-restore";
      b.dataset.homeRestore = id;
      const name = doc.createElement("span");
      name.textContent = `Restore ${LABEL[id]}`;
      b.append(name);
      if (id === "dock") {
        const note = doc.createElement("small");
        note.textContent = draftNote();
        b.append(note);
      }
      b.addEventListener("click", () => restore(id));
      shelf.append(b);
    }
    if (folded.size > 0) {
      const all = doc.createElement("button");
      all.type = "button";
      all.className = "home-restore is-all";
      all.dataset.homeRestoreAll = "";
      all.textContent = "Restore all panels";
      all.addEventListener("click", restoreAll);
      shelf.append(all);
    }
    shelf.hidden = folded.size === 0;
  }

  const seal = doc.querySelector("[data-home-seal]");
  if (seal) {
    const s = readSeal();
    seal.textContent = s.text;
    seal.dataset.sealPosture = s.ok ? "fixture_derived" : "unavailable";
  }
};

const focusHeading = (id) => {
  const h = headingOf(panelEl(id));
  if (!h) return;
  if (!h.matches("label") && !h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
  (h.matches("label") ? doc.querySelector("#pond-conversation-message") : h)?.focus({ preventScroll: false });
};

export const fold = (id) => {
  if (!PANELS.includes(id) || folded.has(id)) return false;
  folded.add(id);
  render();
  doc.querySelector(`[data-home-restore="${id}"]`)?.focus({ preventScroll: true });
  return true;
};

export const restore = (id) => {
  if (!folded.delete(id)) return false;
  render();
  focusHeading(id);
  return true;
};

export const restoreAll = () => applyPreset("workspace", doc.querySelector('[data-home-preset="workspace"]'));

export const applyPreset = (name, focusTarget) => {
  if (!Object.hasOwn(PRESETS, name)) return false;
  folded.clear();
  for (const id of PRESETS[name]) folded.add(id);
  render();
  focusTarget?.focus({ preventScroll: true });
  return true;
};

export const foldedPanels = () => PANELS.filter((p) => folded.has(p));

// S2C1B-R1: unfold a panel without moving focus (callers focus what they need).
export const ensureOpen = (id) => {
  if (!doc || !folded.delete(id)) return false;
  render();
  return true;
};

export const initHomeLayout = (documentRef = globalThis.document) => {
  doc = documentRef;
  folded.clear();
  for (const b of doc.querySelectorAll("[data-home-fold]")) {
    b.addEventListener("click", () => fold(b.dataset.homeFold));
  }
  for (const b of doc.querySelectorAll("[data-home-preset]")) {
    b.addEventListener("click", () => applyPreset(b.dataset.homePreset, b));
  }
  // Keep the folded-conversation note current as the draft or recipient changes.
  for (const ev of ["input", "change"]) {
    doc.addEventListener(ev, (e) => {
      if (folded.has("dock") || e.target?.closest?.("[data-home-panel=dock]")) {
        const note = doc.querySelector('[data-home-restore="dock"] small');
        if (note) note.textContent = draftNote();
      }
    });
  }
  render();
  return true;
};
