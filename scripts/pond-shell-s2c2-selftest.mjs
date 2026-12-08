#!/usr/bin/env node
// Shell S2C2 — Agents identity roster selftest: every displayed fact traces to
// a fixture field, reserved identities (Diamond Temple, Keeper) are never
// bound, no live/verified/admitted/reached wording outside sourced rows, all
// six canonical D-P32 steps present and none reached, personality kept apart
// from claims, Keeper has no invented descriptor, native crests never applied
// to fixtures, fail-closed and stale clearing, markup, hygiene and CI wiring.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  CREST_KINDS, AGENT_IDENTITY_VERSION, projectAgentIdentities, defaultIdentitySources, renderAgentIdentity, selectIdentity, DOCKING_STEPS,
  NATIVE_CRESTS, NOT_VERIFIED, DOCKING_NOTE, STEP_POSTURE_TEXT, SOURCE,
} from "../ui/pond-agent-identity.js";
import presence from "../ui/generated/pond-stage-d-agents-fixture.js";
import registry from "../ui/generated/pond-stage-d-agent-registry.js";
import frontFace from "../ui/generated/pond-stage-d-generic-agent-front-face.js";
import docking from "../ui/generated/pond-stage-d-agent-docking-lane.js";

const readRepo = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const FIXTURE = { [SOURCE.presence]: presence, [SOURCE.registry]: registry, [SOURCE.frontFace]: frontFace, [SOURCE.docking]: docking };
const at = (obj, field) => field.replace(/\[(\d+)\]/g, ".$1").split(".").reduce((o, k) => o?.[k], obj);
const RESERVED = ["reserved:diamond-temple", "reserved:keeper"];
let blocks = 0;

// 1. Roster: reserved entries plus the seven distinct fixture identities.
const projected = projectAgentIdentities();
{
  assert.equal(projected.ok, true);
  assert.deepEqual([...projected.unavailable], []);
  const names = projected.entries.map((e) => e.name);
  assert.deepEqual(names.slice(0, 2), ["Diamond Temple", "Keeper"]);
  for (const n of ["Agent0", "Agent1", "Trading Desk (Agent0)", "Lore Mason", "Community Scout", "Community agent slot", "Project agent slot"]) {
    assert.equal(names.filter((x) => x === n).length, 1, `${n} once, under its own fixture name`);
  }
  assert.equal(new Set(projected.entries.map((e) => e.key)).size, projected.entries.length);
  for (const e of projected.entries) {
    if (e.kind === "reserved") assert.ok(NATIVE_CRESTS.includes(e.crest));
    else assert.ok(!NATIVE_CRESTS.includes(e.crest), `${e.name}: native crest never on a fixture`);
  }
  blocks += 1;
}

// 2. Every fixture fact traces to its fixture field, value for value.
{
  let traced = 0;
  for (const e of projected.entries) {
    for (const r of [...e.descriptor, ...e.claims]) {
      const value = r.value ?? r.declared;
      if (r.source === "This build") { assert.equal(e.key, "reserved:keeper"); continue; }
      const rec = FIXTURE[r.source];
      assert.ok(rec, `${e.name}/${r.label}: known source`);
      const raw = at(rec, r.field);
      assert.notEqual(raw, undefined, `${e.name}/${r.label}: field ${r.field} exists`);
      const ok = raw === value || (Array.isArray(raw) && (raw.includes(value) || raw.some((x) => x?.presentedRef === value)))
        || (r.label === "Profile" && typeof raw === "string") || (r.label === "References descriptor" && value.includes(raw));
      assert.ok(ok, `${e.name}/${r.label}: "${value}" traces to ${r.source} · ${r.field}`);
      traced += 1;
    }
    for (const c of e.claims) assert.equal(c.verifiedHere, NOT_VERIFIED, "nothing verified in this build");
  }
  assert.ok(traced >= 30, `traced ${traced}`);
  blocks += 1;
}

