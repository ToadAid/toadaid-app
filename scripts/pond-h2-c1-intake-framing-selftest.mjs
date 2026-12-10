#!/usr/bin/env node
// H2-C1 selftest: the Connections view presents the Bridge Stage 55A declared
// intake-framing posture and its Stage 55A-R1 canonical reconciliation, bound
// to one exact merged and qualified Bridge commit, provider-neutral, with no
// authority, no intake runtime, no delivery runtime and no identity binding.
//
// Source re-extraction: App CI cannot read the private Bridge repository. When
// POND_BRIDGE_REPO points at a local Bridge clone, block 5 re-reads both pinned
// blobs with git, proves their blob ids, and re-extracts the seven channel
// classes, the four fail-closed outcomes, the channel map and D1-D4 from source.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { h2C1BridgeStage55AIntakeFraming as c1 } from "../src/fixtures/h2-c1-bridge-stage55a-intake-framing.ts";
import generatedRecord from "../ui/generated/pond-stage-d-connections.js";
import { renderPondConnectionsView } from "../ui/pond-connections-view.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));
const r = generatedRecord;
const f = r.intakeFraming;

const CLASSES = ["trusted_runtime_configuration", "operator_task_input", "conversation_context", "retrieved_evidence", "canonical_memory", "provider_output", "authority_decisions"];
const OUTCOMES = ["unsupported_trusted_framing", "unknown_channel_precedence", "provider_incompatible", "insufficient_evidence"];
const PINS = {
  commit: "a7e3e4d7ded84c8766203103a49af9331ba0c919",
  tree: "e9a7d73e05ed84ea96dc52f300e6065a4f35a618",
  framingPath: "src/stage55AGovernedAgentIntakeFramingChannelContract.ts",
  framingBlob: "4b81e398d8923a11cbe84d6de7f98a85efe48a0a",
  reconciliationPath: "src/stage55ACanonReconciliation.ts",
  reconciliationBlob: "9bc818b40cca06bd2281e650fe7fd52502de88bf",
  historicalLaw: "53de8698a6da1c14da752b637b825ca80ebd9d0f",
  reconciledLaw: "e5120b2e0c982a527abcdc33b1c4f7db16f066d8",
};

// 1. Exact source commitment (frozen table) and fixture law.
assert.equal(c1.sourceIdentity.repositoryOwner, "ToadAid");
assert.equal(c1.sourceIdentity.repositoryName, "mirror-desktop-bridge");
assert.equal(c1.sourceIdentity.commit, PINS.commit);
assert.equal(c1.sourceIdentity.tree, PINS.tree);
assert.equal(c1.sourceIdentity.runtimeIdentityProof, false, "a source binding is not runtime identity proof");
assert.equal(c1.framingSource.modulePath, PINS.framingPath);
assert.equal(c1.framingSource.blob, PINS.framingBlob);
assert.equal(c1.framingSource.schemaVersion, "stage55a.governed_agent_intake_framing_channel.v1");
assert.equal(c1.reconciliationSource.modulePath, PINS.reconciliationPath);
assert.equal(c1.reconciliationSource.blob, PINS.reconciliationBlob);
assert.equal(c1.reconciliationSource.schemaVersion, "stage55a_r1.canon_reconciliation.v1");
assert.equal(c1.lawBasis.historicalCommit, PINS.historicalLaw);
assert.equal(c1.lawBasis.historicalPosture, "preserved_not_rewritten");
assert.equal(c1.lawBasis.reconciledCommit, PINS.reconciledLaw);
assert.deepEqual([...c1.channelClasses], CLASSES, "seven channel classes, declared order");
assert.deepEqual(c1.channelMap.map((x) => x.channelId), CLASSES, "one map row per class, declared order");
assert.deepEqual([...c1.failClosedOutcomes], OUTCOMES, "four fail-closed outcomes");
for (const row of c1.channelMap) {
  assert.equal(row.channelAuthority, "not_established_by_producer", row.channelId);
  assert.equal(row.grantsAuthority, false, row.channelId);
  assert.ok(OUTCOMES.includes(row.whenPrecedenceUnknownOrContradictory), row.channelId);
}
assert.deepEqual(c1.responsibilities.map((d) => d.decisionId), ["D1", "D2", "D3", "D4"]);
assert.ok(c1.responsibilities.every((d) => d.implementedByThisReconciliation === false), "exact source meaning");
assert.ok(c1.responsibilities.every((d) => d.runtimeImplementation === "not_established_here"), "evidence-bounded, not an ecosystem-wide absence claim");
assert.deepEqual(c1.responsibilities.map((d) => d.existingGroundwork), [null, null, null, "stage_55a_declared_channel_map"], "D4 groundwork preserved");
assert.equal(c1.orderingPosture, "declared_channel_ordering_only");
assert.equal(c1.verifiedRuntimePrecedence, "not_verified");
assert.equal(c1.deliveryState.deliveryRuntimeImplemented, false);
assert.equal(c1.identityBinding, "not_established");
assert.equal(c1.activation, "NOT_INCLUDED");
assert.equal(c1.authority, "none");

