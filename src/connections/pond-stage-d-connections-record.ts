// Stage D-P36: the Connections view record — ONE bounded presentation-only
// composition projection, derived at build time from qualified fixtures reused
// unchanged: the D-P25 front-face projections, the D-P32 docking briefs and the
// D-P20 transport-policy matrix. It names no new connection state, creates no
// connection contract and holds no authority. Provider-neutral: the provider
// boundary is described by responsibility, never by a hardcoded host.
import { stageDP25GenericAgentProjections } from "../fixtures/stage-d-p25-generic-agent-front-face.js";
import { stageDP32AgentDockingBriefs } from "../fixtures/stage-d-p32-agent-docking-lane.js";
import { stageDP20TransportPolicyMatrix } from "../fixtures/stage-d-p20-pond-transport.js";
import { POND_STAGE_DP32_SEQUENCE_STEPS } from "../contracts/pond-agent-docking-lane.js";
import { h2C1BridgeStage55AIntakeFraming as c1 } from "../fixtures/h2-c1-bridge-stage55a-intake-framing.js";

// Plain words for the frozen D-P32 six-step canonical sequence (vocabulary
// reused, not widened): what evidence would legitimately satisfy each step. It is
// the remote/community docking reference, not a ceremony every agent profile
// necessarily requires. Steps 1-4 are connection/admission prerequisites;
// steps 5-6 are separate capability authorization, never a prerequisite merely
// to establish a connection.
const STEP_WORDS: Record<string, { title: string; phase: string; wouldSatisfy: string }> = {
  external_identity_evidence: { title: "External identity evidence", phase: "connection_and_admission", wouldSatisfy: "Identity evidence presented by the agent through a conforming provider, e.g. an A2A agent card or deployment identity." },
  evidence_verification: { title: "Evidence verification", phase: "connection_and_admission", wouldSatisfy: "A verification result for that evidence — declared evidence is not verified evidence." },
  local_agentid_and_binding_decision: { title: "Local AgentId and binding", phase: "connection_and_admission", wouldSatisfy: "A local AgentId and binding decision recorded by the governing owner, not by this view." },
  explicit_scope_relationship: { title: "Explicit scope relationship", phase: "connection_and_admission", wouldSatisfy: "A human-sovereign admission record in the requested scope." },
  capability_eligibility: { title: "Capability eligibility (separate)", phase: "separate_capability_authorization", wouldSatisfy: "Separate from connection and admission: an eligibility assessment of declared capabilities — declared is not granted." },
  separate_current_capability_authorization: { title: "Current capability authorization (separate)", phase: "separate_capability_authorization", wouldSatisfy: "Separate from connection and admission: a current Grant through the bounded-consequence sequence, needed only to use a capability — not to establish a connection. Admission is not a Grant." },
};

const POSTURE = (connectionState: string | null, admissionState: string) =>
  admissionState === "active" ? "admitted_fixture" :
  connectionState === "fixture_discovered" || connectionState === null ? "declared_only" :
  "awaiting_admission";

const ids = [...new Set([
  ...stageDP25GenericAgentProjections.map((p) => p.agentId),
  ...stageDP32AgentDockingBriefs.map((b) => b.agentId),
])];

