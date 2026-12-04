// Stage D-P33: the Scopes view record — a frontend-only presentation of the
// Stage A6 scope-isolation proof corpus, reused unchanged. It derives the
// "who sees what" grid from the corpus views at build time and adds plain
// words for the four A2 scope kinds. It selects no scope, switches nothing,
// shares nothing, releases nothing, and holds no authority.
import {
  stageA6PrincipalARef,
  stageA6PrincipalBRef,
  stageA6PersonalScopeARef,
  stageA6PersonalScopeBRef,
  stageA6SharedScopeYRef,
  stageA6ProjectScopeXRef,
  stageA6PublicScopeZRef,
  stageA6ScopeIsolationProofCorpus,
} from "../fixtures/stage-a6-scope-isolation-proof.js";

const principals = Object.freeze([
  Object.freeze({ principalRef: stageA6PrincipalARef, label: "Principal A" }),
  Object.freeze({ principalRef: stageA6PrincipalBRef, label: "Principal B" }),
]);

const scopes = Object.freeze([
  Object.freeze({ scopeRef: stageA6PersonalScopeARef, scopeKind: "personal", label: "Personal A" }),
  Object.freeze({ scopeRef: stageA6PersonalScopeBRef, scopeKind: "personal", label: "Personal B" }),
  Object.freeze({ scopeRef: stageA6SharedScopeYRef, scopeKind: "shared", label: "Shared Y" }),
  Object.freeze({ scopeRef: stageA6ProjectScopeXRef, scopeKind: "project", label: "Project X" }),
  Object.freeze({ scopeRef: stageA6PublicScopeZRef, scopeKind: "public", label: "Public Z" }),
]);

const grid = Object.freeze(principals.map((principal) => Object.freeze({
  principalRef: principal.principalRef,
  cells: Object.freeze(scopes.map((scope) => {
    const view = stageA6ScopeIsolationProofCorpus.views.find((candidate) =>
      String(candidate.viewerPrincipalRef) === String(principal.principalRef) &&
      String(candidate.viewScopeRef) === String(scope.scopeRef));
    return Object.freeze(view === undefined
      ? {
          scopeRef: scope.scopeRef,
          visibility: "no_view_in_fixture" as const,
          includedRecordRefs: Object.freeze([] as string[]),
        }
      : {
          scopeRef: scope.scopeRef,
          visibility: "sees_only_scope_owned_records" as const,
          includedRecordRefs: Object.freeze(view.includedRecordRefs.map(String)),
        });
  })),
})));

export const pondStageDScopesRecord = Object.freeze({
  contractVersion: "pond-scopes-view-d-p33" as const,
  kind: "pond-scopes-view-fixture-record" as const,
  source: Object.freeze({
    sourceId: "pond:fixture:stage-a6-scope-isolation-proof",
    sourceKind: "in_memory_fixture_only" as const,
    proofContractVersion: stageA6ScopeIsolationProofCorpus.contractVersion,
    proofPosture: stageA6ScopeIsolationProofCorpus.proofPosture,
  }),
  activeScope: Object.freeze({
    scopeRef: stageA6ProjectScopeXRef,
    scopeKind: "project" as const,
    label: "Project X",
    posture: "fixture_active_scope_not_live_selection" as const,
  }),
  scopeKinds: Object.freeze([
    Object.freeze({
      kind: "personal" as const,
      title: "Personal",
      plainWords: "Yours alone. No other view includes it — not even people you share other scopes with.",
    }),
    Object.freeze({
      kind: "shared" as const,
      title: "Shared",
      plainWords: "A circle of named people. Members see the circle's own records — never each other's personal state.",
    }),
    Object.freeze({
      kind: "project" as const,
      title: "Project",
      plainWords: "Work held by one project. Members see that project's records only.",
    }),
    Object.freeze({
      kind: "public" as const,
      title: "Public",
      plainWords: "Open to anyone. A public view never pulls in personal, shared, or project records.",
    }),
  ]),
  principals,
  scopes,
  grid,
  law: Object.freeze({ ...stageA6ScopeIsolationProofCorpus.proofLaw }),
  truthLine:
    "every record belongs to exactly one scope and a view contains only that scope's own records — membership never unions personal state, showing is not release, and this view grants no authority",
  runtimeActivationPosture: "not_included" as const,
  authority: "none" as const,
});

export default pondStageDScopesRecord;
