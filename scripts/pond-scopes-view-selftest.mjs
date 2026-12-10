#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  stageA6PrincipalARef,
  stageA6PrincipalBRef,
  stageA6PersonalScopeARef,
  stageA6PersonalScopeBRef,
  stageA6ProjectScopeXRef,
  stageA6ScopeIsolationProofCorpus,
} from "../src/fixtures/stage-a6-scope-isolation-proof.ts";
import generatedRecord from "../ui/generated/pond-stage-d-scopes.js";
import { renderPondScopesView } from "../ui/pond-scopes-view.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const clone = (value) => JSON.parse(JSON.stringify(value));

// 1. The record is derived from the A6 corpus, reused unchanged: two
// principals, five scopes, and every grid cell matches an A6 view exactly.
assert.equal(generatedRecord.contractVersion, "pond-scopes-view-d-p33");
assert.equal(generatedRecord.source.proofContractVersion, "pond-scope-isolation-proof-a6");
assert.deepEqual(generatedRecord.principals.map((p) => p.principalRef), [stageA6PrincipalARef, stageA6PrincipalBRef]);
assert.deepEqual(
  generatedRecord.scopes.map((s) => s.scopeKind),
  ["personal", "personal", "shared", "project", "public"],
);
let seen = 0;
for (const row of generatedRecord.grid) {
  for (const cell of row.cells) {
    const view = stageA6ScopeIsolationProofCorpus.views.find((v) =>
      v.viewerPrincipalRef === row.principalRef && v.viewScopeRef === cell.scopeRef);
    if (view) {
      seen += 1;
      assert.equal(cell.visibility, "sees_only_scope_owned_records");
      assert.deepEqual(cell.includedRecordRefs, [...view.includedRecordRefs]);
    } else {
      assert.equal(cell.visibility, "no_view_in_fixture");
      assert.deepEqual(cell.includedRecordRefs, []);
    }
  }
}
assert.equal(seen, stageA6ScopeIsolationProofCorpus.views.length, "every A6 view lands in the grid");
const cellOf = (principal, scope) => generatedRecord.grid
  .find((row) => row.principalRef === principal).cells.find((cell) => cell.scopeRef === scope);
assert.equal(cellOf(stageA6PrincipalARef, stageA6PersonalScopeBRef).visibility, "no_view_in_fixture");
assert.equal(cellOf(stageA6PrincipalBRef, stageA6PersonalScopeARef).visibility, "no_view_in_fixture");

// 2. Law and posture: the A6 law carried verbatim, the active scope is a
// fixture (not a live selection), and the four kinds are the A2 vocabulary.
assert.deepEqual(generatedRecord.law, { ...stageA6ScopeIsolationProofCorpus.proofLaw });
assert.equal(generatedRecord.law.membershipUnionsPersonalState, false);
assert.equal(generatedRecord.law.renderingOrRetrievalIsRelease, false);
assert.equal(generatedRecord.law.proofConfersAuthority, false);
assert.equal(generatedRecord.activeScope.scopeRef, stageA6ProjectScopeXRef);
assert.equal(generatedRecord.activeScope.posture, "fixture_active_scope_not_live_selection");
assert.deepEqual(generatedRecord.scopeKinds.map((k) => k.kind), ["personal", "shared", "project", "public"]);
assert.equal(generatedRecord.authority, "none");
assert.equal(generatedRecord.runtimeActivationPosture, "not_included");

// 3. The generated record exposes no selection, sharing, release, or
// transport surface.
for (const forbidden of ["select", "switchScope", "share", "release", "grant", "join", "admit", "fetch", "send"]) {
  assert.equal(Object.hasOwn(generatedRecord, forbidden), false, forbidden);
}