const connections = Object.freeze(ids.map((agentId) => {
  const face = stageDP25GenericAgentProjections.find((p) => p.agentId === agentId) ?? null;
  const brief = stageDP32AgentDockingBriefs.find((b) => b.agentId === agentId) ?? null;
  const admissionState = String(face?.admissionState ?? brief?.admissionState);
  const connectionState = face ? String(face.connectionState) : null;
  const evidence = (brief?.presentedEvidence ?? []).map((e) => Object.freeze({
    evidenceClass: String(e.evidenceClass), verificationBasis: String(e.verificationBasis),
  }));
  return Object.freeze({
    agentId,
    displayName: String(face?.displayName ?? brief?.displayName),
    profile: String(face?.profile ?? brief?.profile),
    connectionType: face && brief ? "front_face_and_docking_request" : face ? "front_face" : "docking_request",
    sources: Object.freeze([...(face ? ["D-P25"] : []), ...(brief ? ["D-P32"] : [])]),
    declared: Object.freeze({
      connectionState,
      capabilityRefs: Object.freeze([...(face?.declaredCapabilityRefs ?? brief?.declaredCapabilityRefs ?? [])].map(String)),
      requestedScopeRef: brief ? String(brief.requestedScopeRelationshipRef) : null,
    }),
    established: false,
    posture: POSTURE(connectionState, admissionState),
    identity: Object.freeze({
      descriptorPresent: face !== null,
      presentedEvidence: Object.freeze(evidence),
      verified: false,
    }),
    admissionState,
    outstandingSteps: Object.freeze(POND_STAGE_DP32_SEQUENCE_STEPS.map(String)),
    unavailableBecause: Object.freeze([
      "no conforming connection-provider projection is available to this workspace — this is fixture data only",
      ...(evidence.length === 0 ? ["no identity evidence has been presented"] : ["presented identity evidence is declared, not verified"]),
      `admission is ${admissionState.replaceAll("_", " ")} in this fixture — no admission decision is established by this projection`,
    ]),
  });
}));

const transportStates = stageDP20TransportPolicyMatrix.map((e) => String(e.assessment.transportPolicyState));

