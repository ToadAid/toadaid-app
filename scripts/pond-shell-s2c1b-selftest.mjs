#!/usr/bin/env node
// Shell S2C1B — Immersive Home selftest: presets and Custom detection, every
// panel folded and restored independently, folding hides without unmounting
// (draft, recipient and transcript survive), Restore all whenever anything is
// folded, focus targets on fold / restore / preset, the posture seal derived
// from the context panel and failing closed, markup, hygiene and CI wiring.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PANELS, PRESETS, presetOf, deriveSeal, initHomeLayout, fold, restore, applyPreset, foldedPanels, ensureOpen, EXPECTED_GATES } from "../ui/pond-home-layout.js";
import { focusTargetFor } from "../ui/pond-lens-drawer.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
let blocks = 0;

// 1. Presets and Custom detection (pure).
{
  assert.deepEqual([...PANELS], ["welcome", "lenses", "continue", "today", "context", "dock"]);
  assert.deepEqual([...PRESETS.relaxed].sort(), ["context", "continue", "welcome"], "Relaxed keeps Today, Lenses and Conversation open");
  assert.equal(presetOf([]), "workspace");
  assert.equal(presetOf(["context", "welcome", "continue"]), "relaxed");
  assert.equal(presetOf([...PANELS].reverse()), "immersive");
  assert.equal(presetOf(["today"]), "custom");
  assert.equal(presetOf(["welcome", "continue"]), "custom");
  blocks += 1;
}

// 2. Seal derivation (R1 hardened): known authority vocabulary, exactly the six
//    expected gates, each OFF/ON, no duplicates; everything else fails closed.
{
  const gates = (states = Array(6).fill("OFF")) => EXPECTED_GATES.map((label, i) => ({ label, state: states[i] }));
  assert.equal(deriveSeal({ authority: "NONE", gates: gates(), scope: "Project X" }).text, "Authority none · Gates 6 of 6 off · Scope Project X (fixture)");
  assert.equal(deriveSeal({ authority: " none ", gates: gates(["OFF", "ON", "OFF", "OFF", "OFF", "OFF"]), scope: "Project X" }).text, "Authority none · Gates 5 of 6 off · Scope Project X (fixture)", "never claims all gates off");
  const bad = [
    {}, { authority: "", gates: gates(), scope: "X" }, { authority: "FULL", gates: gates(), scope: "X" }, { authority: "admin", gates: gates(), scope: "X" },
    { authority: "NONE", gates: gates().slice(0, 5), scope: "X" }, { authority: "NONE", gates: [...gates(), { label: "Extra", state: "OFF" }], scope: "X" },
    { authority: "NONE", gates: gates().map((g, i) => (i === 1 ? { ...g, label: "Live tools" } : g)), scope: "X" },
    { authority: "NONE", gates: gates().map((g, i) => (i === 2 ? { ...g, label: "Teleport" } : g)), scope: "X" },
    { authority: "NONE", gates: gates(["OFF", "MAYBE", "OFF", "OFF", "OFF", "OFF"]), scope: "X" }, { authority: "NONE", gates: gates(["OFF", undefined, "OFF", "OFF", "OFF", "OFF"]), scope: "X" },
    { authority: "NONE", gates: null, scope: "X" }, { authority: "NONE", gates: [null, ...gates().slice(1)], scope: "X" },
    { authority: "NONE", gates: gates(), scope: "" }, { authority: "NONE", gates: gates(), scope: "x".repeat(81) },
  ];
  assert.equal(bad.length, 14);
  for (const b of bad) {
    const r = deriveSeal(b);
    assert.equal(r.ok, false);
    assert.match(r.text, /^Posture unavailable here/);
  }
  blocks += 1;
}

