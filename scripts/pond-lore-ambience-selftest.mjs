#!/usr/bin/env node
// LORE-LAND-AMBIENCE-001 selftest: artwork-keyed mapping, clean rebuild on
// swap with no accumulation, unknown artwork gets nothing, masks match the
// manifest and never extend past the artwork alpha, original artwork
// untouched, CSS animates only transform/opacity with seamless loops, input
// never intercepted, reduced motion and pause rules present, CI wiring.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import { AMBIENCE, EFFECTS, ambienceFor, artworkFile, syncLandAmbience } from "../ui/pond-land-ambience.js";

const repo = (p) => new URL(`../${p}`, import.meta.url);
const readText = (p) => readFile(repo(p), "utf8");
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const ART = "ui/assets/tobyworld/";
let blocks = 0;

// Minimal PNG decoder (8-bit, non-interlaced; gray/LA/RGB/RGBA). No dependencies.
const decodePng = (buf) => {
  let o = 8, w, h, type, idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), kind = buf.toString("ascii", o + 4, o + 8), data = buf.subarray(o + 8, o + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); assert.equal(data[8], 8); type = data[9]; assert.equal(data[12], 0); }
    if (kind === "IDAT") idat.push(data);
    o += 12 + len;
  }
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[type]; assert.ok(ch, `png type ${type}`);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[row + x - ch] : 0, b = y ? out[row - stride + x] : 0, c = x >= ch && y ? out[row - stride + x - ch] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[row + x] = v & 255;
    }
  }
  return { w, h, ch, px: out, alpha: (x, y) => (ch === 2 || ch === 4 ? out[(y * w + x) * ch + ch - 1] : 255) };
};

// 1. Mapping is keyed by artwork filename only; unknown artwork gets nothing.
{
  assert.deepEqual(Object.keys(AMBIENCE).sort(), ["imagined-lore-land-715.png", "imagined-lore-land-717.png", "imagined-lore-land-890.png", "imagined-lore-world-03-cutout.png"]);
  for (const e of Object.values(AMBIENCE)) for (const f of e.effects) assert.ok(EFFECTS.includes(f));
  assert.deepEqual([...AMBIENCE["imagined-lore-land-717.png"].effects], ["water", "crystal"], "717 has no lanterns");
  assert.equal(artworkFile("assets/tobyworld/imagined-lore-land-890.png?v=2#x"), "imagined-lore-land-890.png");
  for (const s of ["assets/tobyworld/lore-land-715.png", "assets/deed/1234.png", "", null, undefined, "imagined-lore-land-890.png.evil"]) assert.equal(ambienceFor(s), null, String(s));
  blocks += 1;
}

// 2. Sync clears previous effects first and never accumulates.
{
  const mk = (tag) => { const el = { tagName: tag, className: "", dataset: {}, children: [], append(...c) { this.children.push(...c); }, replaceChildren() { this.children = []; } }; return el; };
  const doc = { createElement: mk };
  const overlay = mk("div");
  const srcs = Object.keys(AMBIENCE).map((f) => `assets/tobyworld/${f}`);
  for (let i = 0; i < 500; i++) {
    const src = srcs[i % srcs.length];
    const entry = syncLandAmbience(overlay, src, doc);
    assert.equal(overlay.dataset.ambienceArt, entry.key);
    assert.deepEqual(overlay.children.map((c) => c.dataset.effect), [...entry.effects]);
  }
  assert.ok(overlay.children.length <= 3);
  syncLandAmbience(overlay, "assets/deed/personalized-42.png", doc);
  assert.equal(overlay.children.length, 0);
  assert.equal(overlay.dataset.ambienceArt, "none");
  blocks += 1;
}

// 3. Artwork untouched; masks reproducible per manifest and inside artwork alpha.
const manifest = JSON.parse(await readText(`${ART}ambience/manifest.json`));
{
  assert.equal(sha(await readFile(repo(`${ART}imagined-lore-world-03-cutout.png`))), "0bc3e519374adb40af83e90a93bdbbb3117b8cecd50e59d1a58fd6d9e0aecc1b", "repaired cutout checksum");
  for (const [name, hash] of Object.entries(manifest.artwork)) assert.equal(sha(await readFile(repo(ART + name))), hash, name);
  const expected = Object.entries(AMBIENCE).flatMap(([, e]) => e.effects.map((f) => `${e.key}.${f}.png`)).sort();
  assert.deepEqual(Object.keys(manifest.masks).sort(), expected);
  for (const [file, entry] of Object.entries(AMBIENCE)) {
    const art = decodePng(await readFile(repo(ART + file)));
    for (const f of entry.effects) {
      const name = `${entry.key}.${f}.png`, buf = await readFile(repo(`${ART}ambience/${name}`));
      assert.equal(sha(buf), manifest.masks[name], `${name} matches manifest`);
      const m = decodePng(buf);
      assert.equal(m.w * 2, art.w);
      let lit = 0;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        if (!m.alpha(x, y)) continue;
        lit += 1;
        const any = art.alpha(2 * x, 2 * y) | art.alpha(2 * x + 1, 2 * y) | art.alpha(2 * x, 2 * y + 1) | art.alpha(2 * x + 1, 2 * y + 1);
        assert.ok(any, `${name}: mask pixel (${x},${y}) over transparent artwork`);
      }
      assert.ok(lit > 50 && lit < m.w * m.h * 0.06, `${name}: precise, not a broad region (${lit})`);
    }
  }
  blocks += 1;
}