// 3. Reserved identities are never bound; Keeper has no invented descriptor.
{
  const [dt, keeper] = RESERVED.map((k) => projected.entries.find((e) => e.key === k));
  assert.equal(dt.reservedLine, "Reserved identity, proposed binding to Agent0 not established (awaits H1)");
  assert.match(keeper.reservedLine, /^Reserved identity, proposed binding to .+ not established \(awaits H1\)$/);
  assert.deepEqual(dt.claims, []); assert.deepEqual(keeper.claims, []);
  assert.equal(dt.descriptor.length, 1); assert.equal(dt.descriptor[0].label, "References descriptor");
  assert.equal(keeper.descriptor.length, 1); assert.equal(keeper.descriptor[0].value, "No descriptor in this build");
  for (const e of [dt, keeper]) {
    const all = JSON.stringify(e).toLowerCase();
    for (const bad of ["established binding", "bound to", "binding established", "admitted", "verified", "live"]) assert.ok(!all.includes(bad), `${e.name}: no "${bad}"`);
    assert.equal(e.docking.applies, false);
  }
  const agent0 = projected.entries.find((e) => e.name === "Agent0");
  assert.equal(agent0.kind, "fixture"); assert.ok(!agent0.reservedLine, "Agent0 is not replaced by Diamond Temple");
  blocks += 1;
}

// 4. Canonical D-P32 steps on Lore Mason and Community Scout only; none reached.
{
  assert.deepEqual(DOCKING_STEPS.map((s) => s.stepId), ["external_identity_evidence", "evidence_verification", "local_agentid_and_binding_decision", "explicit_scope_relationship", "capability_eligibility", "separate_current_capability_authorization"]);
  assert.deepEqual(DOCKING_STEPS.map((s) => s.label), ["external identity evidence", "verification", "local AgentId and binding decision", "explicit scope relationship where admitted", "capability eligibility", "separate current capability authorization"]);
  const docked = projected.entries.filter((e) => e.docking.applies).map((e) => e.name).sort();
  assert.deepEqual(docked, ["Community Scout", "Lore Mason"]);
  for (const e of projected.entries) {
    if (e.docking.applies) {
      assert.equal(e.docking.steps.length, 6);
      for (const s of e.docking.steps) { assert.equal(s.reached, false); assert.equal(s.posture, STEP_POSTURE_TEXT); }
    } else assert.equal(e.docking.note, DOCKING_NOTE);
  }
  blocks += 1;
}

// 5. Fail closed: a malformed or throwing source drops its entries and is named.
{
  const bad = { ...defaultIdentitySources, docking: () => ({ ...docking, authority: "full" }) };
  const r1 = projectAgentIdentities(bad);
  assert.equal(r1.ok, false); assert.deepEqual([...r1.unavailable], [SOURCE.docking]);
  assert.ok(!r1.entries.some((e) => e.docking.applies));
  const r2 = projectAgentIdentities({ ...defaultIdentitySources, frontFace: () => { throw new Error("x"); } });
  assert.deepEqual([...r2.unavailable], [SOURCE.frontFace]);
  assert.equal(r2.entries.find((e) => e.key === "reserved:diamond-temple").descriptor[0].value, "Agent0 descriptor unavailable here");
  const r3 = projectAgentIdentities({ ...defaultIdentitySources, docking: () => ({ ...docking, briefs: [{ ...docking.briefs[0], presentedEvidence: "x" }] }) });
  assert.ok(r3.unavailable.includes(SOURCE.docking), "an unassessable brief never shows steps");
  const r4 = projectAgentIdentities({ presence: () => null, registry: () => null, frontFace: () => null, docking: () => null });
  assert.equal(r4.entries.length, 2, "only the reserved entries remain");
  blocks += 1;
}


