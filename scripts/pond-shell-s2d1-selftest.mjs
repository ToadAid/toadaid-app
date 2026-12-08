#!/usr/bin/env node
// Shell S2D1 — Work Room foundation selftest. Presentation only: the eight
// production routes and #pond-knowledge are preserved, #pond-work is the one
// added overview and the Work compass destination, the Knowledge Forge exists
// once (no duplicated DOM, module or state), Decide and Build are reserved with
// no controls, counts or invented work, Review reuses the existing lens routes
// and the shared Lens Drawer, navigation context is never evidence scope,
// hygiene and CI wiring.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [html, css, shellJs, packageJson, ci] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-shell.js"),
  readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
]);
const ROUTES = ["home", "world", "knowledge", "agents", "scopes", "evidence", "footprints", "connections"];
const between = (text, start, end) => {
  const i = text.indexOf(start);
  assert.ok(i >= 0, `marker: ${start}`);
  const j = text.indexOf(end, i + start.length);
  assert.ok(j > i, `end marker: ${end}`);
  return text.slice(i, j);
};
const work = between(html, '<main\n        class="world-stage work-stage"', "</main>");
const intent = (name) => {
  const at = work.indexOf(`data-work-intent="${name}"`);
  assert.ok(at > 0, name);
  const start = work.lastIndexOf("<li class=\"work-intent", at);
  const end = work.indexOf("\n          </li>", at);
  return work.slice(start, end);
};
const lastIntent = intent("review");
let blocks = 0;