// 2. Re-extraction: the generated record is derived from the fixture, never re-authored.
assert.equal(f.contractVersion, "pond-connections-intake-framing-h2-c1");
assert.equal(f.statusLine, "Intake framing: declared · no intake runtime · no delivery state · activation NOT_INCLUDED");
assert.deepEqual(
  { commit: f.sourceBinding.commit, framingBlob: f.sourceBinding.framingBlob, reconciliationBlob: f.sourceBinding.reconciliationBlob },
  { commit: PINS.commit, framingBlob: PINS.framingBlob, reconciliationBlob: PINS.reconciliationBlob },
);
assert.equal(f.sourceBinding.posture, "source_binding_not_runtime_identity_proof");
assert.deepEqual(f.ordering.declared, CLASSES);
assert.equal(f.ordering.verifiedRuntimePrecedence, "not_verified");
assert.deepEqual(f.channels.map((x) => x.id), CLASSES);
for (const [i, row] of c1.channelMap.entries()) {
  assert.deepEqual(f.channels[i].writers, [...row.writers], `${row.channelId} writers verbatim`);
  assert.deepEqual(f.channels[i].readers, [...row.readers], `${row.channelId} readers verbatim`);
  assert.equal(f.channels[i].whenUnknown, row.whenPrecedenceUnknownOrContradictory);
  assert.equal(f.channels[i].channelAuthority, "not_established_by_producer");
  assert.notEqual(f.channels[i].precedence, "verified", "precedence is never presented as verified");
}
assert.deepEqual(f.failClosedOutcomes, OUTCOMES);
assert.deepEqual(f.responsibilities.map((d) => [d.decisionId, d.assigned, d.implementedByThisReconciliation, d.runtimeImplementation, d.groundwork]),
  c1.responsibilities.map((d) => [d.decisionId, d.bridgePosture, false, "not_established_here", d.existingGroundwork]));
assert.equal(f.ordering.plainWords, "A channel ordering is declared by the producer. Runtime precedence is not verified by this projection.");
assert.doesNotMatch(JSON.stringify(f), /by any receiver|implementedCapability|"runtimeImplemented"/, "no ecosystem-wide absence claims");
assert.equal(f.deliveryState.runtimeImplementation, "not_established_here");
assert.equal(f.deliveryState.implementedPerR1Record, false, "exact R1 source meaning");
assert.equal(f.identityBinding, "not_established");
assert.equal(f.activation, "NOT_INCLUDED");
assert.equal(f.authority, "none");
assert.equal(r.authority, "none");
assert.ok(r.distinctions.includes("Declared ordering ≠ verified precedence"));
assert.ok(r.distinctions.includes("Assigned responsibility ≠ established runtime implementation"));

// Provider-neutral: repository identity stays in provenance, never in the view record.
const recordText = JSON.stringify(r);
assert.doesNotMatch(recordText, /mirror-desktop-bridge|Mirror Desktop Bridge|ToadAid\/|https?:\/\/(?!scout\.example)/);
const provenance = JSON.parse(await readRepo("ui/generated/pond-stage-d-connections-provenance.json"));
assert.equal(provenance.intakeFramingSource.repository, "ToadAid/mirror-desktop-bridge");
assert.equal(provenance.intakeFramingSource.commit, PINS.commit);
assert.equal(provenance.intakeFramingSource.framing.blob, PINS.framingBlob);
assert.equal(provenance.intakeFramingSource.reconciliation.blob, PINS.reconciliationBlob);
assert.ok(provenance.inputs.includes("src/fixtures/h2-c1-bridge-stage55a-intake-framing.ts"));
// No activation, approval or operational-control vocabulary in the framing record.
assert.doesNotMatch(JSON.stringify(f), /\b(approve|approval_control|activate_now|enable_intake|connect_now|delivered|admitted_sender)\b/i);

