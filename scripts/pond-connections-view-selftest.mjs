#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { stageDP25GenericAgentProjections as p25 } from "../src/fixtures/stage-d-p25-generic-agent-front-face.ts";
import { stageDP32AgentDockingBriefs as p32 } from "../src/fixtures/stage-d-p32-agent-docking-lane.ts";
import { stageDP20TransportPolicyMatrix as p20 } from "../src/fixtures/stage-d-p20-pond-transport.ts";
import { POND_STAGE_DP32_SEQUENCE_STEPS } from "../src/contracts/pond-agent-docking-lane.ts";
import generatedRecord from "../ui/generated/pond-stage-d-connections.js";
import { renderPondConnectionsView } from "../ui/pond-connections-view.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));
const POSTURES = ["declared_only", "awaiting_admission", "admitted_fixture"];
const r = generatedRecord;

// 1. Derived, not re-authored: one card per distinct D-P25/D-P32 agent, carrying
// the fixtures' own names, profiles, states and evidence; nothing established.
assert.equal(r.contractVersion, "pond-connections-view-d-p36");
assert.equal(r.kind, "pond-connections-view-composition-projection");
const ids = [...new Set([...p25.map((p) => p.agentId), ...p32.map((b) => b.agentId)])];
assert.deepEqual(r.connections.map((c) => c.agentId), ids);
for (const c of r.connections) {
  const face = p25.find((p) => p.agentId === c.agentId);
  const brief = p32.find((b) => b.agentId === c.agentId);
  assert.equal(c.displayName, (face ?? brief).displayName);
  assert.equal(c.profile, (face ?? brief).profile, "profile verbatim from fixture — never inferred");
  assert.equal(c.admissionState, (face ?? brief).admissionState);
  assert.equal(c.declared.connectionState, face ? face.connectionState : null);
  assert.deepEqual(c.identity.presentedEvidence.map((e) => e.evidenceClass), (brief?.presentedEvidence ?? []).map((e) => e.evidenceClass));
  assert.equal(c.established, false);
  assert.equal(c.identity.verified, false);
  assert.ok(c.identity.presentedEvidence.every((e) => e.verificationBasis === "declared_not_verified"));
  assert.deepEqual(c.outstandingSteps, [...POND_STAGE_DP32_SEQUENCE_STEPS], "frozen six-step sequence reused verbatim");
  assert.ok(POSTURES.includes(c.posture));
  assert.notEqual(c.posture, "admitted_fixture", "no fixture is admitted");
  assert.match(c.unavailableBecause[0], /no conforming connection-provider projection/);
}
assert.deepEqual(r.connections.map((c) => c.posture), ["awaiting_admission", "awaiting_admission", "declared_only", "declared_only"]);
assert.deepEqual(r.steps.map((s) => s.id), [...POND_STAGE_DP32_SEQUENCE_STEPS]);
assert.equal(r.transport.policies, p20.length);
assert.equal(r.transport.recorded + r.transport.refused, p20.length);
assert.deepEqual([r.transport.recorded, r.transport.refused], [2, 17]);
assert.deepEqual(r.distinctions, ["Descriptor ≠ identity proof", "Reachability ≠ admission", "Admission ≠ Grant", "Transport ≠ authority", "Receipt ≠ proof of delivery", "Declared ordering ≠ verified precedence", "Assigned responsibility ≠ established runtime implementation"]);
assert.equal(r.provider.posture, "no_projection_available_to_this_workspace");
// R1 semantic regressions: fixture-bounded admission wording, unknown stays
// unknown, the ladder is a docking reference, capability authorization is
// separate from connection/admission, and provider absence is workspace-bounded.
{
  const all = JSON.stringify(r);
  assert.doesNotMatch(all, /in any scope|not_present|no (?:connection-)?provider exists(?! elsewhere)/i);
  for (const c of r.connections) {
    assert.match(c.unavailableBecause[2], new RegExp(`^admission is ${c.admissionState.replaceAll("_", " ")} in this fixture — no admission decision is established by this projection$`));
    assert.match(c.unavailableBecause[0], /available to this workspace/);
  }
  assert.equal(r.connections.find((c) => c.agentId === "agent:community:sample-generic").admissionState, "unknown", "unknown stays unknown");
  assert.match(r.stepsReference, /remote\/community docking reference/);
  assert.match(r.stepsReference, /not every agent profile necessarily requires the same admission ceremony/);
  assert.deepEqual(r.steps.map((x) => x.phase), ["connection_and_admission", "connection_and_admission", "connection_and_admission", "connection_and_admission", "separate_capability_authorization", "separate_capability_authorization"]);
  const grant = r.steps.find((x) => x.id === "separate_current_capability_authorization");
  assert.match(grant.wouldSatisfy, /not to establish a connection/);
  assert.match(r.provider.plainWords, /available to this workspace/);
  assert.match(r.provider.plainWords, /not a claim that no provider exists elsewhere/);
}
assert.equal(r.source.sourceKind, "in_memory_fixture_only");
assert.match(r.source.providerBoundaryPosture, /^provider_neutral_no_transport_or_intake/);
assert.equal(r.authority, "none");
assert.equal(r.runtimeActivationPosture, "not_included");
for (const flag of Object.values(r.law)) assert.equal(flag, false);
assert.match(r.truthLine, /nothing here is connected/);
// Provider neutrality: no host is hardcoded anywhere in the projected data.
assert.doesNotMatch(JSON.stringify(r), /Mirror Desktop Bridge|mirror-bridge|localhost|https?:\/\/(?!scout\.example)/i);
for (const forbidden of ["connect", "endpoint", "credential", "grant", "listener", "transportUrl", "token"]) {
  assert.equal(Object.hasOwn(r, forbidden), false, forbidden);
}

