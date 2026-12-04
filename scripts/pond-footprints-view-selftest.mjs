#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stageDP17DecisionMatrix as p17 } from "../src/fixtures/stage-d-p17-pond-delivery.ts";
import { stageDP18DispatchMatrix as p18 } from "../src/fixtures/stage-d-p18-pond-dispatch.ts";
import { stageDP19ReceiptMatrix as p19 } from "../src/fixtures/stage-d-p19-pond-receipts.ts";
import { stageDP20TransportPolicyMatrix as p20, stageDP20RemoteMessageMatrix as p20r } from "../src/fixtures/stage-d-p20-pond-transport.ts";
import generatedRecord from "../ui/generated/pond-stage-d-footprints.js";
import { renderPondFootprintsView } from "../ui/pond-footprints-view.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));
const LANES = ["proposed", "refused", "observed", "recorded", "occurred"];

// 1. Derived, not re-authored: one footprint per qualified fixture entry, in
// matrix order, carrying the fixture's own label, state and reason.
const fp = generatedRecord.footprints;
assert.equal(generatedRecord.contractVersion, "pond-footprints-view-d-p35");
assert.deepEqual(generatedRecord.lanes.map((l) => l.id), LANES);
const expected = [
  ...p17.map((e) => ["proposal", e.fixtureLabel, e.assessment.deliveryCandidateState, e.assessment.reason]),
  ...p18.map((e) => ["dispatch", e.fixtureLabel, e.assessment.dispatchState, e.assessment.reason]),
  ...p20.map((e) => ["transport", e.fixtureLabel, e.assessment.transportPolicyState, e.assessment.reason]),
  ...p19.map((e) => ["receipt", e.fixtureLabel, e.assessment.receiptState, e.assessment.reason]),
  ...p20r.map((e) => ["inbound", e.fixtureLabel, e.assessment.intakeState, e.assessment.reason]),
];
assert.equal(fp.length, expected.length);
fp.forEach((f, i) => assert.deepEqual([f.stage, f.ref, f.state, f.reason], expected[i].map(String), f.ref));
const count = (lane) => fp.filter((f) => f.lane === lane).length;
assert.deepEqual(LANES.map(count), [1, 69, 10, 4, 2]);
// Lane law: only positive contract states leave "refused"; inbound claims are
// observed, never admitted; nothing positive is invented.
for (const f of fp) {
  if (f.lane === "proposed") assert.equal(f.state, "delivery_candidate_prepared_session_scoped_no_dispatch");
  if (f.lane === "occurred") assert.equal(f.state, "dispatch_performed_session_scoped_in_process_no_receipt");
  if (f.lane === "recorded") assert.match(f.state, /^(transport_policy_recorded|receipt_recorded)_session_scoped/);
  if (f.lane === "observed") assert.equal(f.state, "remote_message_not_intaked");
  if (f.lane === "refused") assert.match(f.state, /_not_/);
}
assert.equal(generatedRecord.authority, "none");
assert.equal(generatedRecord.runtimeActivationPosture, "not_included");
for (const flag of Object.values(generatedRecord.law)) assert.equal(flag, false);
assert.match(generatedRecord.truthLine, /not user activity/);
assert.match(generatedRecord.truthLine, /not proof of delivery/);
for (const forbidden of ["append", "store", "ledger", "write", "send", "grant"]) {
  assert.equal(Object.hasOwn(generatedRecord, forbidden), false, forbidden);
}