// 3. Rendered card: declarations only, with the distinctions spelled out.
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
  return { doc: { querySelector: (q) => q === "[data-connections-view]" ? root : null, createElement: (t) => node(t) }, root, parts };
};
{
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondConnectionsView(doc), true);
  assert.equal(root.dataset.authority, "none");
  const card = parts.boundary.children.find((b) => b.dataset.connectionBoundary === "intake_framing");
  assert.ok(card, "intake-framing boundary card rendered");
  const shown = JSON.stringify(card);
  for (const must of [
    /Intake framing: declared · no intake runtime · no delivery state · activation NOT_INCLUDED/,
    /precedence not verified here/, /Runtime precedence is not verified by this projection/,
    /runtime not established here/, /implemented by this reconciliation: no · runtime implementation: not established here/,
    /existing groundwork: stage 55a declared channel map/,
    /authority not established by producer/, /source binding \(not runtime identity proof\)/,
    /historical law 53de8698 preserved/, /e5120b2e/, /Fails closed · 4 outcomes/,
  ]) assert.match(shown, must);
  assert.doesNotMatch(shown, /mirror-desktop-bridge|\bconnected\b|\bonline\b|\bverified precedence\b(?! )/i);
  const items = (n) => n.children.flatMap((c) => [c, ...items(c)]);
  assert.equal(items(card).filter((n) => n.dataset?.framingChannel).length, 7);
  assert.equal(items(card).filter((n) => n.dataset?.framingDecision).length, 4);
}

// 4. Adversarial: any drift from the exact committed record fails closed.
const mutate = (fn) => { const bad = clone(r); fn(bad); return bad; };
const flip = (hex) => hex.slice(0, -1) + (hex.at(-1) === "0" ? "1" : "0");
const adversarial = {
  "commit one-hex flip": mutate((x) => { x.intakeFraming.sourceBinding.commit = flip(x.intakeFraming.sourceBinding.commit); }),
  "framing blob one-hex flip": mutate((x) => { x.intakeFraming.sourceBinding.framingBlob = flip(x.intakeFraming.sourceBinding.framingBlob); }),
  "reconciliation blob flip": mutate((x) => { x.intakeFraming.sourceBinding.reconciliationBlob = flip(x.intakeFraming.sourceBinding.reconciliationBlob); }),
  "precedence claimed verified": mutate((x) => { x.intakeFraming.ordering.verifiedRuntimePrecedence = "verified"; }),
  "runtime claimed established": mutate((x) => { x.intakeFraming.responsibilities[1].runtimeImplementation = "established"; }),
  "producer authority widened": mutate((x) => { x.intakeFraming.channels[6].channelAuthority = "established"; }),
  "channel reordered": mutate((x) => { x.intakeFraming.channels.reverse(); }),
  "class dropped": mutate((x) => { x.intakeFraming.ordering.declared.pop(); }),
  "outcome dropped": mutate((x) => { x.intakeFraming.failClosedOutcomes.pop(); }),
  "decision dropped": mutate((x) => { x.intakeFraming.responsibilities.pop(); }),
  "delivery runtime claimed": mutate((x) => { x.intakeFraming.deliveryState.runtimeImplementation = "established"; }),
  "identity bound": mutate((x) => { x.intakeFraming.identityBinding = "established"; }),
  "activation included": mutate((x) => { x.intakeFraming.activation = "INCLUDED"; }),
  "authority granted": mutate((x) => { x.intakeFraming.authority = "some"; }),
  "runtime identity claimed": mutate((x) => { x.intakeFraming.sourceBinding.posture = "runtime_identity_proof"; }),
  "framing removed": mutate((x) => { delete x.intakeFraming; }),
  "extra control": mutate((x) => { x.intakeFraming.enableIntake = true; }),
};
for (const [name, bad] of Object.entries(adversarial)) {
  const { doc, root, parts } = makeDom();
  let result;
  assert.doesNotThrow(() => { result = renderPondConnectionsView(doc, bad); }, name);
  assert.equal(result, false, name);
  assert.equal(root.dataset.connectionsRenderPosture, "fail_closed", name);
  assert.equal(root.dataset.authority, "none", name);
  assert.equal(parts.boundary.children.length, 0, name);
}