export const pondStageDConnectionsRecord = Object.freeze({
  contractVersion: "pond-connections-view-d-p36" as const,
  kind: "pond-connections-view-composition-projection" as const,
  source: Object.freeze({
    sourceId: "pond:fixture:stage-d-p25-p32-p20-connection-composition",
    sourceKind: "in_memory_fixture_only" as const,
    providerBoundaryPosture: "provider_neutral_no_transport_or_intake_interface_in_pond" as const,
    contractVersions: Object.freeze([
      "pond-generic-agent-front-face-d-p25",
      "pond-agent-docking-lane-d-p32",
      "pond-transport-policy-decision-d-p20",
      "pond-bridge-stage55a-intake-framing-source-binding-h2-c1",
    ]),
  }),
  postures: Object.freeze([
    Object.freeze({ id: "declared_only", title: "Declared only", plainWords: "Seen as a declaration or discovery — nothing about it is established." }),
    Object.freeze({ id: "awaiting_admission", title: "Awaiting admission", plainWords: "A descriptor is present, but no admission decision is established by this projection." }),
    Object.freeze({ id: "admitted_fixture", title: "Admitted (fixture)", plainWords: "A fixture admission state only — admission is still not a Grant." }),
  ]),
  stepsReference: "D-P32 remote/community docking reference — not every agent profile necessarily requires the same admission ceremony",
  steps: Object.freeze(POND_STAGE_DP32_SEQUENCE_STEPS.map((id) => Object.freeze({ id: String(id), ...STEP_WORDS[id] }))),
  connections,
  transport: Object.freeze({
    source: "D-P20",
    policies: transportStates.length,
    recorded: transportStates.filter((s) => s === "transport_policy_recorded_session_scoped_no_external_transport").length,
    refused: transportStates.filter((s) => s !== "transport_policy_recorded_session_scoped_no_external_transport").length,
    plainWords: "Fixture transport policies, recorded in-process only — no external transport exists and a recorded policy confers no authority.",
  }),
  provider: Object.freeze({
    posture: "no_projection_available_to_this_workspace" as const,
    plainWords: "No conforming connection-provider projection is available to this workspace — not a claim that no provider exists elsewhere. The boundary is assigned outside this app (ADR-0001); ToadAid App stays provider-neutral.",
    outstanding: Object.freeze([
      "Verify channel precedence at runtime — a channel ordering is declared, precedence is not verified",
      "Hold an admission-first intake boundary for admitted senders only",
      "Own the delivery-state runtime",
      "Feed host-identified projections through the existing exact-shape seams (L3-P1)",
    ]),
  }),
  // H2-C1: the declared intake-framing posture, transcribed from one exact,
  // commit-pinned source binding (C1 fixture). Repository identity stays in
  // provenance only; the view remains provider-neutral. Declared ordering is
  // never presented as verified precedence, and an assigned responsibility is
  // presented separately from runtime implementation, which is not established
  // here (exact source meaning: implemented_by_this_reconciliation false).
  intakeFraming: Object.freeze({
    contractVersion: "pond-connections-intake-framing-h2-c1" as const,
    statusLine: "Intake framing: declared · no intake runtime · no delivery state · activation NOT_INCLUDED",
    sourceBinding: Object.freeze({
      commit: c1.sourceIdentity.commit,
      framingBlob: c1.framingSource.blob,
      reconciliationBlob: c1.reconciliationSource.blob,
      framingSchema: c1.framingSource.schemaVersion,
      reconciliationSchema: c1.reconciliationSource.schemaVersion,
      posture: "source_binding_not_runtime_identity_proof" as const,
    }),
    lawBasis: Object.freeze({
      historicalCommit: c1.lawBasis.historicalCommit,
      historicalPosture: c1.lawBasis.historicalPosture,
      reconciledCommit: c1.lawBasis.reconciledCommit,
      reconciledAdr: c1.lawBasis.reconciledAdr,
    }),
    ordering: Object.freeze({
      declared: Object.freeze(c1.channelClasses.map(String)),
      posture: c1.orderingPosture,
      verifiedRuntimePrecedence: c1.verifiedRuntimePrecedence,
      plainWords: "A channel ordering is declared by the producer. Runtime precedence is not verified by this projection.",
    }),
    channels: Object.freeze(c1.channelMap.map((row) => Object.freeze({
      id: row.channelId,
      writers: Object.freeze(row.writers.map(String)),
      readers: Object.freeze(row.readers.map(String)),
      precedence: row.precedenceVerification === "not_applicable" ? "not_applicable" : "requires_verified_precedence_not_verified",
      whenUnknown: row.whenPrecedenceUnknownOrContradictory,
      channelAuthority: row.channelAuthority,
    }))),
    failClosedOutcomes: Object.freeze(c1.failClosedOutcomes.map(String)),
    responsibilities: Object.freeze(c1.responsibilities.map((d) => Object.freeze({
      decisionId: d.decisionId,
      assigned: d.bridgePosture,
      implementedByThisReconciliation: d.implementedByThisReconciliation,
      runtimeImplementation: d.runtimeImplementation,
      groundwork: d.existingGroundwork,
    }))),
    deliveryState: Object.freeze({
      assignedRuntimeResponsibility: "assigned_runtime_not_established_here" as const,
      semanticOwner: c1.deliveryState.semanticOwner,
      runtimeImplementation: "not_established_here" as const,
      implementedPerR1Record: c1.deliveryState.deliveryRuntimeImplemented,
    }),
    producerRule: c1.producerDeclarationRule,
    intakeRuntime: c1.intakeRuntime,
    identityBinding: c1.identityBinding,
    activation: c1.activation,
    authority: c1.authority,
  }),
  distinctions: Object.freeze([
    "Descriptor ≠ identity proof",
    "Reachability ≠ admission",
    "Admission ≠ Grant",
    "Transport ≠ authority",
    "Receipt ≠ proof of delivery",
    "Declared ordering ≠ verified precedence",
    "Assigned responsibility ≠ established runtime implementation",
  ]),
  law: Object.freeze({
    connectionIsEstablished: false,
    compositionIsConnectionContract: false,
    providerIsHardcoded: false,
    renderingConfersAuthority: false,
  }),
  truthLine:
    "fixture connections only — nothing here is connected, discovered, admitted or granted; every card composes committed fixture projections and names what evidence would be needed",
  runtimeActivationPosture: "not_included" as const,
  authority: "none" as const,
});

export default pondStageDConnectionsRecord;
