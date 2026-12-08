#!/usr/bin/env node
// Shell S2A — Pond Compass navigation foundation. Presentation-only selftest:
// routes and capabilities preserved, one navigation mapping for every width,
// lenses never change the current space, no duplicate controls, hygiene.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [html, css, shellJs, packageJson, ci] = await Promise.all([
  readRepo("ui/pond-desktop.html"), readRepo("ui/pond-desktop.css"), readRepo("ui/pond-shell.js"),
  readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
]);

const ROUTES = ["home", "world", "knowledge", "agents", "scopes", "evidence", "footprints", "connections"];
const nav = html.slice(html.indexOf('<nav class="pond-compass"'), html.indexOf("</nav>", html.indexOf('<nav class="pond-compass"')));

// 1. One navigation, eight production routes, each page link exactly once.
assert.equal((html.match(/<nav class="pond-compass" aria-label="Pond spaces">/g) || []).length, 1, "exactly one compass navigation");
assert.equal((html.match(/<nav class="side-nav"/g) || []).length, 0, "the S1 side panel is replaced, not duplicated");
for (const route of ROUTES) {
  assert.equal((nav.match(new RegExp(`<a class="nav-item[^"]*" href="#pond-${route}"[^>]*data-pond-view-link="${route}"`, "g")) || []).length, 1, route);
  assert.match(shellJs, new RegExp(`"#pond-${route}": "${route}"`), `production hash kept: ${route}`);
}
assert.match(shellJs, /supportedViews = new Set\(\["home", "world", "knowledge", "agents", "scopes", "evidence", "footprints", "connections"\]\)/);