// Tiny DOM with a small selector engine: tag, #id, .class, [attr], [attr="v"], descendant, comma.
let seq = 0;
const make = (tag, { attrs = {}, cls = "", text = "" } = {}, ...kids) => {
  const n = {
    tag, id: attrs.id ?? "", classSet: new Set(cls.split(" ").filter(Boolean)), attrs: { ...attrs }, children: [], parent: null,
    _text: text, value: "", hidden: false, listeners: {}, focused: 0, key: ++seq,
    get dataset() { const d = {}; for (const [k, v] of Object.entries(this.attrs)) if (k.startsWith("data-")) d[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = v; return new Proxy(d, { set: (t, k, v) => { this.attrs["data-" + String(k).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())] = String(v); return true; } }); },
    get className() { return [...this.classSet].join(" "); }, set className(v) { this.classSet = new Set(v.split(" ").filter(Boolean)); },
    get classList() { const s = this.classSet; return { toggle: (c, f) => (f ? s.add(c) : s.delete(c)), contains: (c) => s.has(c), add: (c) => s.add(c), remove: (c) => s.delete(c) }; },
    get textContent() { return this._text + this.children.map((c) => c.textContent).join(""); }, set textContent(v) { this._text = String(v); this.children = []; },
    get selectedOptions() { return this.children.filter((c) => c.attrs.selected !== undefined); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, hasAttribute(k) { return k in this.attrs; },
    removeAttribute(k) { delete this.attrs[k]; }, toggleAttribute(k, f) { if (f) this.attrs[k] = ""; else delete this.attrs[k]; },
    append(...c) { for (const k of c) { k.parent = this; this.children.push(k); } }, replaceChildren(...c) { this.children = []; this.append(...c); },
    addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, focus() { this.focused += 1; doc.activeElement = this; },
    click() { for (const f of this.listeners.click ?? []) f({ target: this }); },
    matches(sel) { return sel.split(",").some((s) => matchChain(this, s.trim().split(/\s+/))); },
    closest(sel) { let n = this; while (n) { if (n.matches?.(sel)) return n; n = n.parent; } return null; },
    querySelectorAll(sel) { const out = []; const walk = (n) => { for (const c of n.children) { if (c.matches(sel)) out.push(c); walk(c); } }; walk(this); return out; },
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; },
  };
  n.append(...kids);
  return n;
};
const matchOne = (n, tok) => {
  const re = /([a-z0-9]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/gi;
  let m; let any = false;
  while ((m = re.exec(tok))) {
    any = true;
    if (m[1] && n.tag !== m[1].toLowerCase()) return false;
    if (m[2] && n.id !== m[2]) return false;
    if (m[3] && !n.classSet.has(m[3])) return false;
    if (m[4] && (!(m[4] in n.attrs) || (m[5] !== undefined && n.attrs[m[4]] !== m[5]))) return false;
  }
  return any;
};
const matchChain = (n, parts) => {
  if (!matchOne(n, parts.at(-1))) return false;
  if (parts.length === 1) return true;
  let p = n.parent;
  while (p) { if (matchChain(p, parts.slice(0, -1))) return true; p = p.parent; }
  return false;
};
let doc;
const build = ({ gates = EXPECTED_GATES.map((label) => [label, "OFF"]) } = {}) => {
  const fb = (id) => make("button", { attrs: { "data-home-fold": id, "aria-expanded": "true" } });
  const panel = (id, ...kids) => make("section", { attrs: { "data-home-panel": id } }, fb(id), ...kids);
  const draft = make("textarea", { attrs: { id: "pond-conversation-message" } });
  const select = make("select", { attrs: { "data-conversation-address": "" } }, make("option", { attrs: { selected: "" }, text: "Specialist Agent A" }));
  const transcript = make("div", { attrs: { "data-chat-transcript": "" }, text: "recorded line" });
  const root = make("body", {},
    make("p", { attrs: { "data-home-seal": "" } }),
    ...["workspace", "relaxed", "immersive"].map((p) => make("button", { attrs: { "data-home-preset": p } })),
    make("span", { attrs: { "data-home-layout-status": "" } }),
    make("nav", { attrs: { "data-home-shelf": "" } }),
    panel("welcome", make("h2", { text: "Welcome" })),
    panel("lenses", make("h2", { text: "Lenses" })),
    panel("continue", make("h2", { text: "Continue" })),
    panel("today", make("h2", { text: "Today" })),
    panel("context", make("h2", { text: "Context" }),
      make("dl", { cls: "fixture-context" }, make("div", {}, make("dt", { text: "Scope" }), make("dd", { text: "Project X" }))),
      make("div", { cls: "authority-seal" }, make("strong", { text: "NONE" })),
      make("section", { cls: "gate-panel" }, ...gates.map(([label, state]) => make("li", {}, make("span", { text: label }), make("strong", { text: state }))))),
    panel("dock", make("label", { text: "Message a specialist agent" }), select, draft, transcript),
  );
  doc = { ...root, querySelector: (s) => root.querySelector(s), querySelectorAll: (s) => root.querySelectorAll(s), createElement: (t) => make(t), addEventListener: root.addEventListener.bind(root), listeners: root.listeners, activeElement: null };
  initHomeLayout(doc);
  return { root, draft, select, transcript };
};
const q = (s) => doc.querySelector(s);
const pressed = () => doc.querySelectorAll("[data-home-preset]").filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.homePreset);
const shelfIds = () => q("[data-home-shelf]").children.map((c) => c.dataset.homeRestore ?? (("data-home-restore-all" in c.attrs) ? "ALL" : "?"));

