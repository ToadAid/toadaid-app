#!/usr/bin/env node
// Shell S2B — Governance Lens Drawer selftest: exact derivation from the
// committed D-P33/D-P34/D-P35 records, whole-record wording, navigation-context
// isolation, fail-closed after a successful render, no stale content,
// open/close/focus behaviour, URL/history hygiene and CI wiring.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import scopes from "../ui/generated/pond-stage-d-scopes.js";
import evidence from "../ui/generated/pond-stage-d-evidence.js";
import footprints from "../ui/generated/pond-stage-d-footprints.js";
import { renderLensPreview, openLensDrawer, closeLensDrawer, initLensDrawer, LENSES } from "../ui/pond-lens-drawer.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));

// Tiny DOM.
const node = (tag = "div") => ({
  tag, dataset: {}, className: "", children: [], textContent: "", hidden: false, attrs: {}, listeners: {}, focused: 0,
  append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; },
  setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; },
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, focus() { this.focused += 1; },
  get childElementCount() { return this.children.length; },
});
const makeDom = (space = "Agents") => {
  const parts = { title: node("h2"), whole: node("p"), summary: node(), truth: node("p"), full: node("a"), close: node("button") };
  const root = node("aside"); root.hidden = true;
  const sel = { "[data-lens-title]": parts.title, "[data-lens-whole]": parts.whole, "[data-lens-summary]": parts.summary, "[data-lens-truth]": parts.truth, "[data-lens-full]": parts.full, "[data-lens-close]": parts.close };
  root.querySelector = (q) => sel[q] ?? null;
  const opener = node("button"); opener.dataset.lensPreviewOpen = "";
  const switches = LENSES.map((l) => { const b = node("button"); b.dataset.lensSwitch = l; return b; });
  const label = node("span"); label.textContent = space;
  const shell = node(); shell.classList = { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); } };
  const docListeners = {};
  const doc = {
    createElement: (t) => node(t),
    querySelector: (q) => q === "[data-lens-drawer]" ? root : q === ".pond-shell" ? shell : q.startsWith("[data-pond-space-link]") ? label : null,
    querySelectorAll: (q) => q === "[data-lens-preview-open]" ? [opener] : q === "[data-lens-switch]" ? switches : [],
    addEventListener: (t, f) => { (docListeners[t] ||= []).push(f); },
  };
  return { doc, root, parts, opener, switches, shell, docListeners };
};
const facts = (parts) => parts.summary.children[0]?.children?.map((row) => [row.children[0].textContent, row.children[1].textContent]) ?? [];

// 1. Exact derivation, all three summaries.
const expected = {
  scopes: [
    ["Fixture-declared active scope", `${scopes.activeScope.label} (${scopes.activeScope.scopeKind}) — ${scopes.activeScope.posture.replaceAll("_", " ")}`],
    ["Your actual current scope", "not established in this workspace — the fixture declaration is not your live selection"],
    ["Scopes in the record", String(scopes.scopes.length)],
    ["Scope kinds", scopes.scopeKinds.map((k) => k.title).join(" · ")],
    ["Principals in the record", String(scopes.principals.length)],
    ["Membership unions personal state", "no"],
  ],
  evidence: [
    ["Fixture-declared fresh", "1"], ["Uncertain or unavailable", "4"], ["Independently verified here", "0"],
    ["Projections in the record", String(evidence.entries.length)],
    ["Declared source scopes", [...new Set(evidence.entries.map((e) => e.scopeRef))].join(" · ")],
  ],
  footprints: [
    ["Proposed", "1"], ["Refused", "69"], ["Observed", "10"], ["Recorded", "4"], ["Occurred", "2"],
    ["Footprints in the record", String(footprints.footprints.length)],
    ["Scope declaration", "none — the record declares no scope"],
  ],
};
assert.equal(scopes.activeScope.posture, "fixture_active_scope_not_live_selection");
for (const lens of LENSES) {
  const { doc, root, parts } = makeDom();
  assert.equal(renderLensPreview(doc, lens), true, lens);
  assert.deepEqual(facts(parts), expected[lens], lens);
  assert.equal(root.dataset.lensRenderPosture, "rendered_fixture_only");
  assert.equal(root.dataset.authority, "none");
  assert.match(parts.whole.textContent, /^Whole committed fixture record — not filtered to Agents\. Navigation context is not evidence scope\.$/);
  assert.equal(parts.full.getAttribute("href"), `#pond-${lens}`, "full-page access preserved");
  assert.ok(parts.truth.textContent.length > 20);
}