// 2. Real renderer with a tiny DOM.
const node = (tag = "div") => ({
  tag, dataset: {}, className: "", children: [], textContent: "",
  append(...c) { this.children.push(...c); },
  replaceChildren(...c) { this.children = c; },
});
const makeDom = () => {
  const parts = { summary: node(), trail: node("ol"), lanes: node(), truth: node("p") };
  const nodes = new Map([
    ["[data-footprints-summary]", parts.summary],
    ["[data-footprints-trail]", parts.trail],
    ["[data-footprints-lanes]", parts.lanes],
    ["[data-footprints-truth-line]", parts.truth],
  ]);
  const root = node("main");
  root.dataset.footprintsRecordVersion = "pond-footprints-view-d-p35";
  root.querySelector = (q) => nodes.get(q) ?? null;
  const doc = { querySelector: (q) => q === "[data-footprints-view]" ? root : null, createElement: (t) => node(t) };
  return { doc, root, parts };
};
{
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondFootprintsView(doc), true);
  assert.equal(root.dataset.footprintsRenderPosture, "rendered_fixture_only");
  assert.equal(root.dataset.authority, "none");
  assert.deepEqual(parts.summary.children.map((t) => t.dataset.footprintLane), LANES);
  assert.deepEqual(parts.summary.children.map((t) => t.children[0].textContent), ["1", "69", "10", "4", "2"]);
  assert.deepEqual(parts.trail.children.map((s) => s.dataset.footprintLane),
    ["proposed", "occurred", "occurred", "recorded", "recorded", "recorded", "recorded"]);
  assert.deepEqual(parts.lanes.children.map((l) => l.children[1].children.length), [1, 69, 10, 4, 2]);
  const shown = JSON.stringify(parts);
  assert.match(shown, /never sent/);
  assert.match(shown, /never admitted/);
  assert.match(shown, /not proof of delivery/);
  assert.match(shown, /nothing left this workspace/);
  assert.match(shown, /confined/);
  assert.doesNotMatch(shown, /your activity|you sent|delivered successfully/i);
}

// 3. Adversarial: only the exact committed record renders; everything else
// fails closed, clears the view, keeps authority none, and never throws.
const mutate = (fn) => { const bad = clone(generatedRecord); fn(bad); return bad; };
const adversarial = {
  "wrong version": mutate((r) => { r.contractVersion = "pond-footprints-view-d-p00"; }),
  "authority set": mutate((r) => { r.authority = "some"; }),
  "activity law flipped": mutate((r) => { r.law.fixtureIsUserActivity = true; }),
  "ledger law flipped": mutate((r) => { r.law.footprintsAreAuditLedger = true; }),
  "receipt as proof": mutate((r) => { r.law.recordedReceiptIsDeliveryProof = true; }),
  "refusal promoted to occurred": mutate((r) => { r.footprints[1].lane = "occurred"; }),
  "inbound admitted": mutate((r) => { r.footprints[r.footprints.length - 1].lane = "recorded"; }),
  "reason rewritten": mutate((r) => { r.footprints[3].reason = "all_checks_satisfied"; }),
  "invented footprint": mutate((r) => { r.footprints.push(clone(r.footprints[0])); }),
  "dropped footprint": mutate((r) => { r.footprints.pop(); }),
  "reordered lanes": mutate((r) => { r.lanes.reverse(); }),
  "unknown lane": mutate((r) => { r.footprints[0].lane = "happened"; }),
  "extra field": mutate((r) => { r.footprints[0].userId = "u1"; }),
  "oversized string": mutate((r) => { r.truthLine = "x".repeat(5000); }),
  "too deep": mutate((r) => { let o = r; for (let i = 0; i < 10; i += 1) { o.n = {}; o = o.n; } }),
  "null record": null,
  "string record": "record",
};
const own = (target, key) => Object.defineProperty(target, key, { value: { inherited: true }, enumerable: true, writable: true, configurable: true });
for (const key of ["__proto__", "constructor", "prototype"]) {
  adversarial[`root ${key}`] = own(clone(generatedRecord), key);
  const nested = clone(generatedRecord); own(nested.footprints[0], key); adversarial[`nested ${key}`] = nested;
  const law = clone(generatedRecord); own(law.law, key); adversarial[`law ${key}`] = law;
}
adversarial["JSON.parse own __proto__"] = JSON.parse(JSON.stringify(generatedRecord).replace(/^\{/, '{"__proto__":{"x":1},'));
const accessor = clone(generatedRecord);
Object.defineProperty(accessor, "footprints", { get() { throw new Error("boom"); }, enumerable: true });
adversarial["throwing getter"] = accessor;
const sym = clone(generatedRecord); sym[Symbol("x")] = 1; adversarial.symbol = sym;
adversarial["exotic prototype"] = Object.setPrototypeOf(clone(generatedRecord), { inherited: true });
const cyc = clone(generatedRecord); cyc.self = cyc; adversarial.cycle = cyc;
for (const [name, bad] of Object.entries(adversarial)) {
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondFootprintsView(doc), true, name); // refusal after a successful render
  let result;
  assert.doesNotThrow(() => { result = renderPondFootprintsView(doc, bad); }, name);
  assert.equal(result, false, name);
  assert.equal(root.dataset.footprintsRenderPosture, "fail_closed", name);
  assert.equal(root.dataset.authority, "none", name);
  assert.equal(parts.trail.children.length, 0, name);
  assert.equal(parts.lanes.children.length, 0, name);
  assert.match(parts.truth.textContent, /^Unavailable/, name);
}