// 3. Every panel folds and restores independently; hide, never unmount.
{
  const { draft, select, transcript } = build();
  draft.value = "my own draft";
  assert.equal(q("[data-home-seal]").textContent, "Authority none · Gates 6 of 6 off · Scope Project X (fixture)");
  assert.deepEqual(pressed(), ["workspace"]);
  assert.equal(q("[data-home-shelf]").hidden, true, "no shelf when nothing is folded");
  for (const id of PANELS) {
    const el = q(`[data-home-panel="${id}"]`);
    q(`[data-home-fold="${id}"]`).click();
    assert.ok(el.classList.contains("is-home-folded") && el.hasAttribute("inert"), `${id} folded`);
    assert.equal(q(`[data-home-fold="${id}"]`).getAttribute("aria-expanded"), "false");
    assert.ok(doc.querySelectorAll(`[data-home-panel="${id}"]`).length === 1, `${id} still mounted`);
    assert.deepEqual(foldedPanels(), [id]);
    assert.deepEqual(shelfIds(), [id, "ALL"], "Restore all appears whenever anything is folded");
    assert.equal(doc.activeElement, q(`[data-home-restore="${id}"]`), "fold moves focus to its restore control");
    assert.equal(q("[data-home-layout-status]").textContent, "Custom layout");
    assert.equal(q("[data-home-seal]").textContent, "Authority none · Gates 6 of 6 off · Scope Project X (fixture)", "seal unchanged while folded");
    q(`[data-home-restore="${id}"]`).click();
    assert.ok(!el.classList.contains("is-home-folded") && !el.hasAttribute("inert"), `${id} restored`);
    assert.equal(doc.activeElement?.tag === "textarea" ? "dock" : doc.activeElement?.parent?.dataset.homePanel, id, "restore moves focus into the panel");
  }
  assert.equal(draft.value, "my own draft", "draft survives folding");
  assert.equal(select.selectedOptions[0].textContent, "Specialist Agent A");
  assert.equal(transcript.textContent, "recorded line");
  blocks += 1;
}

// 4. Presets, Restore all, Custom, and the folded-conversation note.
{
  const { draft } = build();
  q('[data-home-preset="relaxed"]').click();
  assert.deepEqual(foldedPanels(), ["welcome", "continue", "context"]);
  assert.deepEqual(pressed(), ["relaxed"]);
  assert.equal(q("[data-home-layout-status]").textContent, "");
  assert.equal(doc.activeElement, q('[data-home-preset="relaxed"]'), "preset keeps focus on its control");
  q('[data-home-fold="today"]').click();
  assert.deepEqual(pressed(), [], "independent change makes a Custom layout");
  assert.equal(q("[data-home-layout-status]").textContent, "Custom layout");
  q('[data-home-preset="immersive"]').click();
  assert.deepEqual(foldedPanels(), [...PANELS]);
  assert.equal(q('[data-home-restore="dock"] small').textContent, "To Specialist Agent A · No draft");
  draft.value = "typed";
  for (const f of doc.listeners.input ?? []) f({ target: draft });
  assert.equal(q('[data-home-restore="dock"] small').textContent, "To Specialist Agent A · Draft kept");
  q("[data-home-restore-all]").click();
  assert.deepEqual(foldedPanels(), []);
  assert.deepEqual(pressed(), ["workspace"]);
  assert.equal(doc.activeElement, q('[data-home-preset="workspace"]'), "Restore all moves focus to Workspace");
  assert.equal(draft.value, "typed");
  assert.equal(fold("nope"), false);
  assert.equal(restore("today"), false);
  assert.equal(applyPreset("nope"), false);
  blocks += 1;
}

// 5. Seal reflects the real gate text and fails closed in the DOM.
{
  build({ gates: EXPECTED_GATES.map((label, i) => [label, i === 0 ? "ON" : "OFF"]) });
  assert.equal(q("[data-home-seal]").textContent, "Authority none · Gates 5 of 6 off · Scope Project X (fixture)");
  build({ gates: [] });
  assert.equal(q("[data-home-seal]").dataset.sealPosture, "unavailable");
  build({ gates: EXPECTED_GATES.slice(0, 5).map((label) => [label, "OFF"]) });
  assert.equal(q("[data-home-seal]").dataset.sealPosture, "unavailable", "incomplete gate inventory fails closed");
  blocks += 1;
}

