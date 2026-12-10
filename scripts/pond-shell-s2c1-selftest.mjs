#!/usr/bin/env node
// Shell S2C1 — Daily Intelligence Home selftest: source derivation for every
// "Today in the Pond" row, known-zero versus unavailable versus not-loaded,
// fixture truth (86 whole-record footprints, separate from the session),
// stale-content clearing on failure, Continue derived only from held
// conversation records, starter chips that fill the draft and never submit,
// targeted lens Preview through the one S2B drawer, markup, hygiene and CI.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import footprints from "../ui/generated/pond-stage-d-footprints.js";
import { deriveHomeSummary, renderHomeSummary, initHome, POSTURE, BADGE, HOME_SUMMARY_VERSION } from "../ui/pond-home-summary.js";
import { initLensDrawer, closeLensDrawer, LENSES } from "../ui/pond-lens-drawer.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const row = (summary, id) => summary.rows.find((r) => r.id === id);
const empty = { held: false, entries: [] };
const entries = (n, ref = "Specialist Agent A") => ({ held: n > 0, entries: Array.from({ length: n }, () => ({ addressedAgentRef: ref, composedText: "secret draft" })) });
const NOW = () => 1_765_000_000_000;
const base = { conversations: () => empty, receipts: () => ({ receipts: [] }), footprints: () => footprints, now: NOW };
let blocks = 0;

// 1. Default derivation over the real modules: known zeros, fixture, honest gaps.
{
  const s = deriveHomeSummary();
  assert.equal(s.contractVersion, HOME_SUMMARY_VERSION);
  assert.equal(s.authority, "none");
  assert.deepEqual(s.rows.map((r) => r.id), ["conversations", "receipts", "session-footprints", "fixture-footprints", "world"]);
  assert.equal(row(s, "conversations").posture, POSTURE.zero);
  assert.equal(row(s, "receipts").posture, POSTURE.zero);
  assert.equal(row(s, "session-footprints").posture, POSTURE.unavailable);
  assert.equal(row(s, "world").posture, POSTURE.notLoaded);
  for (const r of s.rows) {
    assert.ok(r.source.length > 10 && r.meaning.length > 10, `${r.id} names source and meaning`);
    assert.ok(Object.hasOwn(BADGE, r.posture));
  }
  assert.match(row(s, "conversations").source, /D-P16/);
  assert.match(row(s, "receipts").source, /D-P19/);
  assert.match(row(s, "receipts").meaning, /Not delivery to any external agent/);
  assert.equal(s.continue.posture, POSTURE.zero);
  assert.equal(s.continue.canReturn, false);
  blocks += 1;
}

// 2. Fixture truth: the whole committed record, never the session.
{
  assert.equal(footprints.footprints.length, 86);
  const f = row(deriveHomeSummary(base), "fixture-footprints");
  assert.equal(f.posture, POSTURE.fixture);
  assert.equal(f.value, "86 fixture footprints");
  assert.match(f.meaning, /Not your activity, not this session/);
  assert.match(f.source, /D-P35 · whole committed record/);
  const session = row(deriveHomeSummary(base), "session-footprints");
  assert.notEqual(session.posture, POSTURE.zero, "session footprints are never a zero");
  assert.doesNotMatch(session.value, /\d/);
  blocks += 1;
}

// 3. Current-session observations count only held records.
{
  const s = deriveHomeSummary({ ...base, conversations: () => entries(3), receipts: () => ({ receipts: [{}, {}] }) });
  assert.equal(row(s, "conversations").posture, POSTURE.session);
  assert.equal(row(s, "conversations").value, "3 compositions recorded");
  assert.equal(row(s, "receipts").value, "2 delivered receipts recorded");
  assert.equal(deriveHomeSummary({ ...base, conversations: () => entries(1) }).rows[0].value, "1 composition recorded");
  // Receipts are evaluated at the supplied instant only.
  let seen = null;
  deriveHomeSummary({ ...base, receipts: (t) => { seen = t; return { receipts: [] }; } });
  assert.equal(seen, NOW());
  blocks += 1;
}