// 2. Navigation-context isolation: the space label changes only the disclaimer.
for (const lens of LENSES) {
  const a = makeDom("Agents"); const b = makeDom("Work");
  renderLensPreview(a.doc, lens); renderLensPreview(b.doc, lens);
  assert.deepEqual(facts(a.parts), facts(b.parts), `${lens} summary identical in every space`);
  assert.equal(a.parts.truth.textContent, b.parts.truth.textContent);
  assert.match(b.parts.whole.textContent, /not filtered to Work/);
}

// 3. Switching never retains stale content.
{
  const { doc, parts } = makeDom();
  renderLensPreview(doc, "scopes"); renderLensPreview(doc, "evidence");
  assert.doesNotMatch(JSON.stringify(facts(parts)), /Project X|Scope kinds/);
}

// 4. Fail closed after a successful render.
const mutate = (rec, fn) => { const bad = clone(rec); fn(bad); return bad; };
const own = (t, k) => Object.defineProperty(t, k, { value: { x: 1 }, enumerable: true, writable: true, configurable: true });
const adversarial = {
  scopes: {
    "forged scope binding": mutate(scopes, (r) => { r.scopedTo = "agents"; }),
    "active scope promoted live": mutate(scopes, (r) => { r.activeScope.posture = "live_selection"; }),
    "authority set": mutate(scopes, (r) => { r.authority = "some"; }),
    "proto key": own(clone(scopes), "__proto__"),
  },
  evidence: {
    "state rewritten": mutate(evidence, (r) => { r.entries[1].state = "fresh"; }),
    "verified forged": mutate(evidence, (r) => { r.entries[0].verifiedCount = 1; }),
    "constructor key": own(clone(evidence), "constructor"),
    "oversized": mutate(evidence, (r) => { r.truthLine = "x".repeat(5000); }),
  },
  footprints: {
    "lane promoted": mutate(footprints, (r) => { r.footprints[1].lane = "occurred"; }),
    "dropped": mutate(footprints, (r) => { r.footprints.pop(); }),
    "prototype key": own(clone(footprints), "prototype"),
    "null": null,
  },
};
for (const lens of LENSES) {
  const getter = clone(COMMITTED_SAFE(lens)); Object.defineProperty(getter, "truthLine", { get() { throw new Error("boom"); }, enumerable: true });
  adversarial[lens]["throwing getter"] = getter;
  const cyc = clone(COMMITTED_SAFE(lens)); cyc.self = cyc; adversarial[lens].cycle = cyc;
  const sym = clone(COMMITTED_SAFE(lens)); sym[Symbol("x")] = 1; adversarial[lens].symbol = sym;
  adversarial[lens]["exotic prototype"] = Object.setPrototypeOf(clone(COMMITTED_SAFE(lens)), { x: 1 });
  for (const [name, bad] of Object.entries(adversarial[lens])) {
    const { doc, root, parts } = makeDom();
    assert.equal(renderLensPreview(doc, lens), true, `${lens} ${name} baseline`);
    let result;
    assert.doesNotThrow(() => { result = renderLensPreview(doc, lens, bad); }, `${lens} ${name}`);
    assert.equal(result, false, `${lens} ${name}`);
    assert.equal(root.dataset.lensRenderPosture, "fail_closed", `${lens} ${name}`);
    assert.equal(root.dataset.authority, "none");
    assert.equal(parts.whole.textContent, "", `${lens} ${name} whole cleared`);
    assert.equal(parts.truth.textContent, "", `${lens} ${name} truth cleared`);
    assert.equal(parts.summary.children.length, 1);
    assert.equal(parts.summary.children[0].textContent, "Unavailable", `${lens} ${name}`);
  }
}
// S2B-R1: the committed adversarial set is exactly 24 cases (8 per lens).
assert.equal(LENSES.reduce((n, lens) => n + Object.keys(adversarial[lens]).length, 0), 24, "24 adversarial cases");
function COMMITTED_SAFE(lens) { return { scopes, evidence, footprints }[lens]; }

