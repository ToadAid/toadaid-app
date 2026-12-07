// Shell S2C1 — Daily Intelligence Home summary ("Today in the Pond").
// A bounded, read-only projection over sources that already exist in this
// build. Every row names its actual source and one of five postures:
//   current_session_observation · known_zero · fixture_derived_count ·
//   not_loaded · unavailable
// Missing information is never shown as zero. Nothing here persists, fetches,
// times, identifies, connects or replies; textContent only; every render
// clears old content before deriving (no stale rows survive a failure).
import { heldConversationRecordEntries } from "./pond-conversation.js";
import { currentReceiptPosture } from "./pond-receipts.js";
import footprintsRecord from "./generated/pond-stage-d-footprints.js";
import { ensureOpen } from "./pond-home-layout.js";

export const HOME_SUMMARY_VERSION = "pond-home-summary-s2c1";

export const POSTURE = Object.freeze({
  session: "current_session_observation",
  zero: "known_zero",
  fixture: "fixture_derived_count",
  notLoaded: "not_loaded",
  unavailable: "unavailable",
});

export const BADGE = Object.freeze({
  [POSTURE.session]: "This session",
  [POSTURE.zero]: "Known zero",
  [POSTURE.fixture]: "Fixture",
  [POSTURE.notLoaded]: "Not loaded",
  [POSTURE.unavailable]: "Unavailable",
});

const MAX_COUNT = 100000;
const isCount = (n) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_COUNT;

// Read one source; any throw or malformed shape is "unavailable", never zero.
const readCount = (read, pick) => {
  try {
    const count = pick(read());
    return isCount(count) ? count : null;
  } catch {
    return null;
  }
};

const countRow = ({ id, count, value, zeroValue, source, meaning }) => {
  if (count === null) {
    return Object.freeze({ id, posture: POSTURE.unavailable, value: "Not available", source, meaning: "The source could not be read here. This is not a zero." });
  }
  if (count === 0) {
    return Object.freeze({ id, posture: POSTURE.zero, value: zeroValue, source, meaning });
  }
  return Object.freeze({ id, posture: POSTURE.session, value: value(count), source, meaning });
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const defaultHomeSources = Object.freeze({
  conversations: () => heldConversationRecordEntries(),
  receipts: (now) => currentReceiptPosture({ evaluatedAtEpochMs: now }),
  footprints: () => footprintsRecord,
  now: () => Date.now(),
});

// Pure derivation. `sources` may replace any reader (selftest seam).
export const deriveHomeSummary = (sources = defaultHomeSources) => {
  const s = { ...defaultHomeSources, ...sources };
  let now = null;
  try {
    const t = s.now();
    now = Number.isSafeInteger(t) && t > 0 ? t : null;
  } catch {
    now = null;
  }

  const conversationEntries = (() => {
    try {
      const held = s.conversations();
      const entries = held?.entries;
      if (!Array.isArray(entries) || typeof held.held !== "boolean" || held.held !== entries.length > 0) return null;
      return entries;
    } catch {
      return null;
    }
  })();

  const rows = [
    countRow({
      id: "conversations",
      count: conversationEntries === null ? null : isCount(conversationEntries.length) ? conversationEntries.length : null,
      value: (n) => plural(n, "composition recorded", "compositions recorded"),
      zeroValue: "No compositions recorded",
      source: "Conversation lane D-P16 · held session records",
      meaning: "Admitted this session, held in memory. Recorded is not delivered.",
    }),
    countRow({
      id: "receipts",
      count: now === null ? null : readCount(() => s.receipts(now), (p) => (Array.isArray(p?.receipts) ? p.receipts.length : null)),
      value: (n) => plural(n, "delivered receipt recorded", "delivered receipts recorded"),
      zeroValue: "No delivered receipts recorded",
      source: "Receipt lane D-P19 · recorded receipt decisions",
      meaning: "In-process receipts this session. Not delivery to any external agent.",
    }),
    Object.freeze({
      id: "session-footprints",
      posture: POSTURE.unavailable,
      value: "Session footprints not available",
      source: "No current-session footprint source in this build",
      meaning: "Nothing records live footprints yet. This is not a zero.",
    }),
    (() => {
      const n = readCount(s.footprints, (r) =>
        r?.contractVersion === "pond-footprints-view-d-p35" && r?.source?.sourceKind === "in_memory_fixture_only" && Array.isArray(r.footprints)
          ? r.footprints.length
          : null);
      return n === null
        ? Object.freeze({ id: "fixture-footprints", posture: POSTURE.unavailable, value: "Not available", source: "Footprints fixture D-P35", meaning: "The committed fixture record could not be read here." })
        : Object.freeze({ id: "fixture-footprints", posture: POSTURE.fixture, value: plural(n, "fixture footprint", "fixture footprints"), source: "Footprints fixture D-P35 · whole committed record", meaning: "Sample records. Not your activity, not this session." });
    })(),
    Object.freeze({
      id: "world",
      posture: POSTURE.notLoaded,
      value: "World not loaded on Home",
      source: "World page · public read projection",
      meaning: "Home does not read Deeds. Use the World page.",
    }),
  ];

  // Continue: derived only from the existing held conversation records.
  let cont;
  if (conversationEntries === null) {
    cont = Object.freeze({ posture: POSTURE.unavailable, text: "Not available. The conversation records could not be read here.", canReturn: false });
  } else if (conversationEntries.length === 0) {
    cont = Object.freeze({ posture: POSTURE.zero, text: "Nothing recorded this session yet.", canReturn: false });
  } else {
    const last = conversationEntries[conversationEntries.length - 1];
    const to = typeof last?.addressedAgentRef === "string" && last.addressedAgentRef.length > 0 && last.addressedAgentRef.length <= 200
      ? last.addressedAgentRef : "an unnamed recipient";
    cont = Object.freeze({
      posture: POSTURE.session,
      text: `Your latest recorded composition was addressed to ${to}. It was recorded in this session, not delivered.`,
      canReturn: true,
    });
  }

  return Object.freeze({ contractVersion: HOME_SUMMARY_VERSION, authority: "none", rows: Object.freeze(rows), continue: cont });
};

const el = (doc, tag, className, value) => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = String(value);
  return node;
};