// 1. Routes: eight production routes unchanged, #pond-work added, #pond-knowledge still the Forge page.
{
  assert.match(shellJs, /const supportedViews = new Set\(\["home", "world", "knowledge", "agents", "scopes", "evidence", "footprints", "connections"\]\);/);
  assert.equal((shellJs.match(/supportedViews\.add\("work"\);/g) || []).length, 1, "work added once");
  for (const r of ROUTES) assert.match(shellJs, new RegExp(`"#pond-${r}": "${r}"`), r);
  assert.match(shellJs, /"#pond-work": "work",\n  "#pond-knowledge": "knowledge",/);
  assert.equal((html.match(/data-pond-view="/g) || []).length, 9);
  assert.equal((html.match(/id="pond-work"/g) || []).length, 1);
  assert.equal((html.match(/id="pond-knowledge"/g) || []).length, 1, "one Knowledge Forge page");
  assert.equal((html.match(/data-pond-view="knowledge"/g) || []).length, 1);
  assert.match(work, /id="pond-work"\n        tabindex="-1"\n        data-pond-view="work"/);
  for (const attr of ['data-authority="none"', 'data-runtime-connection="not_included"', 'data-mutation="none"', 'data-activation="not_included"', "hidden"]) {
    assert.ok(work.includes(attr), attr);
  }
  assert.match(shellJs, /: view === "work"\n        \? "#pond-work"/, "page link pushes #pond-work");
  assert.match(shellJs, /: view === "work"\n        \? "Work Room"/);
  assert.match(shellJs, /Presentation only · execution none/);
  assert.match(shellJs, /window\.addEventListener\("popstate", \(\) => setView\(viewFromHash\(\), \{ moveFocus: true \}\)\);/, "history unchanged");
  blocks += 1;
}

// 2. Compass: Work is the primary destination; Knowledge stays directly reachable; Later kept.
{
  const nav = between(html, '<nav class="pond-compass"', "</nav>");
  assert.match(nav, /<a class="compass-space" href="#pond-work" data-pond-space-link="work">/);
  assert.doesNotMatch(nav, /href="#pond-knowledge" data-pond-space-link/);
  const group = between(nav, 'data-pond-space-pages="work"', "</ul>");
  assert.deepEqual([...group.matchAll(/href="(#[\w-]+)" data-pond-view-link="(\w+)"/g)].map((m) => [m[1], m[2]]),
    [["#pond-work", "work"], ["#pond-knowledge", "knowledge"]]);
  assert.match(group, /<span class="nav-item is-later"><span class="nav-symbol" aria-hidden="true">▤<\/span><span>Projects<\/span><small>Later<\/small><\/span>/);
  assert.match(group, /<span class="nav-item is-later"><span class="nav-symbol" aria-hidden="true">✉<\/span><span>Inbox<\/span><small>Later<\/small><\/span>/);
  const map = shellJs.match(/const spaceByView = Object\.freeze\(\{([\s\S]*?)\}\);/)[1];
  assert.match(map, /work: "work",\n  knowledge: "work",/);
  for (const lens of ["scopes", "evidence", "footprints"]) assert.doesNotMatch(map, new RegExp(`\\b${lens}:`), `lens ${lens} has no space`);
  blocks += 1;
}

// 3. Knowledge Forge exists once: Work links to it and never copies its DOM, module or state.
{
  assert.match(intent("understand"), /<a class="work-go" href="#pond-knowledge">Open the Knowledge Forge/);
  for (const forge of ["data-forge", "forge-grid", "knowledge-forge", "data-skill", "data-pond-view-link"]) {
    assert.equal(work.includes(forge), false, `no Forge copy in Work: ${forge}`);
  }
  assert.equal((html.match(/class="forge-grid"/g) || []).length, 1);
  assert.doesNotMatch(shellJs, /knowledge-forge/, "shell does not initialise the Forge a second time");
  for (const m of new Set([...html.matchAll(/src="\.\/(pond-knowledge-forge[\w-]*\.js)"/g)].map((x) => x[1]))) {
    assert.equal((html.match(new RegExp(`src="\\./${m.replace(".", "\\.")}"`, "g")) || []).length, 1, `${m} loaded once`);
  }
  blocks += 1;
}

// 4. Decide and Build: reserved, no controls, no counts, no invented work.
{
  for (const name of ["decide", "build"]) {
    const s = intent(name);
    assert.match(s, /class="work-intent is-reserved"/);
    assert.match(s, /data-work-status="reserved"/);
    assert.match(s, /<span class="work-status">Reserved<\/span>/);
    assert.doesNotMatch(s, /<(a|button|input|form|select|textarea)\b/, `${name}: no controls`);
    const text = s.replace(/<span aria-hidden="true">0[1-4]<\/span>/g, "").replace(/<[^>]*>/g, " ").replace(/\bH1\b/g, "");
    assert.doesNotMatch(text, /\d/, `${name}: no counts in visible text`);
  }
  assert.match(intent("decide"), /No proposal source is available to this workspace, so pending proposal state is not available here\. Nothing can be approved here\./);
  /* S2D2 (recorded seam): the Decide concept list moved into the reserved Proposal Card; Decide keeps no anatomy of its own. */
  assert.doesNotMatch(intent("decide"), /<dl\b/);
  assert.match(intent("decide"), /It is shown below in its reserved state\./);
  assert.match(intent("build"), /No projects or missions exist in this build\. Nothing runs from here; execution requires separately qualified identity, authority and runtime boundaries\./);
  const statuses = [...work.matchAll(/data-work-status="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(statuses, ["exists", "reserved", "reserved", "exists"]);
  for (const bad of [/\bapproved\b(?! here)/i, /\bactive\b/i, /\brunning\b/i, /\bconnected\b/i, /\blive\b/i, /\bverified\b/i]) {
    assert.doesNotMatch(work, bad, `no operational wording: ${bad}`);
  }
  blocks += 1;
}

// 5. Review: existing lens routes and the shared Lens Drawer; nothing is filtered by Work.
{
  for (const l of ["scopes", "evidence", "footprints"]) {
    assert.match(lastIntent, new RegExp(`<a href="#pond-${l}">Open<span class="visually-hidden"> the full \\w+ page</span></a>`));
    assert.match(lastIntent, new RegExp(`<button class="home-lens-preview" type="button" aria-controls="pond-lens-drawer" aria-expanded="false" data-lens-preview-target="${l}">`));
  }
  assert.equal((html.match(/data-lens-drawer/g) || []).length, 1, "no second drawer");
  assert.match(lastIntent, /being in Work narrows nothing/);
  assert.match(lastIntent, /Engineering history is reserved: no governed source in this build\./);
  assert.doesNotMatch(work, /data-lens-scope|data-work-scope|data-space-filter/);
  blocks += 1;
}

// 6. Styles: one S2D1 block before D-P36; focus, reduced motion, readable sizes, no new motion or fixed layers.
{
  const block = between(css, "/* Shell S2D1", "/* Stage D-P36");
  assert.ok(css.indexOf("/* LORE-LAND-AMBIENCE-001") < css.indexOf("/* Shell S2D1"));
  for (const line of block.split("\n").filter((l) => l.includes("{") && !l.trim().startsWith("@media") && !l.trim().startsWith("/*"))) {
    assert.match(line.trim(), /^\.(work-|is-reserved)/, `S2D1 rules stay work-scoped: ${line}`);
  }
  assert.match(block, /:focus-visible/);
  assert.match(block, /prefers-reduced-motion: reduce/);
  for (const w of ["1180px", "640px"]) assert.ok(block.includes(`max-width: ${w}`), w);
  assert.doesNotMatch(block, /@keyframes|animation|position: fixed|will-change|contain:/);
  for (const size of [...block.matchAll(/font(?:-size)?: (?:\d+ )?(\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
    assert.ok(size >= 11, `ladder floor: ${size}`);
  }
  blocks += 1;
}

// 7. Hygiene: static markup only; the shell change adds no transport, storage or injection.
{
  for (const forbidden of ["<script", "onclick", "javascript:", "http://", "https://", "style="]) assert.equal(work.includes(forbidden), false, forbidden);
  const added = shellJs.slice(shellJs.indexOf("// Shell S2D1"), shellJs.indexOf("if (\"scrollRestoration\""));
  assert.ok(added.length > 50);
  for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "innerHTML", "postMessage"]) {
    assert.equal(added.includes(forbidden), false, forbidden);
  }
  blocks += 1;
}

// 8. Wiring: package script and both verify jobs, after Lore Land ambience.
{
  assert.match(packageJson, /"test:shell-s2d1": "node scripts\/pond-shell-s2d1-selftest\.mjs"/);
  assert.equal((ci.match(/Verify Shell S2D1 Work Room foundation\n        run: npm run test:shell-s2d1/g) || []).length, 2);
  assert.equal((ci.match(/Verify Lore Land ambience\n        run: npm run test:lore-ambience\n\n      - name: Verify Shell S2D1 Work Room foundation/g) || []).length, 2);
  blocks += 1;
}

console.log(`POND_SHELL_S2D1_WORK_ROOM_SELFTEST_PASS · ${blocks} blocks`);