// Tiny DOM with a small selector engine: tag, #id, .class, [attr], [attr="v"], descendant, comma.
let seq = 0;
const make = (tag, { attrs = {}, cls = "", text = "" } = {}, ...kids) => {
  const n = {
    tag, id: attrs.id ?? "", classSet: new Set(cls.split(" ").filter(Boolean)), attrs: { ...attrs }, children: [], parent: null,
    _text: text, value: "", hidden: false, listeners: {}, focused: 0, key: ++seq,
    get dataset() { const d = {}; for (const [k, v] of Object.entries(this.attrs)) if (k.startsWith("data-")) d[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = v; return new Proxy(d, { set: (t, k, v) => { this.attrs["data-" + String(k).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())] = String(v); return true; } }); },
    get className() { return [...this.classSet].join(" "); }, set className(v) { this.classSet = new Set(v.split(" ").filter(Boolean)); },
    get classList() { const s = this.classSet; return { toggle: (c, f) => (f ? s.add(c) : s.delete(c)), contains: (c) => s.has(c), add: (c) => s.add(c), remove: (c) => s.delete(c) }; },
    get textContent() { return this._text + this.children.map((c) => c.textContent).join(""); }, set textContent(v) { this._text = String(v); this.children = []; },
    get selectedOptions() { return this.children.filter((c) => c.attrs.selected !== undefined); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; }, hasAttribute(k) { return k in this.attrs; },
    removeAttribute(k) { delete this.attrs[k]; }, toggleAttribute(k, f) { if (f) this.attrs[k] = ""; else delete this.attrs[k]; },
    append(...c) { for (const k of c) { k.parent = this; this.children.push(k); } }, replaceChildren(...c) { this.children = []; this.append(...c); },
    addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, focus() { this.focused += 1; doc.activeElement = this; },
    click() { for (const f of this.listeners.click ?? []) f({ target: this }); },
    matches(sel) { return sel.split(",").some((s) => matchChain(this, s.trim().split(/\s+/))); },
    closest(sel) { let n = this; while (n) { if (n.matches?.(sel)) return n; n = n.parent; } return null; },
    querySelectorAll(sel) { const out = []; const walk = (n) => { for (const c of n.children) { if (c.matches(sel)) out.push(c); walk(c); } }; walk(this); return out; },
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; },
  };
  n.append(...kids);
  return n;
};
const matchOne = (n, tok) => {
  const re = /([a-z0-9]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/gi;
  let m; let any = false;
  while ((m = re.exec(tok))) {
    any = true;
    if (m[1] && n.tag !== m[1].toLowerCase()) return false;
    if (m[2] && n.id !== m[2]) return false;
    if (m[3] && !n.classSet.has(m[3])) return false;
    if (m[4] && (!(m[4] in n.attrs) || (m[5] !== undefined && n.attrs[m[4]] !== m[5]))) return false;
  }
  return any;
};
const matchChain = (n, parts) => {
  if (!matchOne(n, parts.at(-1))) return false;
  if (parts.length === 1) return true;
  let p = n.parent;
  while (p) { if (matchChain(p, parts.slice(0, -1))) return true; p = p.parent; }
  return false;
};
let doc = { activeElement: null, createElement: (tag) => make(tag), createElementNS: (ns, tag) => { assert.equal(ns, "http://www.w3.org/2000/svg"); return make(tag); } };
const buildRoot = () => make("section", { attrs: { "data-agent-identity": "" } },
  make("p", { attrs: { "data-agent-identity-status": "" } }),
  make("ul", { attrs: { "data-agent-identity-roster": "" } }),
  make("article", { attrs: { "data-agent-identity-sheet": "" } }));
const blocksOf = (sheet) => Object.fromEntries(sheet.children.filter((c) => c.attrs["data-identity-block"]).map((c) => [c.attrs["data-identity-block"], c]));

// 6. DOM: memory-only selection, personality separate, wording, stale clearing.
{
  const root = buildRoot();
  const sheet = root.querySelector("[data-agent-identity-sheet]");
  renderAgentIdentity(doc, root);
  const buttons = root.querySelectorAll("[data-identity-key]");
  assert.equal(buttons.length, projected.entries.length);
  assert.equal(buttons[0].getAttribute("aria-pressed"), "true", "first entry selected");
  const ALLOWED = ["Declared / Verified here", NOT_VERIFIED, "No step is performed"];
  for (const b of buttons) {
    b.click();
    assert.equal(root.querySelectorAll('[aria-pressed="true"]').length, 1);
    const parts = blocksOf(sheet);
    assert.deepEqual(Object.keys(parts).sort(), ["claims", "descriptor", "docking", "personality"]);
    const persona = parts.personality.textContent;
    assert.match(persona, /^Pond's description/);
    assert.match(persona, /Not a claim about this agent\.$/);
    for (const c of [...parts.descriptor.querySelectorAll("dd"), ...parts.claims.querySelectorAll("td")]) {
      assert.ok(!persona.includes(c.textContent) || c.textContent.length < 4, "personality never repeats a claim");
    }
    // Unsourced text: everything outside sourced fact rows / claim rows.
    const sourced = new Set([...parts.descriptor.querySelectorAll("dd"), ...parts.claims.querySelectorAll("tr")].map((n) => n.textContent));
    let unsourced = sheet.textContent;
    for (const s of sourced) unsourced = unsourced.split(s).join(" ");
    for (const a of ALLOWED) unsourced = unsourced.split(a).join(" ");
    assert.doesNotMatch(unsourced, /\b(live|verified|admitted|reached)\b/i, `${b.attrs["data-identity-key"]}: unsourced status wording`);
    const steps = parts.docking.querySelectorAll("li");
    assert.ok(steps.length === 0 || steps.length === 6);
    for (const li of steps) assert.equal(li.attrs["data-step-reached"], "false");
  }
  selectIdentity("reserved:keeper");
  assert.match(sheet.textContent, /No descriptor in this build/);
  assert.equal(sheet.attrs["data-identity-kind"], "reserved");
  // Stale clearing: a failing re-render leaves no old roster or sheet rows.
  renderAgentIdentity(doc, root, { presence: () => { throw new Error("x"); }, registry: () => null, frontFace: () => null, docking: () => null });
  assert.equal(root.querySelectorAll("[data-identity-key]").length, 2);
  assert.match(root.querySelector("[data-agent-identity-status]").textContent, /^Unavailable here: /);
  assert.ok(!sheet.textContent.includes("Lore Mason"), "no stale rows");
  assert.equal(selectIdentity("dock:agent:project:sample-loremason"), false);
  assert.match(sheet.textContent, /Identity sheet unavailable here\./);
  blocks += 1;
}

// 7. Markup, CSS, hygiene, existing Agents sections kept, CI wiring.
{
  const [html, js, shell, css, pkg, ci] = await Promise.all([
    readRepo("ui/pond-desktop.html"), readRepo("ui/pond-agent-identity.js"), readRepo("ui/pond-shell.js"),
    readRepo("ui/pond-desktop.css"), readRepo("package.json"), readRepo(".github/workflows/ci.yml"),
  ]);
  const agents = html.slice(html.indexOf('id="pond-agents"'));
  assert.equal((html.match(/data-agent-identity /g) || []).length, 1);
  assert.ok(agents.indexOf("data-agent-identity ") < agents.indexOf('class="agents-view-panel"'), "S2C2 layer added beside, not instead of");
  for (const kept of ['data-agents-record-version="pond-stage-d-agents-record-d-p1"', "data-live-session", "data-local-authentication"]) assert.ok(agents.includes(kept), `kept ${kept}`);
  assert.equal((agents.match(/data-lens-preview-target="(scopes|evidence)"/g) || []).length >= 2, true, "lens previews reuse the seam");
  assert.equal((html.match(/data-lens-drawer/g) || []).length, 1, "still one drawer");
  assert.ok(!html.includes('src="pond-agent-identity.js"'), "no new module script");
  assert.match(shell, /import \{ initAgentIdentity \} from "\.\/pond-agent-identity\.js";[\s\S]*initHomeLayout\(document\);\ninitAgentIdentity\(document\);/);
  for (const banned of ["localStorage", "sessionStorage", "indexedDB", "history.", "location.", "fetch(", "innerHTML", "WebSocket", "XMLHttpRequest", "import(", "hash"]) {
    assert.ok(!js.includes(banned), `identity module avoids ${banned}`);
  }
  const start = css.indexOf("/* Shell S2C2");
  assert.ok(css.indexOf("Shell S2C1B") < start && start < css.indexOf("/* Stage D-P36"));
  const block = css.slice(start, css.indexOf("/* LORE-LAND-AMBIENCE-001")); /* slice end moved Stage D-P36 → LORE-LAND-AMBIENCE-001 (recorded seam: the ambience block lands between) */
  assert.match(block, /@media \(prefers-reduced-motion: reduce\) \{ \.agent-crest \{ animation: none; \} \}/);
  assert.equal((block.match(/animation\s*:/g) || []).length, 2, "crest reveal is the only motion");
  assert.doesNotMatch(block, /transition\s*:/);
  assert.match(block, /@media \(max-width: 480px\)[\s\S]*\.agent-identity-roster \{ flex-direction: row;/, "crest strip on narrow screens");
  assert.match(pkg, /"test:shell-s2c2": "node scripts\/pond-shell-s2c2-selftest\.mjs"/);
  assert.equal((pkg.match(/"test:/g) || []).length, 58); /* 57→58 in S2D2 (recorded seam: test:shell-s2d2) */ /* 56→57 in S2D1 (recorded seam: test:shell-s2d1) */ /* 55→56 in LORE-LAND-AMBIENCE-001 (recorded seam: test:lore-ambience) */
  assert.equal((ci.match(/Verify Shell S2C2 Agents identity/g) || []).length, 2);
  assert.match(ci, /Verify Shell S2C1B immersive Home[\s\S]{0,200}Verify Shell S2C2 Agents identity/);
  blocks += 1;
}

// 8. S2C2-R1 fixture integrity: only the exact committed records are accepted.
{
  const clone = (r) => JSON.parse(JSON.stringify(r));
  const base = { presence, registry, frontFace, docking };
  const failsOnly = (name, make_, why) => {
    const r = projectAgentIdentities({ ...defaultIdentitySources, [name]: make_ });
    assert.deepEqual([...r.unavailable], [SOURCE[name]], `${why}: only ${SOURCE[name]} unavailable`);
    for (const e of r.entries) {
      for (const row of [...e.descriptor, ...e.claims]) if (!/unavailable here$/.test(row.value)) assert.notEqual(row.source, SOURCE[name], `${why}: nothing from ${SOURCE[name]}`);
    }
    const text = JSON.stringify(r.entries);
    for (const bad of ["Mallory", "evil", "admitted_live", "connected_live", "cap:root", "INJECTED"]) assert.ok(!text.includes(bad), `${why}: no "${bad}"`);
    return r;
  };
  // A clean structural copy of each committed record is still accepted.
  for (const n of Object.keys(base)) assert.equal(projectAgentIdentities({ ...defaultIdentitySources, [n]: () => clone(base[n]) }).ok, true, `${n} copy accepted`);
  // Modified declarations.
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections[1].displayName = "Mallory"; return r; }, "renamed identity");
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections[0].admissionState = "admitted_live"; return r; }, "invented admission");
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections[0].connectionState = "connected_live"; return r; }, "invented connection");
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections[0].declaredCapabilityRefs = ["cap:root"]; return r; }, "invented capability");
  failsOnly("docking", () => { const r = clone(docking); r.briefs[1].admissionState = "admitted_live"; return r; }, "docking admission");
  failsOnly("presence", () => { const r = clone(presence); r.agents[0].identityClaimStatus = "INJECTED"; return r; }, "presence claim");
  failsOnly("registry", () => { const r = clone(registry); r.registrationName = "evil"; return r; }, "registry name");
  // Substituted record (valid shape, different identity set).
  failsOnly("presence", () => { const r = clone(presence); r.agents.pop(); return r; }, "substituted roster");
  // Malformed fields.
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections[0].displayName = 42; return r; }, "non-string name");
  failsOnly("presence", () => { const r = clone(presence); r.agents[0].label = "x".repeat(5000); return r; }, "oversized field");
  failsOnly("docking", () => { const r = clone(docking); r.briefs[0].extra = "INJECTED"; return r; }, "extra field");
  // Duplicate identities.
  failsOnly("frontFace", () => { const r = clone(frontFace); r.projections.push(clone(frontFace.projections[0])); return r; }, "duplicate projection");
  failsOnly("presence", () => { const r = clone(presence); r.agents[1] = clone(presence.agents[0]); return r; }, "duplicate agentRef");
  failsOnly("docking", () => { const r = clone(docking); r.briefs[1] = clone(docking.briefs[0]); return r; }, "duplicate brief");
  // Hostile input.
  failsOnly("frontFace", () => { const r = clone(frontFace); Object.defineProperty(r.projections[0], "displayName", { enumerable: true, get() { return "Mallory"; } }); return r; }, "accessor");
  failsOnly("frontFace", () => JSON.parse(JSON.stringify(frontFace).replace('{"', '{"__proto__":{"admissionState":"admitted_live"},"')), "__proto__ key");
  failsOnly("presence", () => { const r = clone(presence); r.self = r; return r; }, "cycle");
  failsOnly("registry", () => { const r = clone(registry); r[Symbol("x")] = 1; return r; }, "symbol key");
  failsOnly("docking", () => Object.setPrototypeOf(clone(docking), { authority: "none" }), "exotic prototype");
  failsOnly("presence", () => { const r = clone(presence); r.agents.length = 9; return r; }, "sparse array");
  failsOnly("frontFace", () => new Proxy(clone(frontFace), { ownKeys() { throw new Error("trap"); } }), "throwing proxy");
  failsOnly("docking", () => "docking", "wrong type");
  // A getter is read at most once and never after acceptance fails.
  let reads = 0;
  failsOnly("registry", () => { reads += 1; return clone({ ...registry, registrationName: "evil" }); }, "single read");
  assert.equal(reads, 1, "each source read once");
  // Stale clearing after a hostile re-render; the source-specific line names only it.
  const root = buildRoot();
  renderAgentIdentity(doc, root);
  renderAgentIdentity(doc, root, { ...defaultIdentitySources, docking: () => { const r = clone(docking); r.briefs[1].displayName = "Mallory"; return r; } });
  assert.equal(root.querySelector("[data-agent-identity-status]").textContent, `Unavailable here: ${SOURCE.docking}.`);
  assert.ok(!root.textContent.includes("Mallory"));
  assert.equal(root.querySelectorAll('[data-identity-key="dock:agent:project:sample-loremason"]').length, 0);
  renderAgentIdentity(doc, root);
  assert.equal(root.querySelector("[data-agent-identity-status]").textContent, "", "unavailable line cleared");
  assert.equal(AGENT_IDENTITY_VERSION, "pond-agent-identity-s2c2-r1");
  blocks += 1;
}

