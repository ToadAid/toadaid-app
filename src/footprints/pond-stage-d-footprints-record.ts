// Stage D-P35: the Footprints view record — a frontend-only consequence history
// derived at build time from the qualified Stage D-P17..D-P20 fixture matrices
// (delivery candidates, dispatch decisions, transport policies, receipts and
// inbound remote-message claims), reused unchanged. Each footprint is placed in
// exactly one plain lane: proposed, refused, observed, recorded or occurred.
// These are fixture assessments, never real user activity. This is not an
// audit ledger, event store or history authority; it holds no authority.
import { stageDP17DecisionMatrix } from "../fixtures/stage-d-p17-pond-delivery.js";
import { stageDP18DispatchMatrix } from "../fixtures/stage-d-p18-pond-dispatch.js";
import { stageDP19ReceiptMatrix } from "../fixtures/stage-d-p19-pond-receipts.js";
import {
  stageDP20RemoteMessageMatrix,
  stageDP20TransportPolicyMatrix,
} from "../fixtures/stage-d-p20-pond-transport.js";

const LANES = ["proposed", "refused", "observed", "recorded", "occurred"] as const;
const STAGES = ["proposal", "dispatch", "transport", "receipt", "inbound"] as const;
type Lane = (typeof LANES)[number];
type Stage = (typeof STAGES)[number];

const POSITIVE: Record<Stage, { state: string; lane: Lane } | null> = {
  proposal: { state: "delivery_candidate_prepared_session_scoped_no_dispatch", lane: "proposed" },
  dispatch: { state: "dispatch_performed_session_scoped_in_process_no_receipt", lane: "occurred" },
  transport: { state: "transport_policy_recorded_session_scoped_no_external_transport", lane: "recorded" },
  receipt: { state: "receipt_recorded_session_scoped_historical_evidence", lane: "recorded" },
  inbound: null,
};

const footprint = (stage: Stage, source: string, label: string, state: string, reason: string) => {
  const positive = POSITIVE[stage];
  const lane: Lane = positive && state === positive.state
    ? positive.lane
    : stage === "inbound" ? "observed" : "refused";
  return Object.freeze({
    ref: label,
    stage,
    lane,
    confined: label.includes("confined"),
    state,
    reason,
    source,
  });
};

const footprints = Object.freeze([
  ...stageDP17DecisionMatrix.map((e) => footprint("proposal", "D-P17", e.fixtureLabel, e.assessment.deliveryCandidateState, e.assessment.reason)),
  ...stageDP18DispatchMatrix.map((e) => footprint("dispatch", "D-P18", e.fixtureLabel, e.assessment.dispatchState, e.assessment.reason)),
  ...stageDP20TransportPolicyMatrix.map((e) => footprint("transport", "D-P20", e.fixtureLabel, e.assessment.transportPolicyState, e.assessment.reason)),
  ...stageDP19ReceiptMatrix.map((e) => footprint("receipt", "D-P19", e.fixtureLabel, e.assessment.receiptState, e.assessment.reason)),
  ...stageDP20RemoteMessageMatrix.map((e) => footprint("inbound", "D-P20", e.fixtureLabel, e.assessment.intakeState, e.assessment.reason)),
].map((f) => ({ ...f, reason: String(f.reason), state: String(f.state) })).map(Object.freeze));

export const pondStageDFootprintsRecord = Object.freeze({
  contractVersion: "pond-footprints-view-d-p35" as const,
  kind: "pond-footprints-view-fixture-record" as const,
  source: Object.freeze({
    sourceId: "pond:fixture:stage-d-p17-p20-consequence-matrices",
    sourceKind: "in_memory_fixture_only" as const,
    contractVersions: Object.freeze([
      "pond-delivery-candidate-decision-d-p17",
      "pond-dispatch-decision-d-p18",
      "pond-delivery-receipt-d-p19",
      "pond-transport-policy-decision-d-p20",
      "pond-remote-message-refusal-d-p20",
    ]),
  }),
  lanes: Object.freeze([
    Object.freeze({ id: "proposed", title: "Proposed", plainWords: "Put forward and prepared as a candidate — never sent." }),
    Object.freeze({ id: "refused", title: "Refused", plainWords: "Turned away by a governing check; the recorded reason is shown as written." }),
    Object.freeze({ id: "observed", title: "Observed", plainWords: "Arrived as an outside claim and was seen at intake — never admitted." }),
    Object.freeze({ id: "recorded", title: "Recorded", plainWords: "Written as a fixture record (transport policy or receipt) — historical fixture evidence, not proof of delivery." }),
    Object.freeze({ id: "occurred", title: "Occurred", plainWords: "Performed in-process inside the fixture boundary, session-scoped — nothing left this workspace." }),
  ]),
  stageOrder: Object.freeze([...STAGES]),
  footprints,
  law: Object.freeze({
    fixtureIsUserActivity: false,
    footprintsAreAuditLedger: false,
    recordedReceiptIsDeliveryProof: false,
    renderingConfersAuthority: false,
  }),
  truthLine:
    "fixture footprints, not user activity — each entry is a deterministic assessment of a committed fixture; nothing was sent, delivered or received, and a recorded fixture receipt is not proof of delivery",
  runtimeActivationPosture: "not_included" as const,
  authority: "none" as const,
});

export default pondStageDFootprintsRecord;
