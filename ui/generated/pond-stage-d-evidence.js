// src/fixtures/stage-a4-projection-envelope.ts
var projectScopeRef = "scope:fixture:project-alpha";
var projectionSourceRef = "projection-source:fixture:project-alpha";
var subjectRef = "subject:fixture:project-alpha:status";
var evidenceRefA = "evidence:fixture:project-alpha:a";
var evidenceRefB = "evidence:fixture:project-alpha:b";
var stageA4FreshProjectionEnvelopeFixture = {
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef: projectScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef,
    subjectRevision: "fixture-r3",
    subjectDigest: "fixture-digest-r3",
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
  evidenceReferences: [
    {
      evidenceRef: evidenceRefA,
      posture: "reference_only_not_verified"
    }
  ],
  redactionPosture: "none",
  canonicalOutcome: null
};
var stageA4StaleProjectionEnvelopeFixture = {
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef: projectScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef,
    subjectRevision: "fixture-r2",
    subjectDigest: "fixture-digest-r2",
    digestPosture: "fixture_identity_value_not_runtime_proof",
    bindingComparison: "not_performed_fixture_only"
  },
  observation: {
    state: "stale",
    observedAt: "2026-01-15T11:00:00.000Z",
    expiredAt: "2026-01-15T11:05:00.000Z",
    freshnessBasis: "fixture_declared_interval_expired"
  },
  applicability: "applicable",
  evidenceReferences: [
    {
      evidenceRef: evidenceRefA,
      posture: "reference_only_not_verified"
    }
  ],
  redactionPosture: "none",
  canonicalOutcome: "insufficient_evidence"
};
var stageA4MissingProjectionEnvelopeFixture = {
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef: projectScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef,
    subjectRevision: "fixture-expected-r3",
    subjectDigest: "fixture-expected-digest-r3",
    digestPosture: "fixture_identity_value_not_runtime_proof",
    bindingComparison: "not_performed_fixture_only"
  },
  observation: {
    state: "missing",
    freshnessBasis: "fixture_subject_not_observed"
  },
  applicability: "unknown",
  evidenceReferences: [],
  redactionPosture: "withheld",
  canonicalOutcome: "insufficient_evidence"
};
var stageA4UnknownProjectionEnvelopeFixture = {
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef: projectScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef,
    subjectRevision: "fixture-r3",
    subjectDigest: "fixture-digest-r3",
    digestPosture: "fixture_identity_value_not_runtime_proof",
    bindingComparison: "not_performed_fixture_only"
  },
  observation: {
    state: "unknown",
    freshnessBasis: "fixture_freshness_not_observable"
  },
  applicability: "unknown",
  evidenceReferences: [
    {
      evidenceRef: evidenceRefA,
      posture: "reference_only_not_verified"
    }
  ],
  redactionPosture: "redacted",
  canonicalOutcome: "insufficient_evidence"
};
var stageA4ConflictingProjectionEnvelopeFixture = {
  contractVersion: "pond-projection-envelope-a4",
  authority: "none",
  sourceClass: "fixture",
  sourceRef: projectionSourceRef,
  projectionMechanism: "fixture",
  trustPosture: "non_authoritative_fixture",
  sourceScopeRef: projectScopeRef,
  audiencePosture: "not_established",
  disclosurePosture: "fixture_only_no_release_established",
  subject: {
    subjectRef,
    subjectRevision: "fixture-expected-r3",
    subjectDigest: "fixture-expected-digest-r3",
    digestPosture: "fixture_identity_value_not_runtime_proof",
    bindingComparison: "not_performed_fixture_only"
  },
  observation: {
    state: "conflicting",
    observations: [
      {
        observedAt: "2026-01-15T12:00:00.000Z",
        subjectRevision: "fixture-r2",
        subjectDigest: "fixture-digest-r2"
      },
      {
        observedAt: "2026-01-15T12:01:00.000Z",
        subjectRevision: "fixture-r3",
        subjectDigest: "fixture-digest-r3"
      }
    ],
    freshnessBasis: "fixture_conflict_requires_canonical_reconciliation",
    reconciliationPosture: "canonical_source_required_no_winner_selected"
  },
  applicability: "applicable",
  evidenceReferences: [
    {
      evidenceRef: evidenceRefA,
      posture: "reference_only_not_verified"
    },
    {
      evidenceRef: evidenceRefB,
      posture: "reference_only_not_verified"
    }
  ],
  redactionPosture: "none",
  canonicalOutcome: "insufficient_evidence"
};
var stageA4ProjectionEnvelopeFixtureMatrix = [
  stageA4FreshProjectionEnvelopeFixture,
  stageA4StaleProjectionEnvelopeFixture,
  stageA4MissingProjectionEnvelopeFixture,
  stageA4UnknownProjectionEnvelopeFixture,
  stageA4ConflictingProjectionEnvelopeFixture
];

