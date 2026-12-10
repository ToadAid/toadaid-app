import type { PondBridgeStage55AIntakeFramingSourceBindingFixture } from "../contracts/pond-bridge-stage55a-intake-framing-source-binding.js";

// Transcribed verbatim from the pinned Bridge sources (see sourceIdentity).
// The writer/reader labels, outcomes and D1-D4 postures are the producer's own
// declarations: they establish no authority in Pond.
const NOT_ESTABLISHED = "not_established_by_producer" as const;
const VERIFIED = "requires_production_receiver_contract_and_verified_precedence" as const;

export const h2C1BridgeStage55AIntakeFraming = {
  contractVersion: "pond-bridge-stage55a-intake-framing-source-binding-h2-c1",
  sourceIdentity: {
    repositoryOwner: "ToadAid",
    repositoryName: "mirror-desktop-bridge",
    branch: "main",
    commit: "a7e3e4d7ded84c8766203103a49af9331ba0c919",
    tree: "e9a7d73e05ed84ea96dc52f300e6065a4f35a618",
    bindingPosture: "exact_merged_qualified_source_commit_binding",
    runtimeIdentityProof: false,
  },
  framingSource: {
    modulePath: "src/stage55AGovernedAgentIntakeFramingChannelContract.ts",
    blob: "4b81e398d8923a11cbe84d6de7f98a85efe48a0a",
    schemaVersion: "stage55a.governed_agent_intake_framing_channel.v1",
    role: "historical_stage_55a_framing_contract",
  },
  reconciliationSource: {
    modulePath: "src/stage55ACanonReconciliation.ts",
    blob: "9bc818b40cca06bd2281e650fe7fd52502de88bf",
    schemaVersion: "stage55a_r1.canon_reconciliation.v1",
    role: "stage_55a_r1_canonical_reconciliation_record",
  },
  lawBasis: {
    repository: "ToadAid/toadaid-architecture",
    historicalCommit: "53de8698a6da1c14da752b637b825ca80ebd9d0f",
    historicalPosture: "preserved_not_rewritten",
    reconciledCommit: "e5120b2e0c982a527abcdc33b1c4f7db16f066d8",
    reconciledAdr: "adr/0001-trusted-connection-provider-assignment.md",
  },
  channelClasses: [
    "trusted_runtime_configuration",
    "operator_task_input",
    "conversation_context",
    "retrieved_evidence",
    "canonical_memory",
    "provider_output",
    "authority_decisions",
  ],
  orderingPosture: "declared_channel_ordering_only",
  verifiedRuntimePrecedence: "not_verified",
  channelMap: [
    { channelId: "trusted_runtime_configuration", writers: ["bridge_trusted_local_runtime_configuration_path"], readers: ["bridge_runtime", "pond_front_face"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "operator_task_input", writers: ["human_operator_via_human_facing_client"], readers: ["bridge_request_edge", "reasoning_client"], precedenceVerification: "not_applicable", whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "conversation_context", writers: ["admitted_participants_via_governed_conversation_runtime"], readers: ["conversation_runtime", "operator_display", "receiver_evaluation"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "retrieved_evidence", writers: ["bridge_bounded_evidence_adapters", "remote_peers"], readers: ["specialists", "verifiers", "request_edge"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "canonical_memory", writers: ["scope_governed_continuity_mechanisms"], readers: ["living_agent_continuity_subject", "admitted_readers"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "provider_output", writers: ["reasoning_providers", "admitted_specialists"], readers: ["request_edge", "humans", "other_admitted_agents"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "provider_incompatible", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
    { channelId: "authority_decisions", writers: ["canonical_governance_path", "authorized_governance_surface"], readers: ["mirror_core", "bridge_enforcement_projection", "bounded_consequence_host"], precedenceVerification: VERIFIED, whenPrecedenceUnknownOrContradictory: "unknown_channel_precedence", channelAuthority: NOT_ESTABLISHED, grantsAuthority: false },
  ],
  failClosedOutcomes: [
    "unsupported_trusted_framing",
    "unknown_channel_precedence",
    "provider_incompatible",
    "insufficient_evidence",
  ],
  responsibilities: [
    { decisionId: "D1", assignedResponsibility: "bridge_hosts_the_assigned_provider_boundary_and_checks_admission_records_it_does_not_issue_them", bridgePosture: "admission_record_checker_not_issuer", implementedByThisReconciliation: false, runtimeImplementation: "not_established_here", existingGroundwork: null },
    { decisionId: "D2", assignedResponsibility: "delivery_state_runtime_responsibility_belongs_to_bridge_semantic_ownership_remains_with_the_messaging_contract_assignment_does_not_establish_implementation", bridgePosture: "delivery_state_runtime_responsibility_assigned_not_implemented", implementedByThisReconciliation: false, runtimeImplementation: "not_established_here", existingGroundwork: null },
    { decisionId: "D3", assignedResponsibility: "local_stdio_mcp_is_the_assigned_first_slice_transport_a2a_remains_deferred", bridgePosture: "existing_stage_52b_p1_stdio_only_transport_law_preserved_no_new_transport_class", implementedByThisReconciliation: false, runtimeImplementation: "not_established_here", existingGroundwork: null },
    { decisionId: "D4", assignedResponsibility: "bridge_authors_the_conforming_trusted_channel_map", bridgePosture: "stage_55a_channel_map_is_the_bridge_authored_trusted_channel_map_reconciled_to_adr_0001", implementedByThisReconciliation: false, runtimeImplementation: "not_established_here", existingGroundwork: "stage_55a_declared_channel_map" },
  ],
  deliveryState: {
    historicalPosture: "unassigned_by_canonical_messaging_contract",
    assignedRuntimeResponsibility: "bridge",
    semanticOwner: "canonical_messaging_contract",
    deliveryRuntimeImplemented: false,
  },
  producerDeclarationRule: "producer_declarations_are_not_established_authority_receiver_must_independently_prove",
  intakeRuntime: "no_intake_runtime_in_this_projection",
  identityBinding: "not_established",
  activation: "NOT_INCLUDED",
  authority: "none",
} as const satisfies PondBridgeStage55AIntakeFramingSourceBindingFixture;
