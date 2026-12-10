#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stageA4ProjectionEnvelopeFixtureMatrix as matrix } from "../src/fixtures/stage-a4-projection-envelope.ts";
import generatedRecord from "../ui/generated/pond-stage-d-evidence.js";
import { renderPondEvidenceView } from "../ui/pond-evidence-view.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));

// 1. Derived, not re-authored: five entries in the A4 matrix order, each
// matching its envelope; nothing is verified; evidence stays reference-only.
assert.equal(generatedRecord.contractVersion, "pond-evidence-view-d-p34");
assert.equal(generatedRecord.source.envelopeContractVersion, "pond-projection-envelope-a4");
assert.deepEqual(generatedRecord.entries.map((e) => e.state), ["fresh", "stale", "missing", "unknown", "conflicting"]);
matrix.forEach((envelope, i) => {
  const entry = generatedRecord.entries[i];
  assert.equal(entry.subject.subjectRef, envelope.subject.subjectRef);
  assert.equal(entry.subject.subjectRevision, envelope.subject.subjectRevision);
  assert.equal(entry.source.sourceRef, envelope.sourceRef);
  assert.equal(entry.scopeRef, envelope.sourceScopeRef);
  assert.equal(entry.canonicalOutcome, envelope.canonicalOutcome);
  assert.deepEqual(entry.observation, clone(envelope.observation));
  assert.deepEqual(entry.evidence.map((r) => r.evidenceRef), envelope.evidenceReferences.map((r) => r.evidenceRef));
  assert.equal(entry.verifiedCount, 0);
  for (const reference of entry.evidence) assert.equal(reference.posture, "reference_only_not_verified");
});
assert.deepEqual(generatedRecord.questions.map((q) => q.id), ["know", "origin", "scope", "verified", "uncertain"]);
assert.equal(generatedRecord.authority, "none");
assert.equal(generatedRecord.runtimeActivationPosture, "not_included");
for (const flag of Object.values(generatedRecord.law)) assert.equal(flag, false);
for (const forbidden of ["verify", "select", "release", "grant", "admit", "fetch", "send"]) {
  assert.equal(Object.hasOwn(generatedRecord, forbidden), false, forbidden);
}

// 2. Real renderer with a tiny DOM.
const node = (tag = "div") => ({
  tag, dataset: {}, className: "", children: [], textContent: "",
  append(...c) { this.children.push(...c); },
  replaceChildren(...c) { this.children = c; },
});
const makeDom = () => {
  const parts = { summary: node(), cards: node(), truth: node("p") };
  const nodes = new Map([
    ["[data-evidence-summary]", parts.summary],
    ["[data-evidence-cards]", parts.cards],
    ["[data-evidence-truth-line]", parts.truth],
  ]);
  const root = node("main");
  root.dataset.evidenceRecordVersion = "pond-evidence-view-d-p34";
  root.querySelector = (q) => nodes.get(q) ?? null;
  const doc = { querySelector: (q) => q === "[data-evidence-view]" ? root : null, createElement: (t) => node(t) };
  return { doc, root, parts };
};
{
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondEvidenceView(doc), true);
  assert.equal(root.dataset.evidenceRenderPosture, "rendered_fixture_only");
  assert.equal(root.dataset.authority, "none");
  assert.equal(parts.cards.children.length, 5);
  assert.deepEqual(parts.cards.children.map((c) => c.dataset.evidenceState), ["fresh", "stale", "missing", "unknown", "conflicting"]);
  for (const card of parts.cards.children) {
    assert.deepEqual(card.children.slice(1).map((s) => s.dataset.evidenceQuestion), ["know", "origin", "scope", "verified", "uncertain"]);
  }
  const text = JSON.stringify(parts.summary);
  assert.match(text, /"1"|1/);
  assert.match(JSON.stringify(parts.cards), /0 — not independently verified by this workspace/);
  assert.match(JSON.stringify(parts.cards), /not a judgment of validity/);
  assert.doesNotMatch(JSON.stringify(parts.cards), /invalid evidence|evidence is invalid/);
  assert.match(JSON.stringify(parts.summary), /independently verified here/);
  assert.match(JSON.stringify(parts.cards.children[4]), /no winner|fixture-r2 @/);
  assert.match(parts.truth.textContent, /not proof/);
}