// 5. Open, switch, Escape, Close and navigation-close focus behaviour.
{
  const { doc, root, parts, opener, switches, shell, docListeners } = makeDom();
  assert.equal(initLensDrawer(doc), true);
  opener.listeners.click[0]();
  assert.equal(root.hidden, false);
  assert.equal(opener.getAttribute("aria-expanded"), "true");
  assert.equal(parts.title.focused, 1, "focus moves to the drawer heading");
  assert.ok(shell.classList.set.has("has-lens-drawer"));
  assert.equal(switches[0].getAttribute("aria-pressed"), "true");
  switches[2].listeners.click[0]();
  assert.deepEqual(facts(parts), expected.footprints);
  assert.deepEqual(switches.map((b) => b.getAttribute("aria-pressed")), ["false", "false", "true"]);
  let prevented = false;
  docListeners.keydown[0]({ key: "Escape", preventDefault() { prevented = true; } });
  assert.ok(prevented);
  assert.equal(root.hidden, true);
  assert.equal(opener.getAttribute("aria-expanded"), "false");
  assert.equal(opener.focused, 1, "Escape returns focus to the originating control");
  assert.equal(parts.summary.children.length, 0, "closed drawer keeps no summary");
  assert.equal(shell.classList.set.has("has-lens-drawer"), false);
  opener.listeners.click[0]();
  parts.close.listeners.click[0]();
  assert.equal(opener.focused, 2, "Close returns focus");
  opener.listeners.click[0]();
  parts.full.listeners.click[0]();
  assert.equal(root.hidden, true);
  assert.equal(opener.focused, 2, "page navigation does not steal focus back");
  openLensDrawer(doc, "evidence", opener);
  closeLensDrawer(doc, { restoreFocus: false });
  assert.equal(opener.focused, 2);
}

// 5b. S2B-R1: modal precedence, current-page full link, no focus left hidden.
{
  // Deed-detail modal open; the drawer listener runs first.
  const { doc, root, opener, docListeners } = makeDom();
  const bodyClasses = new Set();
  doc.body = { classList: { contains: (c) => bodyClasses.has(c) } };
  initLensDrawer(doc);
  opener.listeners.click[0]();
  bodyClasses.add("is-modal-open");
  let prevented = false;
  docListeners.keydown[0]({ key: "Escape", defaultPrevented: false, preventDefault() { prevented = true; } });
  assert.equal(root.hidden, false, "Escape over the modal leaves the drawer open");
  assert.equal(prevented, false);
  assert.equal(opener.focused, 0, "drawer does not pull focus from the modal");
  // The modal's own listener ran first and consumed Escape.
  bodyClasses.delete("is-modal-open");
  docListeners.keydown[0]({ key: "Escape", defaultPrevented: true, preventDefault() {} });
  assert.equal(root.hidden, false, "Escape consumed by the modal does not also close the drawer");
  // Next Escape, modal gone: the drawer closes and restores focus.
  docListeners.keydown[0]({ key: "Escape", defaultPrevented: false, preventDefault() {} });
  assert.equal(root.hidden, true);
  assert.equal(opener.focused, 1);
}
{
  const { doc, root, parts, opener, shell } = makeDom();
  initLensDrawer(doc);
  shell.dataset.activeView = "evidence";
  openLensDrawer(doc, "scopes", opener);
  assert.equal(parts.full.dataset.lensFullCurrent, "false");
  assert.equal(parts.full.getAttribute("aria-current"), null);
  assert.equal(parts.full.textContent, "Open the full Scopes page →");
  renderLensPreview(doc, "evidence");
  assert.equal(parts.full.dataset.lensFullCurrent, "true");
  assert.equal(parts.full.getAttribute("aria-current"), "page");
  assert.equal(parts.full.textContent, "You are on the full Evidence page — close preview");
  let prevented = false;
  parts.full.listeners.click[0]({ preventDefault() { prevented = true; } });
  assert.ok(prevented, "no same-page navigation");
  assert.equal(root.hidden, true);
  assert.equal(opener.focused, 1, "focus returns to the opener, not the hidden link");
  // Navigation close with focus still inside the drawer falls back to the opener.
  openLensDrawer(doc, "scopes", opener);
  doc.activeElement = parts.full;
  root.contains = (n) => n === parts.full;
  closeLensDrawer(doc, { restoreFocus: false });
  assert.equal(opener.focused, 2, "no focus left on a hidden element");
}