// 4. Unavailable is never zero (12 adversarial cases, count asserted).
{
  const bad = [
    ["conversations", { conversations: () => { throw new Error("x"); } }],
    ["conversations", { conversations: () => null }],
    ["conversations", { conversations: () => ({ held: true, entries: [] }) }],
    ["conversations", { conversations: () => ({ held: false, entries: [{}] }) }],
    ["conversations", { conversations: () => ({ entries: [] }) }],
    ["receipts", { receipts: () => { throw new Error("x"); } }],
    ["receipts", { receipts: () => ({}) }],
    ["receipts", { receipts: () => ({ receipts: "2" }) }],
    ["receipts", { now: () => { throw new Error("clock"); } }],
    ["receipts", { now: () => Number.NaN }],
    ["fixture-footprints", { footprints: () => ({ ...footprints, contractVersion: "forged" }) }],
    ["fixture-footprints", { footprints: () => ({ ...footprints, source: { sourceKind: "live" } }) }],
  ];
  assert.equal(bad.length, 12);
  for (const [id, override] of bad) {
    const r = row(deriveHomeSummary({ ...base, ...override }), id);
    assert.equal(r.posture, POSTURE.unavailable, `${id} unavailable`);
    assert.doesNotMatch(r.value, /^0\b|No /, `${id} not shown as zero`);
  }
  const c = deriveHomeSummary({ ...base, conversations: () => { throw new Error("x"); } }).continue;
  assert.equal(c.posture, POSTURE.unavailable);
  assert.equal(c.canReturn, false);
  blocks += 1;
}

// Tiny DOM.
const node = (tag = "div") => ({
  tag, dataset: {}, className: "", children: [], textContent: "", hidden: false, attrs: {}, listeners: {}, focused: 0, value: "",
  append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; },
  setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; },
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, focus() { this.focused += 1; },
  click() { for (const f of this.listeners.click ?? []) f({ preventDefault() {} }); },
});
const makeDoc = () => {
  const list = node("ol"); const cont = node("p"); const back = node("button"); back.hidden = true;
  const composer = node("textarea"); const compose = node("button");
  const chips = ["What is a Lore Land Deed?", "Explain Scopes simply."].map((t) => { const b = node("button"); b.dataset.homeStarter = t; return b; });
  const one = { "[data-home-summary-list]": list, "[data-home-continue]": cont, "[data-home-continue-action]": back, "#pond-conversation-message": composer };
  const docListeners = {};
  const doc = {
    createElement: (t) => node(t),
    querySelector: (q) => one[q] ?? null,
    querySelectorAll: (q) => q === "[data-home-starter]" ? chips : q === "[data-home-compose], [data-home-continue-action]" ? [compose, back] : [],
    addEventListener: (t, f) => { (docListeners[t] ||= []).push(f); },
  };
  return { doc, list, cont, back, composer, compose, chips, docListeners };
};

// 5. Rendering: badges, sources, and no stale rows after a failure.
{
  const d = makeDoc();
  assert.equal(renderHomeSummary(d.doc, { ...base, conversations: () => entries(2, "Specialist Agent A") }), true);
  assert.equal(d.list.children.length, 5);
  const first = d.list.children[0];
  assert.equal(first.dataset.homePosture, POSTURE.session);
  assert.equal(first.children[1].textContent, "This session");
  assert.match(first.children[0].children[2].textContent, /^Source: Conversation lane D-P16/);
  assert.match(d.cont.textContent, /addressed to Specialist Agent A\. It was recorded in this session, not delivered\./);
  assert.doesNotMatch(d.cont.textContent, /secret draft/, "composed text is never echoed on Home");
  assert.equal(d.back.hidden, false);
  // A later failing render clears earlier rows and the Continue action.
  const throwing = new Proxy({}, { get() { throw new Error("hostile"); }, ownKeys() { throw new Error("hostile"); } });
  assert.equal(renderHomeSummary(d.doc, throwing), false);
  assert.equal(d.list.children.length, 1);
  assert.equal(d.list.children[0].textContent, "Today in the Pond is unavailable.");
  assert.equal(d.list.dataset.homeSummaryPosture, "fail_closed");
  assert.equal(d.back.hidden, true);
  assert.equal(d.cont.textContent, "Not available.");
  // Unavailable rows render as "Unavailable", never "Known zero".
  renderHomeSummary(d.doc, { ...base, conversations: () => null });
  assert.equal(d.list.children[0].children[1].textContent, "Unavailable");
  blocks += 1;
}