export const renderHomeSummary = (doc = globalThis.document, sources) => {
  const list = doc?.querySelector?.("[data-home-summary-list]");
  const cont = doc?.querySelector?.("[data-home-continue]");
  const back = doc?.querySelector?.("[data-home-continue-action]");
  if (!list) return false;
  // Clear first: a failed derivation must not leave earlier rows visible.
  list.replaceChildren();
  if (cont) cont.textContent = "";
  if (back) back.hidden = true;
  let summary;
  try {
    summary = deriveHomeSummary(sources);
  } catch {
    list.replaceChildren(el(doc, "li", "home-today-unavailable", "Today in the Pond is unavailable."));
    list.dataset.homeSummaryPosture = "fail_closed";
    if (cont) cont.textContent = "Not available.";
    return false;
  }
  for (const row of summary.rows) {
    const item = el(doc, "li", "home-today-row");
    item.dataset.homeRow = row.id;
    item.dataset.homePosture = row.posture;
    const body = el(doc, "div", "home-today-body");
    body.append(el(doc, "strong", null, row.value), el(doc, "small", null, row.meaning), el(doc, "small", "home-today-source", `Source: ${row.source}`));
    const badge = el(doc, "span", `home-badge is-${row.posture}`, BADGE[row.posture]);
    item.append(body, badge);
    list.append(item);
  }
  list.dataset.homeSummaryPosture = "rendered";
  if (cont) {
    cont.textContent = summary.continue.text;
    cont.dataset.homePosture = summary.continue.posture;
  }
  if (back) back.hidden = !summary.continue.canReturn;
  return true;
};

// Wiring: starter chips fill the draft only (never submit); Start/Return
// focus the existing composer. Re-render after any click (same cadence as
// the chat surface) so session counts stay current without new state.
export const initHome = (doc = globalThis.document) => {
  const composer = doc.querySelector("#pond-conversation-message");
  const focusComposer = () => composer?.focus({ preventScroll: false });
  for (const chip of doc.querySelectorAll("[data-home-starter]")) {
    chip.addEventListener("click", () => {
      if (!composer) return;
      // S2C1-R1: never overwrite a human draft; only an empty draft is filled.
      if (composer.value.trim() === "") composer.value = chip.dataset.homeStarter;
      focusComposer();
    });
  }
  // S2C1B-R1: Start a conversation and Continue unfold a folded Conversation
  // panel first (hide/show only, so the draft and recipient are untouched).
  for (const b of doc.querySelectorAll("[data-home-compose], [data-home-continue-action]")) {
    b.addEventListener("click", () => {
      ensureOpen("dock");
      focusComposer();
    });
  }
  doc.addEventListener("click", () => queueMicrotask(() => renderHomeSummary(doc)));
  renderHomeSummary(doc);
  return true;
};