// 6. Markup, shell wiring and hygiene.
const [html, css, shellJs, drawerJs, packageJson, ci] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-shell.js"), readRepo("ui/pond-lens-drawer.js"),
  readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
]);
assert.match(html, /<button class="compass-preview" type="button" aria-controls="pond-lens-drawer" aria-expanded="false" aria-label="Preview governance lenses" data-lens-preview-open>/);
assert.match(html, /<aside class="lens-drawer" id="pond-lens-drawer" aria-labelledby="lens-drawer-title" data-lens-drawer data-authority="none" data-runtime-connection="not_included" hidden>/);
assert.equal((html.match(/data-lens-switch="/g) || []).length, 3);
const aside = html.slice(html.indexOf('<aside class="lens-drawer"'), html.indexOf("</aside>", html.indexOf('<aside class="lens-drawer"')));
assert.doesNotMatch(aside, /data-pond-view-link|role="dialog"|aria-modal/, "non-modal; no duplicate route links");
for (const lens of ["scopes", "evidence", "footprints"]) {
  assert.match(html, new RegExp(`<a class="nav-item" href="#pond-${lens}" data-pond-view-link="${lens}"`), `full-page lens link kept: ${lens}`);
}
assert.equal((html.match(/<script type="module"/g) || []).length, 27, "no new module script — the shell imports the drawer");
assert.match(shellJs, /^import \{ initLensDrawer, closeLensDrawer \} from "\.\/pond-lens-drawer\.js";/);
assert.match(shellJs, /closeLensDrawer\(document, \{ restoreFocus: false \}\);/);
for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "innerHTML", "postMessage", "pushState", "replaceState", "location", ".hash"]) {
  assert.equal(drawerJs.includes(forbidden), false, `drawer: ${forbidden}`);
}
assert.match(drawerJs, /Navigation context is not evidence scope/);
const block = css.slice(css.indexOf("Shell S2B"), css.indexOf("/* Stage D-P36"));
assert.ok(css.indexOf("Shell S2A") < css.indexOf("Shell S2B") && css.indexOf("Shell S2B") < css.indexOf("/* Stage D-P36"));
assert.match(block, /prefers-reduced-motion: reduce\) \{\s*\.lens-drawer \{ animation: none; \}/);
assert.match(block, /:focus-visible/);
assert.match(block, /\.lens-drawer\[hidden\] \{ display: none; \}/, "closed drawer leaves the tab order");
assert.match(block, /bottom: calc\(72px \+ env\(safe-area-inset-bottom\)\)/, "sheet sits above the Compass bar");
assert.match(block, /\.pond-shell\.has-lens-drawer \{ padding-bottom/, "content can scroll clear of the sheet");
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) assert.ok(size >= 10, `ladder floor ${size}`);

// 7. Wiring: both verify jobs, after S2A.
assert.match(packageJson, /"test:shell-s2b": "node scripts\/pond-shell-s2b-selftest\.mjs"/);
assert.equal((ci.match(/Verify Shell S2B governance lens drawer/g) || []).length, 2);
assert.match(ci, /Verify Shell S2A Pond Compass navigation[\s\S]{0,200}Verify Shell S2B governance lens drawer/);

console.log("POND_SHELL_S2B_LENS_DRAWER_SELFTEST_PASS · 7 blocks + 24 adversarial + R1");