// src/evidence/pond-stage-d-evidence-record.ts
var STATE_ORDER = ["fresh", "stale", "missing", "unknown", "conflicting"];
var entries = Object.freeze(stageA4ProjectionEnvelopeFixtureMatrix.map((envelope) => {
  const evidence = envelope.evidenceReferences.map((reference) => Object.freeze({
    evidenceRef: String(reference.evidenceRef),
    posture: reference.posture
  }));
  return Object.freeze({
    state: envelope.observation.state,
    applicability: envelope.applicability,
    redactionPosture: envelope.redactionPosture,
    canonicalOutcome: envelope.canonicalOutcome,
    subject: Object.freeze({
      subjectRef: String(envelope.subject.subjectRef),
      subjectRevision: envelope.subject.subjectRevision,
      subjectDigest: envelope.subject.subjectDigest,
      bindingComparison: envelope.subject.bindingComparison
    }),
    source: Object.freeze({
      sourceRef: String(envelope.sourceRef),
      sourceClass: envelope.sourceClass,
      projectionMechanism: envelope.projectionMechanism,
      trustPosture: envelope.trustPosture
    }),
    scopeRef: String(envelope.sourceScopeRef),
    observation: JSON.parse(JSON.stringify(envelope.observation)),
    evidence: Object.freeze(evidence),
    verifiedCount: 0
  });
}));
var pondStageDEvidenceRecord = Object.freeze({
  contractVersion: "pond-evidence-view-d-p34",
  kind: "pond-evidence-view-fixture-record",
  source: Object.freeze({
    sourceId: "pond:fixture:stage-a4-projection-envelope-matrix",
    sourceKind: "in_memory_fixture_only",
    envelopeContractVersion: "pond-projection-envelope-a4"
  }),
  stateOrder: Object.freeze([...STATE_ORDER]),
  questions: Object.freeze([
    Object.freeze({ id: "know", title: "What do we know?", plainWords: "The subject and revision this projection describes, and whether the observation is current." }),
    Object.freeze({ id: "origin", title: "Where did it come from?", plainWords: "The fixture source and mechanism that produced the projection." }),
    Object.freeze({ id: "scope", title: "What subject and scope?", plainWords: "The subject it concerns and the source scope the fixture declares for it." }),
    Object.freeze({ id: "verified", title: "What has been verified?", plainWords: "Nothing has been independently verified by this workspace. Evidence is listed as a reference only — that is not a judgment that the evidence is invalid." }),
    Object.freeze({ id: "uncertain", title: "What is uncertain or unavailable?", plainWords: "Anything stale, missing, unknown or in conflict — with no winner chosen." })
  ]),
  entries,
  law: Object.freeze({
    evidenceReferenceIsVerification: false,
    renderingIsVerification: false,
    liveVerificationPerformed: false,
    evidenceConfersAuthority: false
  }),
  truthLine: "an evidence reference is a pointer, not proof — this workspace independently verified nothing and judges no evidence invalid; nothing was contacted, and showing it grants no authority",
  runtimeActivationPosture: "not_included",
  authority: "none"
});
var pond_stage_d_evidence_record_default = pondStageDEvidenceRecord;

// pond-stage-d-evidence-entry.ts
var pond_stage_d_evidence_entry_default = pond_stage_d_evidence_record_default;
export {
  pond_stage_d_evidence_entry_default as default,
  pond_stage_d_evidence_record_default as pondStageDEvidenceRecord
};
