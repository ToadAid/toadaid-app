var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/fixtures/stage-a6-scope-isolation-proof.ts
var asPrincipalRef = /* @__PURE__ */ __name((value) => value, "asPrincipalRef");
var asScopeRef = /* @__PURE__ */ __name((value) => value, "asScopeRef");
var asRecordRef = /* @__PURE__ */ __name((value) => value, "asRecordRef");
var asSubjectRef = /* @__PURE__ */ __name((value) => value, "asSubjectRef");
var stageA6PrincipalARef = asPrincipalRef("principal:fixture:stage-a6:principal-a");
var stageA6PrincipalBRef = asPrincipalRef("principal:fixture:stage-a6:principal-b");
var stageA6PersonalScopeARef = asScopeRef("scope:fixture:stage-a6:personal-a");
var stageA6PersonalScopeBRef = asScopeRef("scope:fixture:stage-a6:personal-b");
var stageA6SharedScopeYRef = asScopeRef("scope:fixture:stage-a6:shared-y");
var stageA6ProjectScopeXRef = asScopeRef("scope:fixture:stage-a6:project-x");
var stageA6PublicScopeZRef = asScopeRef("scope:fixture:stage-a6:public-z");
var stageA6PersonalScopeARecord = {
  recordRef: asRecordRef("record:fixture:stage-a6:personal-a"),
  ownerScopeRef: stageA6PersonalScopeARef,
  ownerScopeKind: "personal",
  provenancePosture: "fixture_scope_owned",
  contentPosture: "identity_only_no_content_body",
  authority: "none"
};
var stageA6PersonalScopeBRecord = {
  recordRef: asRecordRef("record:fixture:stage-a6:personal-b"),
  ownerScopeRef: stageA6PersonalScopeBRef,
  ownerScopeKind: "personal",
  provenancePosture: "fixture_scope_owned",
  contentPosture: "identity_only_no_content_body",
  authority: "none"
};
var stageA6SharedScopeYRecord = {
  recordRef: asRecordRef("record:fixture:stage-a6:shared-y"),
  ownerScopeRef: stageA6SharedScopeYRef,
  ownerScopeKind: "shared",
  provenancePosture: "fixture_scope_owned",
  contentPosture: "identity_only_no_content_body",
  authority: "none"
};
var stageA6ProjectScopeXRecord = {
  recordRef: asRecordRef("record:fixture:stage-a6:project-x"),
  ownerScopeRef: stageA6ProjectScopeXRef,
  ownerScopeKind: "project",
  provenancePosture: "fixture_scope_owned",
  contentPosture: "identity_only_no_content_body",
  authority: "none"
};
var stageA6PublicScopeZRecord = {
  recordRef: asRecordRef("record:fixture:stage-a6:public-z"),
  ownerScopeRef: stageA6PublicScopeZRef,
  ownerScopeKind: "public",
  provenancePosture: "fixture_scope_owned",
  contentPosture: "identity_only_no_content_body",
  authority: "none"
};
var projectionSourceRef = "projection-source:fixture:stage-a6:scope-isolation-proof";
var freshMembershipEnvelope = /* @__PURE__ */ __name((sourceScopeRef, projectedSubjectRef) => ({
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef: projectedSubjectRef,
    subjectRevision: "fixture-a6-r1",
    subjectDigest: "fixture-digest:fixture-a6-r1",
    digestPosture: "fixture_identity_value_not_runtime_proof",
    bindingComparison: "not_performed_fixture_only"
  },
  observation: {
    state: "fresh",
    observedAt: "2026-01-15T12:00:00.000Z",
    freshUntil: "2026-01-15T12:05:00.000Z",
    freshnessBasis: "fixture_declared_interval"
  },
  applicability: "applicable",
  evidenceReferences: [],
  redactionPosture: "none",
  canonicalOutcome: null
}), "freshMembershipEnvelope");
var membershipProjectionBase = {
  contractVersion: "pond-relationship-projection-a5",
  authority: "none",
  projectionPosture: "fixture_non_authoritative_relationship_projection",
  kind: "scope_membership"
};
var stageA6MembershipProjectionPrincipalASharedY = {
  ...membershipProjectionBase,
  principalRef: stageA6PrincipalARef,
  scopeRef: stageA6SharedScopeYRef,
  state: "active",
  projection: freshMembershipEnvelope(
    stageA6SharedScopeYRef,
    asSubjectRef("relationship:fixture:stage-a6:membership:a-shared-y")
  )
};
var stageA6MembershipProjectionPrincipalBSharedY = {
  ...membershipProjectionBase,
  principalRef: stageA6PrincipalBRef,
  scopeRef: stageA6SharedScopeYRef,
  state: "active",
  projection: freshMembershipEnvelope(
    stageA6SharedScopeYRef,
    asSubjectRef("relationship:fixture:stage-a6:membership:b-shared-y")
  )
};
var stageA6MembershipProjectionPrincipalAProjectX = {
  ...membershipProjectionBase,
  principalRef: stageA6PrincipalARef,
  scopeRef: stageA6ProjectScopeXRef,
  state: "active",
  projection: freshMembershipEnvelope(
    stageA6ProjectScopeXRef,
    asSubjectRef("relationship:fixture:stage-a6:membership:a-project-x")
  )
};
var stageA6MembershipProjectionPrincipalBProjectX = {
  ...membershipProjectionBase,
  principalRef: stageA6PrincipalBRef,
  scopeRef: stageA6ProjectScopeXRef,
  state: "active",
  projection: freshMembershipEnvelope(
    stageA6ProjectScopeXRef,
    asSubjectRef("relationship:fixture:stage-a6:membership:b-project-x")
  )
};
var proofViewBase = {
  contractVersion: "pond-scope-isolation-proof-a6",
  proofPosture: "deterministic_fixture_type_proof_only",
  membershipContextPosture: "projection_context_only_not_authority",
  selectionPosture: "exact_scope_owned_records_only",
  ambientUnion: "forbidden",
  crossScopeReleaseApplied: false,
  authority: "none"
};
var stageA6PersonalAView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalARef,
  viewScopeRef: stageA6PersonalScopeARef,
  viewScopeKind: "personal",
  membershipContext: null,
  includedRecordRefs: [stageA6PersonalScopeARecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeBRecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6PersonalBView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalBRef,
  viewScopeRef: stageA6PersonalScopeBRef,
  viewScopeKind: "personal",
  membershipContext: null,
  includedRecordRefs: [stageA6PersonalScopeBRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6SharedAView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalARef,
  viewScopeRef: stageA6SharedScopeYRef,
  viewScopeKind: "shared",
  membershipContext: stageA6MembershipProjectionPrincipalASharedY,
  includedRecordRefs: [stageA6SharedScopeYRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6SharedBView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalBRef,
  viewScopeRef: stageA6SharedScopeYRef,
  viewScopeKind: "shared",
  membershipContext: stageA6MembershipProjectionPrincipalBSharedY,
  includedRecordRefs: [stageA6SharedScopeYRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6ProjectAView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalARef,
  viewScopeRef: stageA6ProjectScopeXRef,
  viewScopeKind: "project",
  membershipContext: stageA6MembershipProjectionPrincipalAProjectX,
  includedRecordRefs: [stageA6ProjectScopeXRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6ProjectBView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalBRef,
  viewScopeRef: stageA6ProjectScopeXRef,
  viewScopeKind: "project",
  membershipContext: stageA6MembershipProjectionPrincipalBProjectX,
  includedRecordRefs: [stageA6ProjectScopeXRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6PublicScopeZRecord.recordRef
  ]
};
var stageA6PublicAView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalARef,
  viewScopeRef: stageA6PublicScopeZRef,
  viewScopeKind: "public",
  membershipContext: null,
  includedRecordRefs: [stageA6PublicScopeZRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef
  ]
};
var stageA6PublicBView = {
  ...proofViewBase,
  viewerPrincipalRef: stageA6PrincipalBRef,
  viewScopeRef: stageA6PublicScopeZRef,
  viewScopeKind: "public",
  membershipContext: null,
  includedRecordRefs: [stageA6PublicScopeZRecord.recordRef],
  excludedRecordRefs: [
    stageA6PersonalScopeARecord.recordRef,
    stageA6PersonalScopeBRecord.recordRef,
    stageA6SharedScopeYRecord.recordRef,
    stageA6ProjectScopeXRecord.recordRef
  ]
};
var stageA6IsolationProofLaw = {
  law: "membership_does_not_union_personal_state",
  membershipUnionsPersonalState: false,
  membershipExposesPersonalMemory: false,
  renderingOrRetrievalIsRelease: false,
  proofConfersAuthority: false,
  reproofRequiredForLaterScopeBearingLayers: true
};
var stageA6ScopeIsolationProofCorpus = {
  contractVersion: "pond-scope-isolation-proof-a6",
  proofPosture: "deterministic_fixture_type_proof_only",
  records: [
    stageA6PersonalScopeARecord,
    stageA6PersonalScopeBRecord,
    stageA6SharedScopeYRecord,
    stageA6ProjectScopeXRecord,
    stageA6PublicScopeZRecord
  ],
  views: [
    stageA6PersonalAView,
    stageA6PersonalBView,
    stageA6SharedAView,
    stageA6SharedBView,
    stageA6ProjectAView,
    stageA6ProjectBView,
    stageA6PublicAView,
    stageA6PublicBView
  ],
  proofLaw: stageA6IsolationProofLaw
};

// src/scopes/pond-stage-d-scopes-record.ts
var principals = Object.freeze([
  Object.freeze({ principalRef: stageA6PrincipalARef, label: "Principal A" }),
  Object.freeze({ principalRef: stageA6PrincipalBRef, label: "Principal B" })
]);
var scopes = Object.freeze([
  Object.freeze({ scopeRef: stageA6PersonalScopeARef, scopeKind: "personal", label: "Personal A" }),
  Object.freeze({ scopeRef: stageA6PersonalScopeBRef, scopeKind: "personal", label: "Personal B" }),
  Object.freeze({ scopeRef: stageA6SharedScopeYRef, scopeKind: "shared", label: "Shared Y" }),
  Object.freeze({ scopeRef: stageA6ProjectScopeXRef, scopeKind: "project", label: "Project X" }),
  Object.freeze({ scopeRef: stageA6PublicScopeZRef, scopeKind: "public", label: "Public Z" })
]);
var grid = Object.freeze(principals.map((principal) => Object.freeze({
  principalRef: principal.principalRef,
  cells: Object.freeze(scopes.map((scope) => {
    const view = stageA6ScopeIsolationProofCorpus.views.find((candidate) => String(candidate.viewerPrincipalRef) === String(principal.principalRef) && String(candidate.viewScopeRef) === String(scope.scopeRef));
    return Object.freeze(view === void 0 ? {
      scopeRef: scope.scopeRef,
      visibility: "no_view_in_fixture",
      includedRecordRefs: Object.freeze([])
    } : {
      scopeRef: scope.scopeRef,
      visibility: "sees_only_scope_owned_records",
      includedRecordRefs: Object.freeze(view.includedRecordRefs.map(String))
    });
  }))
})));
var pondStageDScopesRecord = Object.freeze({
  contractVersion: "pond-scopes-view-d-p33",
  kind: "pond-scopes-view-fixture-record",
  source: Object.freeze({
    sourceId: "pond:fixture:stage-a6-scope-isolation-proof",
    sourceKind: "in_memory_fixture_only",
    proofContractVersion: stageA6ScopeIsolationProofCorpus.contractVersion,
    proofPosture: stageA6ScopeIsolationProofCorpus.proofPosture
  }),
  activeScope: Object.freeze({
    scopeRef: stageA6ProjectScopeXRef,
    scopeKind: "project",
    label: "Project X",
    posture: "fixture_active_scope_not_live_selection"
  }),
  scopeKinds: Object.freeze([
    Object.freeze({
      kind: "personal",
      title: "Personal",
      plainWords: "Yours alone. No other view includes it — not even people you share other scopes with."
    }),
    Object.freeze({
      kind: "shared",
      title: "Shared",
      plainWords: "A circle of named people. Members see the circle's own records — never each other's personal state."
    }),
    Object.freeze({
      kind: "project",
      title: "Project",
      plainWords: "Work held by one project. Members see that project's records only."
    }),
    Object.freeze({
      kind: "public",
      title: "Public",
      plainWords: "Open to anyone. A public view never pulls in personal, shared, or project records."
    })
  ]),
  principals,
  scopes,
  grid,
  law: Object.freeze({ ...stageA6ScopeIsolationProofCorpus.proofLaw }),
  truthLine: "every record belongs to exactly one scope and a view contains only that scope's own records — membership never unions personal state, showing is not release, and this view grants no authority",
  runtimeActivationPosture: "not_included",
  authority: "none"
});
var pond_stage_d_scopes_record_default = pondStageDScopesRecord;

// pond-stage-d-scopes-entry.ts
var pond_stage_d_scopes_entry_default = pond_stage_d_scopes_record_default;
export {
  pond_stage_d_scopes_entry_default as default,
  pond_stage_d_scopes_record_default as pondStageDScopesRecord
};