// 7. R1: Start/Continue unfold Conversation; drawer focus falls back visibly.
{
  const { draft, select } = build();
  draft.value = "keep me";
  q('[data-home-preset="immersive"]').click();
  assert.equal(ensureOpen("dock"), true);
  assert.ok(!q('[data-home-panel="dock"]').classList.contains("is-home-folded") && !q('[data-home-panel="dock"]').hasAttribute("inert"));
  assert.equal(ensureOpen("dock"), false, "already open: no-op");
  assert.equal(draft.value, "keep me");
  assert.equal(select.selectedOptions[0].textContent, "Specialist Agent A");
  assert.deepEqual(foldedPanels(), ["welcome", "lenses", "continue", "today", "context"]);
  // Drawer opener inside a folded panel → its restore control; else Compass Preview.
  const opener = make("button", { attrs: { "data-lens-preview-target": "scopes" } });
  q('[data-home-panel="lenses"]').append(opener);
  assert.equal(focusTargetFor(doc, opener), q('[data-home-restore="lenses"]'));
  q('[data-home-preset="workspace"]').click();
  assert.equal(focusTargetFor(doc, opener), opener, "visible opener is used directly");
  const compass = make("button", { attrs: { "data-lens-preview-open": "" } });
  const root = q('[data-home-panel="lenses"]').parent; root.append(compass);
  q('[data-home-fold="lenses"]').click();
  q('[data-home-restore="lenses"]').attrs.inert = "";
  assert.equal(focusTargetFor(doc, opener), compass, "falls back to Compass Preview");
  assert.equal(focusTargetFor(doc, null), compass);
  blocks += 1;
}

// 6. Markup, CSS, hygiene and CI wiring.
{
  const [html, js, shell, css, pkg, ci, summary] = await Promise.all([
    readRepo("ui/pond-desktop.html"), readRepo("ui/pond-home-layout.js"), readRepo("ui/pond-shell.js"),
    readRepo("ui/pond-desktop.css"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"), readRepo("ui/pond-home-summary.js"),
  ]);
  assert.match(summary, /ensureOpen\("dock"\);\s*focusComposer\(\);/, "R1: compose/continue unfold Conversation first");
  for (const id of PANELS) {
    assert.equal((html.match(new RegExp(`data-home-panel="${id}"`, "g")) || []).length, 1, `${id} panel once`);
    assert.equal((html.match(new RegExp(`data-home-fold="${id}"`, "g")) || []).length, 1, `${id} fold once`);
  }
  assert.match(html, /<aside class="context-panel" aria-labelledby="context-panel-title" data-home-surface data-home-panel="context">/);
  assert.match(html, /<footer class="voice-dock" data-home-surface data-home-panel="dock">/);
  for (const p of ["workspace", "relaxed", "immersive"]) assert.match(html, new RegExp(`data-home-preset="${p}"`));
  assert.match(html, /data-home-seal role="status"/);
  assert.match(html, /data-home-shelf aria-label="Folded panels" hidden/);
  assert.equal((html.match(/data-lens-drawer/g) || []).length, 1, "still one drawer");
  assert.equal((html.match(/class="lore-island /g) || []).length, 3, "land islands kept");
  assert.ok(!html.includes('src="pond-home-layout.js"'), "no new module script");
  assert.match(shell, /import \{ initHomeLayout \} from "\.\/pond-home-layout\.js";[\s\S]*initHome\(document\);\ninitHomeLayout\(document\);/);
  assert.match(shell, /const centerLand = \(land\) =>/, "land swap untouched");
  for (const banned of ["localStorage", "sessionStorage", "indexedDB", "history.", "location.", "fetch(", "innerHTML", "remove()", "removeChild", "cloneNode"]) {
    assert.ok(!js.includes(banned), `layout avoids ${banned}`);
  }
  const block = css.slice(css.indexOf("Shell S2C1B"), css.indexOf("/* Shell S2C2"));
  assert.ok(css.indexOf("Shell S2C1 —") < css.indexOf("Shell S2C1B") && css.indexOf("Shell S2C1B") < css.indexOf("/* Stage D-P36"));
  assert.match(block, /\.is-home-folded \{ display: none !important; \}/);
  assert.doesNotMatch(block, /animation\s*:|transition\s*:/);
  assert.match(pkg, /"test:shell-s2c1b": "node scripts\/pond-shell-s2c1b-selftest\.mjs"/);
  assert.equal((pkg.match(/"test:/g) || []).length, 59); /* 58→59 in H2-C1 (recorded seam: test:h2-c1) */ /* 57→58 in S2D2 (recorded seam: test:shell-s2d2) */ /* 56→57 in S2D1 (recorded seam: test:shell-s2d1) */ /* 55→56 in LORE-LAND-AMBIENCE-001 (recorded seam: test:lore-ambience) */
  assert.equal((ci.match(/Verify Shell S2C1B immersive Home/g) || []).length, 2);
  assert.match(ci, /Verify Shell S2C1 daily intelligence Home[\s\S]{0,200}Verify Shell S2C1B immersive Home/);
  blocks += 1;
}

assert.equal(blocks, 7);
console.log("POND_SHELL_S2C1B_IMMERSIVE_HOME_SELFTEST_PASS · 7 blocks · 6 panels · 14 seal adversarial");