// 3. Adversarial: only the exact committed record renders; everything else
// fails closed, clears the view, keeps authority none, and never throws.
const mutate = (fn) => { const bad = clone(generatedRecord); fn(bad); return bad; };
const adversarial = {
  "wrong version": mutate((r) => { r.contractVersion = "pond-evidence-view-d-p00"; }),
  "authority set": mutate((r) => { r.authority = "some"; }),
  "law flag true": mutate((r) => { r.law.renderingIsVerification = true; }),
  "verified count raised": mutate((r) => { r.entries[0].verifiedCount = 1; }),
  "evidence marked verified": mutate((r) => { r.entries[0].evidence[0].posture = "verified"; }),
  "reordered entries": mutate((r) => { r.entries.reverse(); }),
  "duplicate entry": mutate((r) => { r.entries[1] = clone(r.entries[0]); }),
  "null entry": mutate((r) => { r.entries[2] = null; }),
  "dropped entry": mutate((r) => { r.entries.pop(); }),
  "reordered questions": mutate((r) => { r.questions.reverse(); }),
  "wrong source class": mutate((r) => { r.entries[0].source.sourceClass = "live"; }),
  "swapped scope ref": mutate((r) => { r.entries[3].scopeRef = "scope:other"; }),
  "extra field": mutate((r) => { r.entries[0].extra = true; }),
  "oversized string": mutate((r) => { r.truthLine = "x".repeat(5000); }),
  "too deep": mutate((r) => { let o = r; for (let i = 0; i < 10; i += 1) { o.n = {}; o = o.n; } }),
  "null record": null,
  "string record": "record",
};
for (const [name, bad] of Object.entries(adversarial)) {
  const { doc, root, parts } = makeDom();
  let result;
  assert.doesNotThrow(() => { result = renderPondEvidenceView(doc, bad); }, name);
  assert.equal(result, false, name);
  assert.equal(root.dataset.evidenceRenderPosture, "fail_closed", name);
  assert.equal(root.dataset.authority, "none", name);
  assert.equal(parts.cards.children.length, 0, name);
  assert.match(parts.truth.textContent, /^Unavailable/, name);
}
{
  // Hostile objects: accessor, throwing getter, symbol key, exotic prototype,
  // Proxy that changes its answers, and a cycle — all fail closed.
  const hostile = {};
  const accessor = clone(generatedRecord);
  Object.defineProperty(accessor, "entries", { get() { throw new Error("boom"); }, enumerable: true });
  hostile["throwing getter"] = accessor;
  const benignGetter = clone(generatedRecord);
  Object.defineProperty(benignGetter, "kind", { get() { return generatedRecord.kind; }, enumerable: true });
  hostile["benign getter"] = benignGetter;
  const sym = clone(generatedRecord); sym[Symbol("x")] = 1; hostile.symbol = sym;
  hostile["exotic prototype"] = Object.setPrototypeOf(clone(generatedRecord), { inherited: true });
  const cyc = clone(generatedRecord); cyc.self = cyc; hostile.cycle = cyc;
  let reads = 0;
  hostile["flip-flop proxy"] = new Proxy(clone(generatedRecord), {
    get(target, key) { reads += 1; return reads > 1 && key === "authority" ? "some" : target[key]; },
  });
  for (const [name, bad] of Object.entries(hostile)) {
    const { doc, root } = makeDom();
    let result;
    assert.doesNotThrow(() => { result = renderPondEvidenceView(doc, bad); }, name);
    // The flip-flop proxy is snapshotted once; it either fails closed or renders the exact committed data.
    if (name === "flip-flop proxy") {
      assert.ok(result === true || result === false);
      assert.equal(root.dataset.authority, "none");
    } else {
      assert.equal(result, false, name);
      assert.equal(root.dataset.evidenceRenderPosture, "fail_closed", name);
    }
  }
}
{
  // D-P34-R1: own enumerable prototype-related keys, root and nested, fail closed —
  // including after a successful render.
  const own = (target, key) => Object.defineProperty(target, key, { value: { inherited: true }, enumerable: true, writable: true, configurable: true });
  const cases = {};
  for (const key of ["__proto__", "constructor", "prototype"]) {
    cases[`root ${key}`] = own(clone(generatedRecord), key);
    const nested = clone(generatedRecord); own(nested.entries[0], key); cases[`nested ${key}`] = nested;
    const deep = clone(generatedRecord); own(deep.entries[0].subject, key); cases[`deep ${key}`] = deep;
  }
  const parsed = JSON.parse(JSON.stringify(generatedRecord).replace(/^\{/, '{"__proto__":{"x":1},'));
  assert.ok(Object.hasOwn(parsed, "__proto__"));
  cases["JSON.parse own __proto__"] = parsed;
  for (const [name, bad] of Object.entries(cases)) {
    const { doc, root, parts } = makeDom();
    assert.equal(renderPondEvidenceView(doc), true, name);
    let result;
    assert.doesNotThrow(() => { result = renderPondEvidenceView(doc, bad); }, name);
    assert.equal(result, false, name);
    assert.equal(root.dataset.evidenceRenderPosture, "fail_closed", name);
    assert.equal(root.dataset.authority, "none", name);
    assert.equal(parts.cards.children.length, 0, name);
  }
  // Wording: fixture truth, not current runtime truth or canonical ownership.
  const { doc, parts } = makeDom();
  assert.equal(renderPondEvidenceView(doc), true);
  const shown = JSON.stringify(parts.summary) + JSON.stringify(parts.cards);
  assert.match(shown, /fixture-declared fresh/);
  assert.doesNotMatch(shown, /known and current/);
  assert.match(shown, /Source scope/);
  assert.doesNotMatch(shown, /scope that owns/);
}
{
  // Invalid after success clears the view.
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondEvidenceView(doc), true);
  assert.equal(parts.cards.children.length, 5);
  assert.equal(renderPondEvidenceView(doc, adversarial["reordered entries"]), false);
  assert.equal(root.dataset.evidenceRenderPosture, "fail_closed");
  assert.equal(parts.cards.children.length, 0);
  assert.match(JSON.stringify(parts.summary), /Withheld/);
}