// 4. CSS: masks wired, transform/opacity only, seamless loops, no input capture, reduced motion, pause.
const css = await readText("ui/pond-desktop.css");
{
  const start = css.indexOf("/* LORE-LAND-AMBIENCE-001");
  const end = css.indexOf("/* Stage D-P36");
  assert.ok(css.indexOf("/* Shell S2C2") < start && start < end, "block after S2C2, before D-P36");
  const block = css.slice(start, end);
  assert.match(block, /\.land-ambience \{[^}]*pointer-events: none;/);
  for (const name of Object.keys(manifest.masks)) {
    assert.ok(block.includes(`-webkit-mask-image: url("assets/tobyworld/ambience/${name}")`), `${name} webkit mask`);
    assert.ok(block.includes(` mask-image: url("assets/tobyworld/ambience/${name}")`), `${name} mask`);
  }
  for (const [, body] of block.matchAll(/@keyframes ambience-[\w-]+ \{([\s\S]*?\})\s*\}/g)) {
    for (const [, prop] of body.matchAll(/([a-z-]+):/g)) assert.ok(["transform", "opacity"].includes(prop), `keyframes animate ${prop}`);
  }
  // Flow sheets move by exactly one background tile, so the restart is invisible.
  for (const k of ["a", "b"]) {
    const tile = block.match(new RegExp(`\\.ambience-flow-${k} \\{[^}]*background-size: [\\d.]+% ([\\d.]+)%`))[1];
    const step = block.match(new RegExp(`@keyframes ambience-flow-${k} \\{[^}]*\\} to \\{ transform: translate3d\\(0, ([\\d.]+)%, 0\\)`))[1];
    assert.equal(tile, step, `flow-${k} loop step equals tile`);
  }
  assert.match(block, /0%, 100% \{ opacity: 0\.2; \}/, "flicker first frame equals last");
  assert.match(block, /ambience-breathe [\d.]+s ease-in-out infinite alternate/);
  assert.match(block, /@media \(prefers-reduced-motion: reduce\) \{\s*\.land-ambience \{ display: none; \}/);
  assert.match(block, /\.land-ambience\[data-paused\] \*,\s*\.pond-shell:not\(\[data-active-view="home"\]\) \.land-ambience \* \{ animation-play-state: paused; \}/);
  assert.doesNotMatch(block, /mix-blend-mode|filter:|backdrop-filter/, "no blend or filter cost");
  blocks += 1;
}

// 5. Shell wiring and hygiene.
{
  const shell = await readText("ui/pond-shell.js");
  assert.match(shell, /import \{ initLandAmbience \} from "\.\/pond-land-ambience\.js";/);
  assert.match(shell, /heroArt\.classList\.add\("land-just-centered"\);\n  syncAmbience\(\);\n\};/);
  assert.equal((shell.match(/initLandAmbience\(/g) || []).length, 1);
  const mod = await readText("ui/pond-land-ambience.js");
  assert.doesNotMatch(mod, /setInterval|setTimeout|requestAnimationFrame|fetch\(|localStorage|wallet|ethereum|invoke\(/);
  assert.equal((mod.match(/addEventListener\(/g) || []).length, 1, "one listener, bound once");
  const html = await readText("ui/pond-desktop.html");
  assert.ok(!html.includes("land-ambience"), "overlay is created by the module, markup unchanged");
  const pkg = JSON.parse(await readText("package.json"));
  assert.equal(pkg.scripts["test:lore-ambience"], "node scripts/pond-lore-ambience-selftest.mjs");
  assert.equal(Object.keys(pkg.scripts).filter((k) => k.startsWith("test:")).length, 59); /* 58→59 in H2-C1 (recorded seam: test:h2-c1) */ /* 57→58 in S2D2 (recorded seam: test:shell-s2d2) */ /* 56→57 in S2D1 (recorded seam: test:shell-s2d1) */
  const ci = await readText(".github/workflows/ci.yml");
  assert.equal((ci.match(/run: npm run test:lore-ambience\n/g) || []).length, 2, "both verify jobs");
  blocks += 1;
}

console.log(`LORE-LAND-AMBIENCE-001 selftest: ${blocks} blocks passed`);