// 6. Starter chips fill the draft only; Start focuses the composer.
{
  const d = makeDoc();
  initHome(d.doc);
  d.chips[1].click();
  assert.equal(d.composer.value, "Explain Scopes simply.");
  assert.equal(d.composer.focused, 1);
  d.compose.click();
  assert.equal(d.composer.focused, 2);
  assert.equal(d.composer.value, "Explain Scopes simply.", "Start does not clear or send the draft");
  // R1: a nonempty human draft is preserved, never overwritten; focus still moves.
  d.composer.value = "My own question about Deeds";
  d.chips[0].click();
  assert.equal(d.composer.value, "My own question about Deeds", "human draft preserved");
  assert.equal(d.composer.focused, 3);
  d.composer.value = "   ";
  d.chips[0].click();
  assert.equal(d.composer.value, "What is a Lore Land Deed?", "whitespace-only draft counts as empty");
  blocks += 1;
}

// 7. Targeted lens Preview: the one S2B drawer, opened to the requested lens.
{
  const part = () => node();
  const parts = { "[data-lens-title]": part(), "[data-lens-whole]": part(), "[data-lens-summary]": part(), "[data-lens-truth]": part(), "[data-lens-full]": part(), "[data-lens-close]": part() };
  const drawer = node("aside"); drawer.hidden = true; drawer.querySelector = (q) => parts[q] ?? null; drawer.contains = () => false;
  const compass = node("button"); compass.dataset.lensPreviewOpen = "";
  const targets = LENSES.map((l) => { const b = node("button"); b.dataset.lensPreviewTarget = l; return b; });
  const switches = LENSES.map((l) => { const b = node("button"); b.dataset.lensSwitch = l; return b; });
  const shell = node(); shell.classList = { add() {}, remove() {} };
  const doc = {
    body: { classList: { contains: () => false } }, activeElement: null,
    createElement: (t) => node(t),
    querySelector: (q) => q === "[data-lens-drawer]" ? drawer : q === ".pond-shell" ? shell : null,
    querySelectorAll: (q) => q === "[data-lens-preview-open]" ? [compass] : q === "[data-lens-switch]" ? switches : q === "[data-lens-preview-target]" ? targets : [],
    addEventListener() {},
  };
  assert.equal(initLensDrawer(doc), true);
  targets[2].click();
  assert.equal(drawer.hidden, false);
  assert.equal(drawer.dataset.lensPreview, "footprints");
  assert.equal(parts["[data-lens-title]"].textContent, "Footprints preview");
  assert.deepEqual(targets.map((b) => b.getAttribute("aria-expanded")), ["false", "false", "true"]);
  assert.equal(compass.getAttribute("aria-expanded"), "true", "Compass Preview state unchanged");
  targets[1].click(); // switch while open: same drawer, new lens, new opener
  assert.equal(drawer.dataset.lensPreview, "evidence");
  assert.equal(parts["[data-lens-summary]"].children[0].children.length, 5, "whole-record Evidence summary");
  closeLensDrawer(doc);
  assert.equal(drawer.hidden, true);
  assert.equal(targets[1].focused, 1, "focus returns to the originating Home control");
  assert.deepEqual(targets.map((b) => b.getAttribute("aria-expanded")), ["false", "false", "false"]);
  // Compass Preview still opens to its remembered default and restores to itself.
  compass.click();
  assert.equal(drawer.dataset.lensPreview, "scopes");
  closeLensDrawer(doc);
  assert.equal(compass.focused, 1);
  blocks += 1;
}