// 4. Shell, nav, and seams.
const [html, css, ui, shellJs, packageJson, ci] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-evidence-view.js"),
  readRepo("ui/pond-shell.js"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
]);
await readRepo("ui/generated/pond-stage-d-evidence-provenance.json");
assert.match(html, /<li><a class="nav-item" href="#pond-evidence" data-pond-view-link="evidence" data-resting-label="Read-only">/);
assert.doesNotMatch(html, /<li>Evidence <small>Later<\/small><\/li>/);
assert.match(html, /data-pond-view="evidence"/);
assert.match(html, /data-evidence-record-version="pond-evidence-view-d-p34"/);
assert.match(shellJs, /supportedViews = new Set\(\[[^\]]*"evidence"/);
assert.match(shellJs, /"#pond-evidence": "evidence"/);
assert.match(shellJs, /view === "evidence"\s*\n\s*\? "#pond-evidence"/);
assert.ok(html.indexOf('data-pond-view="evidence"') > html.indexOf('data-pond-view="scopes"'));
const scriptAt = html.indexOf('src="pond-evidence-view.js"');
assert.ok(scriptAt > 0 && scriptAt < html.indexOf('src="pond-shell.js"'));
// Complementary, not duplicated: the Forge inspector stays in Knowledge and is untouched.
assert.ok(html.includes("data-forge-inspector"));
assert.equal(ui.includes("forge"), false, "the evidence view must not reuse the Forge inspector");

// 5. Hygiene.
for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "innerHTML", "addEventListener", "JSON.stringify"]) {
  assert.equal(ui.includes(forbidden), false, forbidden);
}
const block = css.slice(css.indexOf("Stage D-P34"), css.indexOf("Stage D-P35")); /* D-P35 recorded seam: the block ends where the footprints block begins */
assert.ok(block.length > 0);
for (const rule of block.split("\n").filter((l) => l.includes("{") && !l.trim().startsWith("/*"))) {
  assert.ok(rule.trim().startsWith(".evidence-stage"), `D-P34 rule must stay evidence-stage scoped: ${rule}`);
}
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
  assert.ok(size >= 10, `ladder floor: ${size}`);
}

// 6. Wiring: both verify jobs, after D-P33.
assert.match(packageJson, /"test:stage-d-p34": "node scripts\/pond-evidence-view-selftest\.mjs"/);
assert.match(packageJson, /"stage-d:render-evidence-view": "node scripts\/render-stage-d-evidence-view\.mjs"/);
assert.equal((ci.match(/Verify Stage D-P34 evidence view/g) || []).length, 2, "D-P34 must run in both verify jobs");
assert.match(ci, /Verify Stage D-P33 scopes view[\s\S]{0,200}Verify Stage D-P34 evidence view[\s\S]{0,1100}Check committed diff whitespace/ /* window widened 1000→1100 in H2-C1 (recorded seam: the additive H2-C1 step) */ /* window widened 900→1000 in S2D2 (recorded seam: the additive Shell S2D2 step) */ /* window widened 800→900 in S2D1 (recorded seam: the additive Shell S2D1 step) */ /* window widened 700→800 in LORE-LAND-AMBIENCE-001 (recorded seam: the additive Lore Land ambience step) */ /* window widened 500→600 in S2C1 (recorded seam: the additive Shell S2C1 step) */ /* window widened 400→500 in S2B (recorded seam: the additive Shell S2B step) */ /* window widened 300→400 in S2A (recorded seam: the additive Shell S2A step lands before the whitespace gate) */ /* window widened 200→300 in D-P36 (recorded seam: the additive connections step lands before the whitespace gate) */);

console.log("POND_STAGE_DP34_EVIDENCE_VIEW_SELFTEST_PASS · 6 blocks + adversarial");
