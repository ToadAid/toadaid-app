#!/usr/bin/env node
// Shell S2D2 — Governed cards selftest. Presentation only: the Work Room shows
// static, reserved Proposal, Project and Mission cards and a five-rung
// distinction ladder. Every field says what is missing; nothing is a source,
// nothing is invented, and no renderer, interaction or control is added.
// Canonical basis: toadaid-architecture main e5120b2e.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [html, css, shellJs, packageJson, ci, doc] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-shell.js"),
  readRepo("package.json"), readRepo(".github/workflows/ci.yml"), readRepo("docs/shell-s2d2-governed-cards.md"),
]);
const between = (text, start, end) => {
  const i = text.indexOf(start);
  assert.ok(i >= 0, `marker: ${start}`);
  const j = text.indexOf(end, i + start.length);
  assert.ok(j > i, `end marker: ${end}`);
  return text.slice(i, j);
};
const work = between(html, '<main\n        class="world-stage work-stage"', "</main>");
const section = between(work, '<section class="work-cards"', "</section>");
const card = (fam) => between(section, `<article class="work-card" data-work-card="${fam}"`, "</article>");
const fields = (s) => [...s.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map((m) => [m[1], m[2]]);
const posture = (s) => [...s.matchAll(/<li>([^<]+) · <strong>([^<]+)<\/strong><\/li>/g)].map((m) => [m[1], m[2]]);
const NS = "No source in this build";
const NA = "Not available — no source";
const NE = "Not established";
let blocks = 0;

// 1. Placement: one cards section inside the Work Room, after the four intentions; three cards in order.
{
  assert.equal((html.match(/data-work-cards/g) || []).length, 1);
  assert.ok(work.indexOf('<section class="work-cards"') > work.indexOf("</ol>"), "after the intentions");
  assert.deepEqual([...section.matchAll(/data-work-card="(\w+)"/g)].map((m) => m[1]), ["proposal", "project", "mission"]);
  for (const s of [section, card("proposal"), card("project"), card("mission")]) {
    assert.ok(s.includes('data-authority="none"'));
    assert.ok(s.includes('data-runtime-connection="not_included"'));
  }
  for (const f of ["proposal", "project", "mission"]) {
    assert.ok(card(f).includes('data-card-state="reserved"'), f);
    assert.match(card(f), /<span class="work-status">Reserved<\/span>/);
  }
  blocks += 1;
}

// 2. Ladder: five separate rungs; observed consequence is not available, never "none observed".
{
  const ladder = between(section, '<ol class="work-ladder"', "</ol>");
  assert.deepEqual([...ladder.matchAll(/<li><strong>([^<]+)<\/strong><span>([^<]+)<\/span><\/li>/g)].map((m) => [m[1], m[2]]), [
    ["Proposal", NA], ["Approval", NE], ["Grant", NE], ["Effective authority", "Not evaluated"], ["Observed consequence", NA],
  ]);
  blocks += 1;
}

// 3. Proposal Card: the Director's five fields, reserved; posture keeps every link separate.
{
  const s = card("proposal");
  assert.deepEqual(fields(s), [
    ["Intent and purpose", NS], ["Supporting evidence", NS], ["Anticipated consequences and uncertainty", NS],
    ["Scope and authority requirements", NS], ["Decision posture", NA],
  ]);
  assert.deepEqual(posture(s), [["Proposal", NA], ["Approval", NE], ["Grant", NE], ["Effective authority", "Not evaluated"], ["Observed consequence", NA]]);
  blocks += 1;
}

// 4. Project and Mission Cards: five fields each; Responsible actor reads "Not established".
{
  assert.deepEqual(fields(card("project")), [
    ["Purpose and desired outcome", NS], ["Scope boundary", NS], ["Participants and knowledge references", NS],
    ["Mission relationships", NS], ["Project posture", NA],
  ]);
  assert.deepEqual(posture(card("project")), [["Project scope", NE], ["Membership", NE], ["Missions", NA], ["Activation", "Not included"]]);
  assert.deepEqual(fields(card("mission")), [
    ["Bounded objective", NS], ["Preconditions and constraints", NS], ["Acceptance criteria", NS],
    ["Responsible actor", NE], ["Qualification and consequence evidence", NS],
  ]);
  assert.deepEqual(posture(card("mission")), [["Verification", NA], ["Responsible actor", NE], ["Grant", NE], ["Execution", "Not included"]]);
  blocks += 1;
}

// 5. Truthfulness: no controls, no counts, no invented work, no zero-implying or operational wording.
{
  assert.doesNotMatch(section, /<(a|button|input|form|select|textarea|details)\b/, "no controls");
  assert.doesNotMatch(section, /\b(tabindex|role="button"|contenteditable|onclick)\b/);
  const text = section.replace(/<[^>]*>/g, " ");
  assert.doesNotMatch(text, /\d/, "no counts");
  for (const bad of [/nothing (is )?pending/i, /none observed/i, /\bnone\b/i, /\bempty\b/i, /\bapproved\b/i, /\bassigned\b/i,
    /\bactive\b/i, /\brunning\b/i, /\bconnected\b/i, /\blive\b/i, /\bverified\b/i, /\bunverified\b/i, /\bexecuted\b/i]) {
    assert.doesNotMatch(text, bad, `wording: ${bad}`);
  }
  blocks += 1;
}

// 6. Static only: no renderer, script, demonstration state or inspector imported from the prototype.
{
  for (const forbidden of ["<script", "style=", "http://", "https://", "javascript:", "illustrative", "Illustrative", "inspector", "‹", "data-state="]) {
    assert.equal(section.includes(forbidden), false, forbidden);
  }
  for (const forbidden of ["work-card", "work-ladder", "data-work-cards"]) assert.equal(shellJs.includes(forbidden), false, `no shell code: ${forbidden}`);
  assert.doesNotMatch(html, /src="\.\/pond-[\w-]*card[\w-]*\.js"/, "no card module");
  blocks += 1;
}

// 7. Styles: one S2D2 block after S2D1 and before D-P36; work-scoped, readable, no motion or fixed layers.
{
  const block = between(css, "/* Shell S2D2", "/* Stage D-P36");
  assert.ok(css.indexOf("/* Shell S2D1") < css.indexOf("/* Shell S2D2"));
  for (const line of block.split("\n").filter((l) => l.includes("{") && !l.trim().startsWith("@media") && !l.trim().startsWith("/*"))) {
    assert.match(line.trim(), /^\.work-/, `S2D2 rules stay work-scoped: ${line}`);
  }
  for (const w of ["1180px", "860px", "640px"]) assert.ok(block.includes(`max-width: ${w}`), w);
  assert.doesNotMatch(block, /@keyframes|animation|transition|position: fixed|will-change|contain:|cursor: pointer/);
  for (const size of [...block.matchAll(/font(?:-size)?: (?:\d+ )?(\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
    assert.ok(size >= 11, `ladder floor: ${size}`);
  }
  assert.equal(css.includes(".work-anatomy"), false, "superseded concept list removed");
  blocks += 1;
}

// 8. Doc and wiring: canonical references recorded; package script and both verify jobs after S2D1.
{
  assert.match(doc, /e5120b2e0c982a527abcdc33b1c4f7db16f066d8/);
  for (const c of ["capability-authority-boundary.md", "delegated-authority-and-capability-grant-contract.md", "scope-sovereignty-contract.md",
    "build-list-contract.md", "derived-evidence-contract.md", "verification-applicability-contract.md", "failure-outcome-taxonomy.md",
    "agent-identity-and-specialist-admission-contract.md"]) assert.ok(doc.includes(c), c);
  assert.match(packageJson, /"test:shell-s2d2": "node scripts\/pond-shell-s2d2-selftest\.mjs"/);
  assert.equal((ci.match(/Verify Shell S2D1 Work Room foundation\n        run: npm run test:shell-s2d1\n\n      - name: Verify Shell S2D2 Governed cards\n        run: npm run test:shell-s2d2/g) || []).length, 2);
  blocks += 1;
}

console.log(`POND_SHELL_S2D2_GOVERNED_CARDS_SELFTEST_PASS · ${blocks} blocks`);