// 8. Markup, hygiene and CI wiring.
{
  const [html, js, drawerJs, css, pkg, ci] = await Promise.all([
    readRepo("ui/pond-desktop.html"), readRepo("ui/pond-home-summary.js"), readRepo("ui/pond-lens-drawer.js"),
    readRepo("ui/pond-desktop.css"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
  ]);
  assert.match(html, /<h2 class="home-greeting" id="home-greeting">Welcome to the Pond, frog\.<\/h2>/);
  assert.match(html, /A place to think, explore and work alongside intelligence\. Your decisions remain your own\./);
  assert.equal((html.match(/<li class="home-lens">[^\n]*data-lens-preview-target="(scopes|evidence|footprints)"/g) || []).length, 3);
  assert.equal((html.match(/data-lens-drawer/g) || []).length, 1, "no second drawer");
  for (const l of LENSES) assert.match(html, new RegExp(`class="home-lens-open" href="#pond-${l}"`));
  assert.match(html, /data-home-starter="[^"]+"/);
  assert.doesNotMatch(html, /type="submit"[^>]*data-home-starter/);
  assert.doesNotMatch(html, /intention|Quiet mode/i, "deferred items absent");
  assert.match(html, /Footprints<small>Consequence assessments<\/small>/);
  assert.ok(!html.includes("What acted, and when"), "R1: fixture-honest Footprints wording");
  for (const kept of ["data-conversation-address", "data-conversation-send", "data-chat-transcript", "mic-button", "lore-island-grove", "agent-presence"]) {
    assert.ok(html.includes(kept), `${kept} preserved`);
  }
  assert.ok(!html.includes('src="pond-home-summary.js"'), "no new module script — the shell imports Home");
  assert.match(await readRepo("ui/pond-shell.js"), /import \{ initHome \} from "\.\/pond-home-summary\.js";[\s\S]*initLensDrawer\(document\);\ninitHome\(document\);/);
  assert.ok(css.indexOf("Shell S2B") < css.indexOf("Shell S2C1") && css.indexOf("Shell S2C1") < css.indexOf("/* Stage D-P36"), "S2C1 styles sit between S2B and D-P36");
  for (const banned of ["fetch(", "XMLHttpRequest", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "history.", "location.", "innerHTML", "requestSubmit", ".submit(", "dispatchEvent"]) {
    assert.ok(!js.includes(banned), `home summary avoids ${banned}`);
  }
  assert.ok(!drawerJs.includes("history.") && !drawerJs.includes("location."));
  assert.match(css, /Shell S2C1 — Daily Intelligence Home/);
  assert.doesNotMatch(css.slice(css.indexOf("Shell S2C1"), css.indexOf("/* Shell S2C2")), /animation\s*:|transition\s*:/);
  assert.match(pkg, /"test:shell-s2c1": "node scripts\/pond-shell-s2c1-selftest\.mjs"/);
  assert.equal((pkg.match(/"test:/g) || []).length, 59); /* 58→59 in H2-C1 (recorded seam: test:h2-c1) */ /* 57→58 in S2D2 (recorded seam: test:shell-s2d2) */ /* 56→57 in S2D1 (recorded seam: test:shell-s2d1) */ /* 55→56 in LORE-LAND-AMBIENCE-001 (recorded seam: test:lore-ambience) */ /* 53→54 in S2C1B, 54→55 in S2C2 (recorded seams: test:shell-s2c1b, test:shell-s2c2) */
  assert.equal((ci.match(/Verify Shell S2C1 daily intelligence Home/g) || []).length, 2);
  assert.match(ci, /Verify Shell S2B governance lens drawer[\s\S]{0,200}Verify Shell S2C1 daily intelligence Home/);
  blocks += 1;
}

assert.equal(blocks, 8);
console.log("POND_SHELL_S2C1_HOME_SELFTEST_PASS · 8 blocks + 12 adversarial");