// 4. Drive the real renderer with a tiny DOM: fill-once, text only,
// fail-closed on a version tie break or an invalid record.
const node = (tag = "div") => ({
  tag,
  dataset: {},
  className: "",
  children: [],
  textContent: "",
  append(...children) { this.children.push(...children); },
  replaceChildren(...children) { this.children = children; },
});
const makeDom = () => {
  const parts = {
    active: node(), kinds: node(), grid: node(), truth: node("p"),
  };
  const nodes = new Map([
    ["[data-scopes-active]", parts.active],
    ["[data-scopes-kinds]", parts.kinds],
    ["[data-scopes-grid]", parts.grid],
    ["[data-scopes-truth-line]", parts.truth],
  ]);
  const root = node("main");
  root.dataset.scopesRecordVersion = "pond-scopes-view-d-p33";
  root.querySelector = (query) => nodes.get(query) ?? null;
  const doc = {
    querySelector: (query) => query === "[data-scopes-view]" ? root : null,
    createElement: (tag) => node(tag),
  };
  return { doc, root, parts };
};
{
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondScopesView(doc), true);
  assert.equal(root.dataset.scopesRenderPosture, "rendered_fixture_only");
  assert.equal(root.dataset.authority, "none");
  assert.equal(parts.active.dataset.scopeKind, "project");
  assert.match(JSON.stringify(parts.active), /not a live selection/);
  assert.equal(parts.kinds.children.length, 4);
  const table = parts.grid.children[0];
  assert.equal(table.tag, "table");
  const rows = table.children[1].children;
  assert.equal(rows.length, 2);
  assert.equal(rows[0].children.length, 6);
  assert.equal(rows[0].children[2].dataset.visibility, "no_view_in_fixture");
  assert.match(JSON.stringify(table), /sees only Shared Y's own records/);
  assert.match(parts.truth.textContent, /grants no authority/);
}
{
  const { doc, root, parts } = makeDom();
  root.dataset.scopesRecordVersion = "pond-scopes-view-d-p00";
  assert.equal(renderPondScopesView(doc), false);
  assert.equal(root.dataset.scopesRenderPosture, "fail_closed");
  assert.match(parts.truth.textContent, /projection record failed validation/);
}
{
  const { doc, root } = makeDom();
  const bad = clone(generatedRecord);
  bad.law.proofConfersAuthority = true;
  assert.equal(renderPondScopesView(doc, bad), false);
  assert.equal(root.dataset.scopesRenderPosture, "fail_closed");
}
{
  const { doc, root } = makeDom();
  assert.equal(renderPondScopesView(doc, { ...clone(generatedRecord), authority: "some" }), false);
  assert.equal(root.dataset.scopesRenderPosture, "fail_closed");
}

// 4b. D-P33-R1 adversarial cases: the renderer accepts only the exact
// committed fixture projection; every other record fails closed, clears the
// presentation, keeps authority none, and never throws.
const mutate = (fn) => { const bad = clone(generatedRecord); fn(bad); return bad; };
const adversarial = {
  "null grid cell": mutate((r) => { r.grid[0].cells[1] = null; }),
  "malformed grid cell": mutate((r) => { r.grid[1].cells[2] = { scopeRef: 7 }; }),
  "reordered scope cells": mutate((r) => { r.grid[0].cells.reverse(); }),
  "duplicate scope cell": mutate((r) => { r.grid[0].cells[1] = clone(r.grid[0].cells[0]); }),
  "reordered scope headings": mutate((r) => { r.scopes.reverse(); }),
  "reordered principals": mutate((r) => { r.principals.reverse(); }),
  "unknown visibility": mutate((r) => { r.grid[0].cells[0].visibility = "sees_everything"; }),
  "cross-personal visibility": mutate((r) => {
    r.grid[0].cells[1].visibility = "sees_only_scope_owned_records";
    r.grid[0].cells[1].includedRecordRefs = [...r.grid[1].cells[1].includedRecordRefs];
  }),
  "wrong included record refs": mutate((r) => { r.grid[1].cells[4].includedRecordRefs = ["record:other"]; }),
  "wrong source identity": mutate((r) => { r.source.sourceId = "pond:live:somewhere-else"; }),
  "wrong source kind": mutate((r) => { r.source.sourceKind = "network"; }),
};
for (const [name, bad] of Object.entries(adversarial)) {
  const { doc, root, parts } = makeDom();
  let result;
  assert.doesNotThrow(() => { result = renderPondScopesView(doc, bad); }, name);
  assert.equal(result, false, name);
  assert.equal(root.dataset.scopesRenderPosture, "fail_closed", name);
  assert.equal(root.dataset.authority, "none", name);
  assert.equal(parts.grid.children.length, 0, name);
  assert.equal(parts.kinds.children.length, 0, name);
  assert.match(parts.truth.textContent, /^Unavailable/, name);
}
{
  // hostile record: a throwing getter must fail closed, not throw
  const { doc, root } = makeDom();
  const hostile = clone(generatedRecord);
  Object.defineProperty(hostile, "grid", { get() { throw new Error("boom"); }, enumerable: true });
  assert.doesNotThrow(() => renderPondScopesView(doc, hostile));
  assert.equal(renderPondScopesView(doc, hostile), false);
  assert.equal(root.dataset.authority, "none");
}
{
  // invalid projection after a previously successful render clears it
  const { doc, root, parts } = makeDom();
  assert.equal(renderPondScopesView(doc), true);
  assert.equal(parts.grid.children.length, 1);
  assert.equal(parts.active.dataset.scopeKind, "project");
  assert.equal(renderPondScopesView(doc, adversarial["reordered scope cells"]), false);
  assert.equal(root.dataset.scopesRenderPosture, "fail_closed");
  assert.equal(root.dataset.authority, "none");
  assert.equal(parts.grid.children.length, 0);
  assert.equal(parts.kinds.children.length, 0);
  assert.equal(parts.active.dataset.scopeKind, undefined);
  assert.match(JSON.stringify(parts.active), /Withheld/);
  assert.doesNotMatch(JSON.stringify(parts.active), /Project X/);
  assert.match(parts.truth.textContent, /^Unavailable/);
}