// 2. Four spaces, real production destinations only (no prototype hashes).
const spaces = [...nav.matchAll(/<a class="compass-space[^"]*" href="(#[\w-]+)"[^>]*data-pond-space-link="(\w+)"/g)].map((m) => [m[2], m[1]]);
assert.deepEqual(spaces, [["home", "#pond-home"], ["agents", "#pond-agents"], ["work", "#pond-work"], ["connections", "#pond-connections"]]);
assert.equal((html.match(/data-pond-space-link=/g) || []).length, 4, "space controls exist once — the same elements serve desktop and the narrow bottom bar");
assert.doesNotMatch(html, /href="#(home|agents|work|connections)"/, "no prototype hashes");

// 3. Current-space pages: one group per space, only Home visible before script runs; Later items kept.
const groups = [...nav.matchAll(/<ul class="nav-list compass-page-group" data-pond-space-pages="(\w+)" aria-label="[^"]+"( hidden)?>([\s\S]*?)<\/ul>/g)];
assert.deepEqual(groups.map((g) => g[1]), ["home", "agents", "work", "connections"]);
assert.deepEqual(groups.map((g) => Boolean(g[2])), [false, true, true, true]);
const pagesOf = (g) => [...g[3].matchAll(/data-pond-view-link="(\w+)"/g)].map((m) => m[1]);
assert.deepEqual(groups.map(pagesOf), [["home", "world"], ["agents"], ["work", "knowledge"], ["connections"]]);
assert.match(groups[1][3], /<span>Voice<\/span><small>Later<\/small>/);
assert.match(groups[2][3], /<span>Projects<\/span><small>Later<\/small>/);
assert.match(groups[2][3], /<span>Inbox<\/span><small>Later<\/small>/);
assert.equal((nav.match(/nav-item is-later/g) || []).length, 3, "all Later items kept and not linked");
const lenses = nav.slice(nav.indexOf('class="compass-lenses"'));
assert.deepEqual([...lenses.matchAll(/data-pond-view-link="(\w+)"/g)].map((m) => m[1]), ["scopes", "evidence", "footprints"]);

// 4. Working surfaces preserved (no replacement placeholder pages).
for (const surface of ['id="pond-home"', 'id="pond-world"', 'id="pond-knowledge"', 'id="pond-agents"', 'id="pond-scopes"', 'id="pond-evidence"', 'id="pond-footprints"', 'id="pond-connections"', 'class="context-panel"', 'class="voice-dock"']) {
  assert.ok(html.includes(surface), surface);
}
// S2D1 seam: the authorised #pond-work overview is the only added view.
assert.equal((html.match(/data-pond-view="/g) || []).length, 9, "only the authorised Work overview is added");
assert.ok(html.includes('id="pond-work"'), "S2D1 Work overview");

// 5. One mapping; lenses never change the current space; not evidence scope.
const map = shellJs.match(/const spaceByView = Object\.freeze\(\{([\s\S]*?)\}\);/);
assert.ok(map, "one frozen view→space mapping");
assert.deepEqual([...map[1].matchAll(/(\w+): "(\w+)"/g)].map((m) => [m[1], m[2]]),
  [["home", "home"], ["world", "home"], ["agents", "agents"], ["work", "work"], ["knowledge", "work"], ["connections", "connections"]]);
for (const lens of ["scopes", "evidence", "footprints"]) assert.doesNotMatch(map[1], new RegExp(`\\b${lens}:`), `lens ${lens} has no space`);
assert.match(shellJs, /if \(Object\.hasOwn\(spaceByView, view\)\) currentSpace = spaceByView\[view\];/);
assert.match(shellJs, /not evidence scope/);
assert.match(shellJs, /group\.hidden = group\.dataset\.pondSpacePages !== currentSpace;/, "hidden page groups leave the tab order");
assert.match(shellJs, /link\.setAttribute\("aria-current", "true"\)/, "current space is distinct from current page");
assert.doesNotMatch(shellJs, /pondSpace[^\n]*(evidence|scope)Filter|data-lens-scope/i);

// 6. Hygiene: the code S2A adds introduces no transport, storage or markup injection.
const added = shellJs.slice(shellJs.indexOf("// Shell S2A"), shellJs.indexOf("const setView")) +
  shellJs.slice(shellJs.indexOf("for (const link of spaceLinks) {\n  link.addEventListener"), shellJs.indexOf('window.addEventListener("popstate"'));
assert.ok(added.length > 400, "the S2A additions are present");
for (const forbidden of ["fetch(", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "innerHTML", "postMessage"]) {
  assert.equal(added.includes(forbidden), false, forbidden);
}
const block = css.slice(css.indexOf("Shell S2A"), css.indexOf("/* Stage D-P36"));
assert.ok(css.indexOf("Shell polish S1") < css.indexOf("Shell S2A") && css.indexOf("Shell S2A") < css.indexOf("/* Stage D-P36"), "S2A styles sit between S1 and D-P36");
assert.match(block, /:focus-visible/);
assert.match(block, /prefers-reduced-motion: reduce/);
assert.match(block, /@media \(max-width: 800px\)[\s\S]*\.compass-spaces \{ position: fixed;/, "bottom space bar on narrow screens");
// R1: narrow widths hide only redundant posture pills; Later stays visible.
const narrow = block.slice(block.indexOf("@media (max-width: 800px)"));
assert.doesNotMatch(narrow, /\.pond-compass \.nav-item small \{ display: none; \}/, "no blanket pill hiding at narrow widths");
assert.match(narrow, /\.pond-compass \.nav-item:not\(\.is-later\) small \{ display: none; \}/);
assert.match(narrow, /\.pond-compass \.nav-item\.is-later small \{ display: inline-block;/);
assert.match(block, /padding-bottom: calc\(76px \+ env\(safe-area-inset-bottom\)\)/, "content clears the bottom bar");
assert.match(block, /backdrop-filter: none/, "no containing block traps the fixed bar");
for (const size of [...block.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number.parseFloat(m[1]))) {
  assert.ok(size >= 10, `ladder floor: ${size}`);
}

// 7. Wiring: both verify jobs, after D-P36.
assert.match(packageJson, /"test:shell-s2a": "node scripts\/pond-shell-s2a-selftest\.mjs"/);
assert.equal((ci.match(/Verify Shell S2A Pond Compass navigation/g) || []).length, 2, "S2A must run in both verify jobs");
assert.match(ci, /Verify Stage D-P36 connections view[\s\S]{0,200}Verify Shell S2A Pond Compass navigation/);

console.log("POND_SHELL_S2A_POND_COMPASS_SELFTEST_PASS · 7 blocks");
