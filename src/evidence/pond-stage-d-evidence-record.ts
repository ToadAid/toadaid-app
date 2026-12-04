// Stage D-P34: the Evidence view record — a frontend-only presentation of the
// Stage A4 projection-envelope fixture matrix, reused unchanged. It answers
// five plain questions per projection (what do we know, where did it come
// from, what subject and scope, what has been verified, what is uncertain)
// by deriving every answer from the committed envelopes at build time. It
// verifies nothing, contacts no source, releases nothing, and holds no authority.
import { stageA4ProjectionEnvelopeFixtureMatrix } from "../fixtures/stage-a4-projection-envelope.js";

const STATE_ORDER = ["fresh", "stale", "missing", "unknown", "conflicting"] as const;

const entries = Object.freeze(stageA4ProjectionEnvelopeFixtureMatrix.map((envelope) => {
  const evidence = envelope.evidenceReferences.map((reference) => Object.freeze({
    evidenceRef: String(reference.evidenceRef),
    posture: reference.posture,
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
      bindingComparison: envelope.subject.bindingComparison,
    }),
    source: Object.freeze({
      sourceRef: String(envelope.sourceRef),
      sourceClass: envelope.sourceClass,
      projectionMechanism: envelope.projectionMechanism,
      trustPosture: envelope.trustPosture,
    }),
    scopeRef: String(envelope.sourceScopeRef),
    observation: JSON.parse(JSON.stringify(envelope.observation)) as Record<string, unknown>,
    evidence: Object.freeze(evidence),
    verifiedCount: 0,
  });
}));

export const pondStageDEvidenceRecord = Object.freeze({
  contractVersion: "pond-evidence-view-d-p34" as const,
  kind: "pond-evidence-view-fixture-record" as const,
  source: Object.freeze({
    sourceId: "pond:fixture:stage-a4-projection-envelope-matrix",
    sourceKind: "in_memory_fixture_only" as const,
    envelopeContractVersion: "pond-projection-envelope-a4" as const,
  }),
  stateOrder: Object.freeze([...STATE_ORDER]),
  questions: Object.freeze([
    Object.freeze({ id: "know", title: "What do we know?", plainWords: "The subject and revision this projection describes, and whether the observation is current." }),
    Object.freeze({ id: "origin", title: "Where did it come from?", plainWords: "The fixture source and mechanism that produced the projection." }),
    Object.freeze({ id: "scope", title: "What subject and scope?", plainWords: "The subject it concerns and the source scope the fixture declares for it." }),
    Object.freeze({ id: "verified", title: "What has been verified?", plainWords: "Nothing has been independently verified by this workspace. Evidence is listed as a reference only — that is not a judgment that the evidence is invalid." }),
    Object.freeze({ id: "uncertain", title: "What is uncertain or unavailable?", plainWords: "Anything stale, missing, unknown or in conflict — with no winner chosen." }),
  ]),
  entries,
  law: Object.freeze({
    evidenceReferenceIsVerification: false,
    renderingIsVerification: false,
    liveVerificationPerformed: false,
    evidenceConfersAuthority: false,
  }),
  truthLine:
    "an evidence reference is a pointer, not proof — this workspace independently verified nothing and judges no evidence invalid; nothing was contacted, and showing it grants no authority",
  runtimeActivationPosture: "not_included" as const,
  authority: "none" as const,
});

export default pondStageDEvidenceRecord;