// 5. Shell and nav: Scopes leaves "Later" for a read-only view link, and the
// shell routes #pond-scopes without disturbing the agents route.
const [html, css, ui, shellJs, packageJson] = await Promise.all([
  readRepo("ui/pond-desktop.html"),
  readRepo("ui/pond-desktop.css"),
  readRepo("ui/pond-scopes-view.js"),
  readRepo("ui/pond-shell.js"),
  readRepo("package.json"),
]);
await readRepo("ui/generated/pond-stage-d-scopes-provenance.json");
assert.match(
  html,
  /<li><a class="nav-item" href="#pond-scopes" data-pond-view-link="scopes" data-resting-label="Read-only"><span class="nav-symbol" aria-hidden="true">◉<\/span><span>Scopes<\/span><small>Read-only<\/small><\/a><\/li>/,
);
assert.doesNotMatch(html, /nav-item is-later"><span class="nav-symbol" aria-hidden="true">◉/);
assert.match(html, /data-pond-view="scopes"/);
assert.match(html, /data-scopes-record-version="pond-scopes-view-d-p33"/);
assert.match(shellJs, /supportedViews = new Set\(\[[^\]]*"scopes"/);
assert.match(shellJs, /"#pond-scopes": "scopes"/);
assert.match(shellJs, /view === "scopes"\s*\n\s*\? "#pond-scopes"/);
assert.match(shellJs, /view === "agents"\s*\n\s*\? "#pond-agents"/);
const agentsCloseAt = html.indexOf("</main>", html.indexOf('data-pond-view="agents"'));
const scopesAt = html.indexOf('data-pond-view="scopes"');
assert.ok(scopesAt > agentsCloseAt, "the scopes view lands after the agents view");
const viewScriptAt = html.indexOf('src="pond-scopes-view.js"');
assert.ok(viewScriptAt > 0 && viewScriptAt < html.indexOf('src="pond-shell.js"'), "the view loads before the shell");

// 6. Hygiene: no transport, storage, or innerHTML in the renderer; styles
// scoped to .scopes-stage; the 10px floor holds inside the D-P33 block.
for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "innerHTML", "addEventListener"]) {
  assert.equal(ui.includes(forbidden), false, forbidden);
}
const block = css.slice(css.indexOf("Stage D-P33"), css.indexOf("Stage D-P34")); /* D-P34 recorded seam: the block ends where the evidence block begins */
assert.ok(block.length > 0 && css.includes("Stage D-P33"));
for (const rule of block.split("\n").filter((line) => line.includes("{") && !line.trim().startsWith("/*"))) {
  assert.ok(rule.trim().startsWith(".scopes-stage"), `D-P33 rule must stay scopes-stage scoped: ${rule}`);
}
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
  assert.ok(size >= 10, `the D-P33 block must keep the ladder floor: found ${size}`);
}

// 7. Wiring: package scripts and CI steps after D-P32 in both verify jobs.
assert.match(packageJson, /"test:stage-d-p33": "node scripts\/pond-scopes-view-selftest\.mjs"/);
assert.match(packageJson, /"stage-d:render-scopes-view": "node scripts\/render-stage-d-scopes-view\.mjs"/);
const ci = await readRepo(".github/workflows/ci.yml");
assert.equal((ci.match(/Verify Stage D-P33 scopes view/g) || []).length, 2, "the D-P33 step must run in both verify jobs");
assert.match(
  ci,
  /Verify Stage D-P32 agent docking lane[\s\S]{0,300}Verify Stage D-P33 scopes view[\s\S]{0,1200}Check committed diff whitespace/ /* window widened 1100→1200 in H2-C1 (recorded seam: the additive H2-C1 step) */ /* window widened 1000→1100 in S2D2 (recorded seam: the additive Shell S2D2 step) */ /* window widened 900→1000 in S2D1 (recorded seam: the additive Shell S2D1 step) */ /* window widened 800→900 in LORE-LAND-AMBIENCE-001 (recorded seam: the additive Lore Land ambience step) */ /* window widened 600→700 in S2C1B (recorded seam: the additive Shell S2C1B step) */ /* window widened 500→600 in S2C1 (recorded seam: the additive Shell S2C1 step) */ /* window widened 400→500 in S2A (recorded seam: the additive Shell S2A step lands before the whitespace gate) */ /* window widened 300→400 in D-P36 (recorded seam: the additive connections step lands before the whitespace gate) */,
  "the D-P33 step must land after D-P32 in lane order",
);

console.log("POND_STAGE_DP33_SCOPES_VIEW_SELFTEST_PASS · 7 blocks + R1 adversarial");
