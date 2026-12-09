# Shell S2C2 — Agents identity roster and sheet (presentation only)

S2C2 adds an identity layer to the Agents view, before the existing
`.agents-view-panel` sections, which stay unchanged. `ui/pond-agent-identity.js`
is a pure projection over four committed fixtures:

| Source | File |
| --- | --- |
| D-P1 presence fixture | `ui/generated/pond-stage-d-agents-fixture.js` |
| D-P24 registry evidence | `ui/generated/pond-stage-d-agent-registry.js` |
| D-P25 front face | `ui/generated/pond-stage-d-generic-agent-front-face.js` |
| D-P32 docking lane | `ui/generated/pond-stage-d-agent-docking-lane.js` |

## What it shows

- Nine roster entries: Diamond Temple (environment concept) and Keeper
  (session identity), then Agent0, Agent1, Trading Desk (Agent0), Community
  agent slot, Project agent slot, Community Scout and Lore Mason.
- Diamond Temple and Keeper were reserved identities in S2C2-R1. H2-K1
  reclassified them after H1 (see "H2-K1" below and
  `docs/h2-k1-agents-semantic-reconciliation.md`).
- Each fixture sheet has four blocks: Descriptor (sourced rows), Declared / Verified
  here (every row "Not verified here", with its source file and field),
  the remote and community docking reference, and Pond's description.
- The canonical D-P32 six steps appear only for Lore Mason and Community Scout,
  through `assessPondAgentDockingBrief`. They are all "declared, not performed",
  and none is reached.
- Pond's description is separate and says it is not a claim.

## S2C2-R1 — Source integrity and visual closeout

1. **Fixture integrity.** Each supplied source is read once into a bounded
   null-prototype snapshot (the D-P34-R1 discipline: no `__proto__`,
   `constructor` or `prototype` keys, accessors, symbols, exotic prototypes,
   sparse arrays, cycles, or oversized values). It is accepted only when it
   equals the exact committed record. Anything else, whether modified,
   substituted, malformed, duplicated, hostile or throwing, makes only that
   source unavailable and contributes nothing. Duplicate identities inside a
   source, or duplicate keys across sources, also fail closed. All projected
   values come from the snapshot. Unavailable handling stays specific to the
   source, and every re-render clears stale rows.
2. **Crest language.** Small local SVGs with no letters, no dependencies and
   no external assets. Diamond Temple is a faceted gold prism and Keeper a
   lantern arch. Personal agents get a lotus, specialist agents a compass star,
   community agents ripples, project agents a hex lattice and external agents
   a dashed portal. Unfilled slots get a dotted ring. Every crest, Diamond
   Temple included, has a ghost reflection. The reflection is presentation
   only and never verification.
3. **Narrow-screen recognition.** At 480px and below, the crest strip shows
   each full name, clamped to two lines, under its crest. This keeps
   identities with identical initials apart (Agent0, Agent1). Selection
   (`aria-pressed`), focus outline, tab order and the accessible names are
   unchanged. The crest reveal is the only motion, and it stops under reduced
   motion.

## Accepted predecessor test seams

These were recorded at S2C2 and accepted at Director review:

- CI windows +100 on D-P26..D-P34 selftests, needed once the new CI step
  entries moved later steps.
- The S2C1 and S2C1B CSS slices now end at `/* Shell S2C2`.
- The S2C1 lens count is scoped to `<li class="home-lens">`.
- The test script count goes from 54 to 55, with `test:shell-s2c2` after S2C1B
  in both CI verify jobs.

## Boundaries

No native identity binding and no runtime integration. No contract changes,
no dependencies and no HP changes. H1 is still outstanding.

## Qualification (S2C2-R1)

All 55 test scripts pass. `test:shell-s2c2` now has 9 blocks, adding fixture
integrity (adversarial) and crest/narrow-screen checks.

Browser qualification (Playwright, outside the repository) at 1440, 1180, 1024,
900, 860, 801, 800, 700 and 390px, each with and without reduced motion:

- 9 roster entries, each name visible and distinct, with an accessible name and exactly one selected
- crest art and ghost reflection present for every identity
- the crest reveal stops under reduced motion
- no horizontal overflow
- the existing `.agents-view-panel` sections and both lens previews (Scopes, Evidence) are still present

Result: 0 failures in 18 runs.

## H2-K1 — Agents semantic reconciliation

H2-K1 applies the Director-approved vocabulary. Full record:
`docs/h2-k1-agents-semantic-reconciliation.md`. The roster order and its nine
entries are unchanged. Every generated fixture and source contract is
unchanged byte-for-byte.