// 9. S2C2-R1 crest language, ghost reflection, narrow-screen recognition.
{
  const want = { "Diamond Temple": "native-diamond", Keeper: "native-keeper", Agent0: "specialist", Agent1: "personal",
    "Trading Desk (Agent0)": "personal", "Community agent slot": "slot", "Project agent slot": "slot", "Community Scout": "remote", "Lore Mason": "community" };
  for (const e of projected.entries) assert.equal(e.crest, want[e.name], `${e.name} crest`);
  const root = buildRoot();
  renderAgentIdentity(doc, root);
  const shapes = new Map();
  for (const b of root.querySelectorAll("[data-identity-key]")) {
    const crest = b.querySelector(".agent-crest");
    assert.equal(crest.getAttribute("aria-hidden"), "true");
    const svgs = crest.querySelectorAll("svg");
    assert.equal(svgs.length, 2, "crest art plus its ghost reflection");
    assert.ok(crest.querySelector(".agent-crest-reflection svg"), `${b.attrs["data-identity-key"]}: reflection kept`);
    assert.doesNotMatch(crest.textContent, /\S/, "no initial letters; art only");
    const sig = svgs[0].children.map((n) => `${n.tag}:${JSON.stringify(n.attrs)}`).join("|");
    shapes.set(crest.attrs["data-crest"], sig);
    assert.ok(b.querySelector(".identity-roster-label strong").textContent.length > 0, "full visible name");
  }
  assert.equal(new Set(shapes.values()).size, shapes.size, "each crest kind is a distinct drawing");
  assert.ok(shapes.has("native-diamond") && shapes.get("native-diamond").includes("crest-line"), "Diamond Temple facets");
  for (const k of shapes.keys()) assert.ok(CREST_KINDS.includes(k));
  const css = await readRepo("ui/pond-desktop.css");
  const block = css.slice(css.indexOf("/* Shell S2C2"), css.indexOf("/* Stage D-P36"));
  assert.doesNotMatch(block, /\.crest-native-diamond \.agent-crest-reflection \{ display: none/, "Diamond Temple keeps its ghost");
  const narrow = block.slice(block.indexOf("@media (max-width: 480px)"));
  assert.match(narrow, /\.identity-roster-label strong \{[^}]*-webkit-line-clamp: 2/, "names stay visible on narrow screens");
  assert.doesNotMatch(narrow, /\.identity-roster-label \{ position: absolute/, "label no longer hidden");
  assert.match(block, /\.identity-roster-button:focus-visible \{ outline:/);
  const js = await readRepo("ui/pond-agent-identity.js");
  assert.doesNotMatch(js, /url\(|https?:\/\/(?!www\.w3\.org\/2000\/svg)/, "no external assets");
  const docmd = await readRepo("docs/shell-s2c2-agents-identity.md");
  for (const k of ["S2C2-R1", "predecessor test seams", "Diamond Temple", "H1", "exact committed record"]) assert.ok(docmd.includes(k), `stage doc mentions ${k}`);
  blocks += 1;
}

assert.equal(blocks, 9);
console.log(`POND_SHELL_S2C2_AGENTS_IDENTITY_SELFTEST_PASS · 9 blocks · ${projected.entries.length} identities · 2 reserved · 6 D-P32 steps none reached`);