// 2. Real renderer with a tiny DOM.
const node = (tag = "div") => ({
  tag, dataset: {}, className: "", children: [], textContent: "",
  append(...c) { this.children.push(...c); },
  replaceChildren(...c) { this.children = c; },
});
const makeDom = () => {
  const parts = { summary: node(), distinctions: node("ul"), cards: node(), boundary: node(), truth: node("p") };
  const nodes = new Map([
    ["[data-connections-summary]", parts.summary],
    ["[data-connections-distinctions]", parts.distinctions],
    ["[data-connections-cards]", parts.cards],
    ["[data-connections-boundary]", parts.boundary],
    ["[data-connections-truth-line]", parts.truth],
  ]);
  const root = node("main");
  root.dataset.connectionsRecordVersion = "pond-connections-view-d-p36";
  root.querySelector = (q) => nodes.get(q) ?? null;
  const doc = { querySelector: (q) => q === "[data-connections-view]" ? root : null, createElement: (t) => node(t) };
  return { doc, root, parts };
};
{
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondConnectionsView(doc), true);
  assert.equal(root.dataset.connectionsRenderPosture, "rendered_fixture_only");
  assert.equal(root.dataset.authority, "none");
  assert.deepEqual(parts.summary.children.map((t) => t.dataset.connectionPosture), [...POSTURES, "established"]);
  assert.deepEqual(parts.summary.children.map((t) => t.children[0].textContent), ["2", "2", "0", "0"]);
  assert.equal(parts.distinctions.children.length, 7);
  assert.equal(parts.cards.children.length, 4);
  assert.deepEqual(parts.boundary.children.map((b) => b.dataset.connectionBoundary), ["transport", "provider", "intake_framing"]);
  const shown = JSON.stringify(parts);
  for (const must of [/not established/, /declared, not verified/, /descriptor only — not identity proof/, /declared, not granted/, /Admission is not a Grant/, /no projection available here/, /docking reference/, /not to establish a connection/, /no external transport exists/, /2 recorded · 17 refused/]) {
    assert.match(shown, must);
  }
  assert.doesNotMatch(shown, /\bconnected successfully\b|\bonline\b|\bverified identity\b/i);
}

