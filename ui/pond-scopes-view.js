// Stage D-P33 — the Scopes view.
// Fill-once fixture presentation of the A6 scope-isolation proof: the active
// scope card, the four scope kinds in plain words, and the "who sees what"
// grid. textContent-only; no selector, no listener, no network, no storage.
import record from "./generated/pond-stage-d-scopes.js";

const SCOPE_KINDS = ["personal", "shared", "project", "public"];

const text = (doc, tag, className, value) => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  node.textContent = String(value);
  return node;
};

const validRecord = (source) =>
  source !== null &&
  typeof source === "object" &&
  source.contractVersion === "pond-scopes-view-d-p33" &&
  source.runtimeActivationPosture === "not_included" &&
  source.authority === "none" &&
  source.activeScope?.posture === "fixture_active_scope_not_live_selection" &&
  Array.isArray(source.scopeKinds) &&
  source.scopeKinds.length === 4 &&
  source.scopeKinds.every((entry, index) => entry?.kind === SCOPE_KINDS[index]) &&
  Array.isArray(source.scopes) && source.scopes.length === 5 &&
  Array.isArray(source.principals) && source.principals.length === 2 &&
  Array.isArray(source.grid) && source.grid.length === 2 &&
  source.grid.every((row) => Array.isArray(row?.cells) && row.cells.length === 5) &&
  source.law?.membershipUnionsPersonalState === false &&
  source.law?.renderingOrRetrievalIsRelease === false &&
  source.law?.proofConfersAuthority === false;

// D-P33-R1: the fixture-only cut accepts exactly the committed fixture record.
// Same principals, scope identities and order, cell-to-column binding,
// visibility vocabulary, record refs, source posture and authority-none law.
// Any read that throws (hostile getter, cycle) is simply "not the fixture".
const matchesCommittedFixture = (source) => {
  try {
    return JSON.stringify(source) === JSON.stringify(record);
  } catch {
    return false;
  }
};

export const renderPondScopesView = (
  doc = (typeof document !== "undefined" ? document : undefined),
  projectionSource = record,
) => {
  if (!doc || typeof doc.querySelector !== "function") return false;
  const root = doc.querySelector("[data-scopes-view]");
  const active = root?.querySelector("[data-scopes-active]");
  const kinds = root?.querySelector("[data-scopes-kinds]");
  const grid = root?.querySelector("[data-scopes-grid]");
  const truthLine = root?.querySelector("[data-scopes-truth-line]");
  if (!root || !active || !kinds || !grid || !truthLine) return false;

  const failClosed = (reason) => {
    active.replaceChildren(text(doc, "p", "cockpit-note", "Withheld"));
    kinds.replaceChildren();
    grid.replaceChildren();
    delete active.dataset.scopeKind;
    truthLine.textContent = `Unavailable — ${reason}`;
    root.dataset.scopesRenderPosture = "fail_closed";
    root.dataset.authority = "none";
    return false;
  };

  let accepted = false;
  try {
    accepted =
      projectionSource !== null &&
      typeof projectionSource === "object" &&
      root.dataset.scopesRecordVersion === projectionSource.contractVersion &&
      validRecord(projectionSource) &&
      matchesCommittedFixture(projectionSource);
  } catch {
    accepted = false;
  }
  if (!accepted) return failClosed("projection record failed validation");

  const current = projectionSource.activeScope;
  active.replaceChildren(
    text(doc, "strong", "scopes-active-name", current.label),
    text(doc, "span", "scopes-active-meta", `${current.scopeRef} · ${current.scopeKind} scope`),
    text(doc, "p", "cockpit-note", "Fixture active scope — not a live selection. Switching scopes is not available here."),
  );
  active.dataset.scopeKind = current.scopeKind;

  kinds.replaceChildren(...projectionSource.scopeKinds.map((entry) => {
    const card = doc.createElement("article");
    card.className = "scopes-kind";
    card.dataset.scopeKind = entry.kind;
    card.append(text(doc, "h4", null, entry.title), text(doc, "p", null, entry.plainWords));
    return card;
  }));

  const labelOf = new Map(projectionSource.scopes.map((scope) => [scope.scopeRef, scope]));
  const principalLabelOf = new Map(
    projectionSource.principals.map((principal) => [principal.principalRef, principal.label]),
  );
  const table = doc.createElement("table");
  const head = doc.createElement("thead");
  const headRow = doc.createElement("tr");
  headRow.append(text(doc, "th", null, "Viewer"));
  for (const scope of projectionSource.scopes) {
    const cell = doc.createElement("th");
    cell.append(text(doc, "span", null, scope.label), text(doc, "small", null, scope.scopeKind));
    headRow.append(cell);
  }
  head.append(headRow);
  const body = doc.createElement("tbody");
  for (const row of projectionSource.grid) {
    const line = doc.createElement("tr");
    line.append(text(doc, "th", null, principalLabelOf.get(row.principalRef) ?? "unknown viewer"));
    for (const cell of row.cells) {
      const sees = cell.visibility === "sees_only_scope_owned_records";
      const td = text(
        doc, "td", null,
        sees
          ? `sees only ${labelOf.get(cell.scopeRef)?.label ?? "this scope"}'s own records`
          : "no view",
      );
      td.dataset.visibility = cell.visibility;
      line.append(td);
    }
    body.append(line);
  }
  table.append(head, body);
  grid.replaceChildren(table);

  truthLine.textContent = projectionSource.truthLine;
  root.dataset.scopesRenderPosture = "rendered_fixture_only";
  root.dataset.authority = "none";
  return true;
};

if (typeof document !== "undefined") renderPondScopesView(document);