// 5. Optional local re-extraction from the pinned Bridge source.
const bridge = process.env.POND_BRIDGE_REPO;
if (bridge) {
  const git = (...args) => execFileSync("git", ["-C", bridge, ...args], { encoding: "utf8" });
  assert.equal(git("rev-parse", `${PINS.commit}^{tree}`).trim(), PINS.tree, "tree pin");
  assert.equal(git("rev-parse", `${PINS.commit}:${PINS.framingPath}`).trim(), PINS.framingBlob, "framing blob pin");
  assert.equal(git("rev-parse", `${PINS.commit}:${PINS.reconciliationPath}`).trim(), PINS.reconciliationBlob, "reconciliation blob pin");
  const framing = git("show", `${PINS.commit}:${PINS.framingPath}`);
  const recon = git("show", `${PINS.commit}:${PINS.reconciliationPath}`);
  const list = (src, name) => {
    const m = src.match(new RegExp(`${name} = Object\\.freeze\\(\\[([\\s\\S]*?)\\]`));
    assert.ok(m, `extract ${name}`);
    return [...m[1].matchAll(/"([a-z0-9_]+)"/g)].map((x) => x[1]);
  };
  assert.deepEqual(list(framing, "STAGE_55A_TRUSTED_CHANNEL_CLASSES"), CLASSES, "re-extracted classes");
  assert.deepEqual(list(framing, "STAGE_55A_FAIL_CLOSED_OUTCOMES"), OUTCOMES, "re-extracted outcomes");
  assert.match(framing, /STAGE_55A_SCHEMA_VERSION = "stage55a\.governed_agent_intake_framing_channel\.v1"/);
  const mapBody = framing.slice(framing.indexOf("STAGE_55A_CHANNEL_MAP"), framing.indexOf("export type Stage55AIntakeFramingClass"));
  const rows = mapBody.split("channel_id:").slice(1);
  assert.equal(rows.length, 7, "re-extracted map rows");
  for (const [i, row] of rows.entries()) {
    const want = c1.channelMap[i];
    const arr = (key) => [...row.match(new RegExp(`${key}: Object\\.freeze\\(\\[([^\\]]*)\\]`))[1].matchAll(/"([a-z0-9_]+)"/g)].map((x) => x[1]);
    assert.equal(row.match(/"([a-z_]+)"/)[1], want.channelId);
    assert.deepEqual(arr("writers"), [...want.writers], `${want.channelId} writers`);
    assert.deepEqual(arr("readers"), [...want.readers], `${want.channelId} readers`);
    assert.equal(row.match(/when_precedence_unknown_or_contradictory: "([a-z_]+)"/)[1], want.whenPrecedenceUnknownOrContradictory);
    assert.equal(row.match(/precedence_verification: "([a-z_]+)"/)[1], want.precedenceVerification);
  }
  assert.match(recon, new RegExp(`commit: "${PINS.historicalLaw}"`));
  assert.match(recon, new RegExp(`commit: "${PINS.reconciledLaw}"`));
  const postures = [...recon.matchAll(/bridge_posture:\s*"([a-z0-9_]+)"/g)].map((x) => x[1]);
  assert.deepEqual(postures, c1.responsibilities.map((d) => d.bridgePosture), "re-extracted D1-D4 postures");
  assert.equal([...recon.matchAll(/implemented_by_this_reconciliation: false,/g)].length, 4);
  console.log("POND_H2_C1_BRIDGE_SOURCE_REEXTRACTION_PASS");
} else {
  console.log("POND_H2_C1_BRIDGE_SOURCE_REEXTRACTION_SKIPPED (set POND_BRIDGE_REPO to a local Bridge clone)");
}

// 6. Wiring and hygiene.
const [packageJson, ci, ui] = await Promise.all([readRepo("package.json"), readRepo(".github/workflows/ci.yml"), readRepo("ui/pond-connections-view.js")]);
assert.match(packageJson, /"test:h2-c1": "node scripts\/pond-h2-c1-intake-framing-selftest\.mjs"/);
assert.equal((ci.match(/Verify H2-C1 Connections intake framing/g) || []).length, 2, "H2-C1 must run in both verify jobs");
for (const forbidden of ["fetch(", "WebSocket", "EventSource", "localStorage", "innerHTML", "addEventListener", "XMLHttpRequest"]) {
  assert.equal(ui.includes(forbidden), false, forbidden);
}

console.log("POND_H2_C1_INTAKE_FRAMING_SELFTEST_PASS · 6 blocks + adversarial");