// 3. Adversarial: only the exact committed record renders; everything else
// fails closed, clears the view, keeps authority none, and never throws.
const mutate = (fn) => { const bad = clone(r); fn(bad); return bad; };
const adversarial = {
  "wrong version": mutate((x) => { x.contractVersion = "pond-connections-view-d-p00"; }),
  "authority set": mutate((x) => { x.authority = "some"; }),
  "activation": mutate((x) => { x.runtimeActivationPosture = "included"; }),
  "established flipped": mutate((x) => { x.connections[0].established = true; }),
  "identity verified": mutate((x) => { x.connections[2].identity.verified = true; }),
  "connection law flipped": mutate((x) => { x.law.connectionIsEstablished = true; }),
  "contract law flipped": mutate((x) => { x.law.compositionIsConnectionContract = true; }),
  "provider hardcoded": mutate((x) => { x.law.providerIsHardcoded = true; }),
  "provider present": mutate((x) => { x.provider.posture = "present"; }),
  "reference dropped": mutate((x) => { delete x.stepsReference; }),
  "categorical admission claim": mutate((x) => { x.connections[0].unavailableBecause[2] = "admission is not established — no admission decision exists in any scope"; }),
  "grant made universal": mutate((x) => { x.steps[5].phase = "connection_and_admission"; }),
  "source widened": mutate((x) => { x.source.sourceKind = "conforming_provider_projected_source"; }),
  "posture promoted": mutate((x) => { x.connections[3].posture = "admitted_fixture"; }),
  "admission rewritten": mutate((x) => { x.connections[0].admissionState = "active"; }),
  "step dropped": mutate((x) => { x.connections[0].outstandingSteps.pop(); }),
  "distinction dropped": mutate((x) => { x.distinctions.pop(); }),
  "invented connection": mutate((x) => { x.connections.push(clone(x.connections[0])); }),
  "unknown type": mutate((x) => { x.connections[0].connectionType = "wallet"; }),
  "extra field": mutate((x) => { x.connections[0].endpoint = "wss://x"; }),
  "oversized string": mutate((x) => { x.truthLine = "x".repeat(5000); }),
  "too deep": mutate((x) => { let o = x; for (let i = 0; i < 10; i += 1) { o.n = {}; o = o.n; } }),
  "null record": null,
  "string record": "record",
};
const own = (target, key) => Object.defineProperty(target, key, { value: { inherited: true }, enumerable: true, writable: true, configurable: true });
for (const key of ["__proto__", "constructor", "prototype"]) {
  adversarial[`root ${key}`] = own(clone(r), key);
  const nested = clone(r); own(nested.connections[0], key); adversarial[`nested ${key}`] = nested;
  const law = clone(r); own(law.law, key); adversarial[`law ${key}`] = law;
}
adversarial["JSON.parse own __proto__"] = JSON.parse(JSON.stringify(r).replace(/^\{/, '{"__proto__":{"x":1},'));
const accessor = clone(r);
Object.defineProperty(accessor, "connections", { get() { throw new Error("boom"); }, enumerable: true });
adversarial["throwing getter"] = accessor;
const sym = clone(r); sym[Symbol("x")] = 1; adversarial.symbol = sym;
adversarial["exotic prototype"] = Object.setPrototypeOf(clone(r), { inherited: true });
const cyc = clone(r); cyc.self = cyc; adversarial.cycle = cyc;
for (const [name, bad] of Object.entries(adversarial)) {
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondConnectionsView(doc), true, name);
  let result;
  assert.doesNotThrow(() => { result = renderPondConnectionsView(doc, bad); }, name);
  assert.equal(result, false, name);
  assert.equal(root.dataset.connectionsRenderPosture, "fail_closed", name);
  assert.equal(root.dataset.authority, "none", name);
  assert.equal(parts.cards.children.length, 0, name);
  assert.equal(parts.boundary.children.length, 0, name);
  assert.equal(parts.distinctions.children.length, 0, name);
  assert.match(parts.truth.textContent, /^Unavailable/, name);
}