// 4. Shell, nav, and seams.
const [html, css, ui, shellJs, packageJson, ci, gen] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-footprints-view.js"),
  readRepo("ui/pond-shell.js"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
  readRepo("ui/generated/pond-stage-d-footprints.js"),
]);
await readRepo("ui/generated/pond-stage-d-footprints-provenance.json");
assert.ok(gen.length < 64000, "the browser ships the derived record only, not the fixture tree");
assert.match(html, /<a class="nav-item" href="#pond-footprints" data-pond-view-link="footprints" data-resting-label="Read-only">/);
assert.doesNotMatch(html, /<span>Footprints<\/span><small>Later<\/small>/);
assert.match(html, /data-footprints-record-version="pond-footprints-view-d-p35"/);
assert.ok(html.indexOf('data-pond-view="footprints"') > html.indexOf('data-pond-view="evidence"'));
const scriptAt = html.indexOf('src="pond-footprints-view.js"');
assert.ok(scriptAt > html.indexOf('src="pond-evidence-view.js"') && scriptAt < html.indexOf('src="pond-shell.js"'));
// D-P35-R1: the trail is stage-arranged separate assessments, never a causal chain or timeline.
const trailNote = html.match(/<p class="footprints-trail-note" data-footprints-trail-note>([^<]*)<\/p>/);
assert.ok(trailNote, "the trail carries its truth note");
assert.match(trailNote[1], /Separate fixture assessments arranged by stage/);
assert.match(trailNote[1], /not one linked transaction and not a timeline/);
assert.doesNotMatch(trailNote[1], /in order|then |led to|caused/i);
assert.match(shellJs, /supportedViews = new Set\(\[[^\]]*"footprints"/);
assert.match(shellJs, /"#pond-footprints": "footprints"/);
assert.match(shellJs, /view === "footprints"\s*\n\s*\? "#pond-footprints"/);

// 5. Hygiene: no transport, storage, listener, markup injection or ledger write.
for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "innerHTML", "addEventListener", "JSON.stringify", "postMessage"]) {
  assert.equal(ui.includes(forbidden), false, forbidden);
}
const block = css.slice(css.indexOf("Stage D-P35"), css.indexOf("Shell polish S1") < 0 ? undefined : css.indexOf("Shell polish S1")); /* S1 recorded seam: the block ends where the side-panel polish begins */
assert.ok(block.length > 0);
for (const rule of block.split("\n").filter((l) => l.includes("{") && !l.trim().startsWith("/*"))) {
  assert.ok(rule.trim().startsWith(".footprints-stage"), `D-P35 rule must stay footprints-stage scoped: ${rule}`);
}
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
  assert.ok(size >= 10, `ladder floor: ${size}`);
}

// 6. Wiring: both verify jobs, after D-P34.
assert.match(packageJson, /"test:stage-d-p35": "node scripts\/pond-footprints-view-selftest\.mjs"/);
assert.match(packageJson, /"stage-d:render-footprints-view": "node scripts\/render-stage-d-footprints-view\.mjs"/);
assert.equal((ci.match(/Verify Stage D-P35 footprints view/g) || []).length, 2, "D-P35 must run in both verify jobs");
assert.match(ci, /Verify Stage D-P34 evidence view[\s\S]{0,200}Verify Stage D-P35 footprints view/);

console.log("POND_STAGE_DP35_FOOTPRINTS_VIEW_SELFTEST_PASS · 6 blocks + adversarial");
