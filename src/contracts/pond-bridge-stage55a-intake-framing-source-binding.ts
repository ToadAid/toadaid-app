// H2-C1 exact source binding to the merged, qualified Bridge checkpoint that
// carries the Stage 55A intake-framing channel contract (historical framing)
// and its Stage 55A-R1 canonical reconciliation record (ADR-0001 D1-D4).
// This identifies committed source data by commit and blob. It is a source
// binding, not runtime identity proof: it launches nothing, opens no intake,
// hosts no delivery state and confers no authority.

export type PondH2C1ChannelClass =
  | "trusted_runtime_configuration"
  | "operator_task_input"
  | "conversation_context"
  | "retrieved_evidence"
  | "canonical_memory"
  | "provider_output"
  | "authority_decisions";

export type PondH2C1FailClosedOutcome =
  | "unsupported_trusted_framing"
  | "unknown_channel_precedence"
  | "provider_incompatible"
  | "insufficient_evidence";

export interface PondH2C1ChannelRow {
  readonly channelId: PondH2C1ChannelClass;
  readonly writers: readonly string[];
  readonly readers: readonly string[];
  readonly precedenceVerification:
    | "requires_production_receiver_contract_and_verified_precedence"
    | "not_applicable";
  readonly whenPrecedenceUnknownOrContradictory: PondH2C1FailClosedOutcome;
  readonly channelAuthority: "not_established_by_producer";
  readonly grantsAuthority: false;
}

export interface PondH2C1Responsibility {
  readonly decisionId: "D1" | "D2" | "D3" | "D4";
  readonly assignedResponsibility: string;
  readonly bridgePosture: string;
  // Exact source meaning: the R1 record says implemented_by_this_reconciliation
  // is false. That is not an ecosystem-wide absence claim; runtime
  // implementation is simply not established by this projection.
  readonly implementedByThisReconciliation: false;
  readonly runtimeImplementation: "not_established_here";
  readonly existingGroundwork: "stage_55a_declared_channel_map" | null;
}

export interface PondBridgeStage55AIntakeFramingSourceBindingFixture {
  readonly contractVersion: "pond-bridge-stage55a-intake-framing-source-binding-h2-c1";
  readonly sourceIdentity: {
    readonly repositoryOwner: "ToadAid";
    readonly repositoryName: "mirror-desktop-bridge";
    readonly branch: "main";
    readonly commit: "a7e3e4d7ded84c8766203103a49af9331ba0c919";
    readonly tree: "e9a7d73e05ed84ea96dc52f300e6065a4f35a618";
    readonly bindingPosture: "exact_merged_qualified_source_commit_binding";
    readonly runtimeIdentityProof: false;
  };
  readonly framingSource: {
    readonly modulePath: "src/stage55AGovernedAgentIntakeFramingChannelContract.ts";
    readonly blob: "4b81e398d8923a11cbe84d6de7f98a85efe48a0a";
    readonly schemaVersion: "stage55a.governed_agent_intake_framing_channel.v1";
    readonly role: "historical_stage_55a_framing_contract";
  };
  readonly reconciliationSource: {
    readonly modulePath: "src/stage55ACanonReconciliation.ts";
    readonly blob: "9bc818b40cca06bd2281e650fe7fd52502de88bf";
    readonly schemaVersion: "stage55a_r1.canon_reconciliation.v1";
    readonly role: "stage_55a_r1_canonical_reconciliation_record";
  };
  readonly lawBasis: {
    readonly repository: "ToadAid/toadaid-architecture";
    readonly historicalCommit: "53de8698a6da1c14da752b637b825ca80ebd9d0f";
    readonly historicalPosture: "preserved_not_rewritten";
    readonly reconciledCommit: "e5120b2e0c982a527abcdc33b1c4f7db16f066d8";
    readonly reconciledAdr: "adr/0001-trusted-connection-provider-assignment.md";
  };
  readonly channelClasses: readonly PondH2C1ChannelClass[];
  readonly orderingPosture: "declared_channel_ordering_only";
  readonly verifiedRuntimePrecedence: "not_verified";
  readonly channelMap: readonly PondH2C1ChannelRow[];
  readonly failClosedOutcomes: readonly PondH2C1FailClosedOutcome[];
  readonly responsibilities: readonly PondH2C1Responsibility[];
  readonly deliveryState: {
    readonly historicalPosture: "unassigned_by_canonical_messaging_contract";
    readonly assignedRuntimeResponsibility: "bridge";
    readonly semanticOwner: "canonical_messaging_contract";
    readonly deliveryRuntimeImplemented: false;
  };
  readonly producerDeclarationRule: "producer_declarations_are_not_established_authority_receiver_must_independently_prove";
  readonly intakeRuntime: "no_intake_runtime_in_this_projection";
  readonly identityBinding: "not_established";
  readonly activation: "NOT_INCLUDED";
  readonly authority: "none";
}

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2)
    ? true
    : false;
type Assert<T extends true> = T;

type F = PondBridgeStage55AIntakeFramingSourceBindingFixture;
export type PondH2C1Invariant_ExactBridgeCommit = Assert<
  Equal<F["sourceIdentity"]["commit"], "a7e3e4d7ded84c8766203103a49af9331ba0c919">
>;
export type PondH2C1Invariant_NotRuntimeIdentity = Assert<
  Equal<F["sourceIdentity"]["runtimeIdentityProof"], false>
>;
export type PondH2C1Invariant_PrecedenceNotVerified = Assert<
  Equal<F["verifiedRuntimePrecedence"], "not_verified">
>;
export type PondH2C1Invariant_ReconciliationImplementsNothing = Assert<
  Equal<PondH2C1Responsibility["implementedByThisReconciliation"], false>
>;
export type PondH2C1Invariant_RuntimeNotEstablishedHere = Assert<
  Equal<PondH2C1Responsibility["runtimeImplementation"], "not_established_here">
>;
export type PondH2C1Invariant_NoProducerAuthority = Assert<
  Equal<PondH2C1ChannelRow["channelAuthority"], "not_established_by_producer">
>;
export type PondH2C1Invariant_NoAuthority = Assert<Equal<F["authority"], "none">>;
export type PondH2C1Invariant_NotActivated = Assert<Equal<F["activation"], "NOT_INCLUDED">>;