// 4. Shell, nav, and seams.
const [html, css, ui, shellJs, packageJson, ci, gen, p25src, p32src] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-connections-view.js"),
  readRepo("ui/pond-shell.js"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
  readRepo("ui/generated/pond-stage-d-connections.js"),
  readRepo("src/contracts/pond-generic-agent-front-face.ts"), readRepo("src/contracts/pond-agent-docking-lane.ts"),
]);
await readRepo("ui/generated/pond-stage-d-connections-provenance.json");
assert.ok(gen.length < 32000, "the browser ships the derived record only");
assert.match(html, /<a class="nav-item" href="#pond-connections" data-pond-view-link="connections" data-resting-label="Read-only">/);
assert.doesNotMatch(html, /<li>Connections <small>Later<\/small><\/li>/);
assert.match(html, /data-connections-record-version="pond-connections-view-d-p36"/);
assert.ok(html.indexOf('data-pond-view="connections"') > html.indexOf('data-pond-view="footprints"'));
const scriptAt = html.indexOf('src="pond-connections-view.js"');
assert.ok(scriptAt > html.indexOf('src="pond-footprints-view.js"') && scriptAt < html.indexOf('src="pond-shell.js"'));
assert.match(shellJs, /supportedViews = new Set\(\[[^\]]*"connections"/);
assert.match(shellJs, /"#pond-connections": "connections"/);
assert.match(shellJs, /view === "connections"\s*\n\s*\? "#pond-connections"/);
// Frozen D-P25/D-P32 shapes untouched by this cut.
assert.match(p25src, /readonly projectionSourceKind: "in_memory_fixture_only";/);
assert.doesNotMatch(p25src + p32src, /conforming_provider_projected_source/);

// 5. Hygiene: no transport, storage, listener or markup injection.
for (const forbidden of ["fetch(", "WebSocket", "EventSource", "localStorage", "sessionStorage", "indexedDB", "innerHTML", "addEventListener", "JSON.stringify", "postMessage", "XMLHttpRequest"]) {
  assert.equal(ui.includes(forbidden), false, forbidden);
}
const block = css.slice(css.indexOf("Stage D-P36"));
assert.ok(block.length > 0);
for (const rule of block.split("\n").filter((l) => l.includes("{") && !l.trim().startsWith("/*") && !l.trim().startsWith("@media"))) {
  assert.ok(rule.trim().startsWith(".connections-stage"), `D-P36 rule must stay connections-stage scoped: ${rule}`);
}
for (const media of block.split("\n").filter((l) => l.trim().startsWith("@media"))) {
  assert.ok([...media.matchAll(/\} (\.[\w-]+)/g), ...media.matchAll(/\{ (\.[\w-]+)/g)].every((m) => m[1] === ".connections-stage"), media);
}
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
  assert.ok(size >= 10, `ladder floor: ${size}`);
}

// Deterministic render parity: a fresh render is byte-identical to the committed artifacts.
assert.match(execFileSync(process.execPath, [new URL("./render-stage-d-connections-view.mjs", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /POND_STAGE_D_CONNECTIONS_VIEW_RENDER_CHECK_PASS/);

// 6. Wiring: both verify jobs, after D-P35.
assert.match(packageJson, /"test:stage-d-p36": "node scripts\/pond-connections-view-selftest\.mjs"/);
assert.match(packageJson, /"stage-d:render-connections-view": "node scripts\/render-stage-d-connections-view\.mjs"/);
assert.equal((ci.match(/Verify Stage D-P36 connections view/g) || []).length, 2, "D-P36 must run in both verify jobs");
assert.match(ci, /Verify Stage D-P35 footprints view[\s\S]{0,200}Verify Stage D-P36 connections view/);

console.log("POND_STAGE_DP36_CONNECTIONS_VIEW_SELFTEST_PASS · 6 blocks + adversarial");
