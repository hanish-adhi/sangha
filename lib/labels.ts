/** Plain-English wording used across the UI. */
export const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft", PAID: "Paid", OFFERING: "Finding a worker", ASSIGNED: "Worker confirmed", EN_ROUTE: "On the way", STARTED: "In progress",
  COMPLETED: "Done", SETTLED: "Done & paid", CANCELLED: "Cancelled", DISPUTED: "Problem reported", REFUNDED: "Refunded",
  open: "Voting open", passed: "Approved", executed: "Approved", failed: "Not approved",
  active: "Active", pending: "Waiting for approval", suspended: "Paused",
};
export const PROPOSAL_KIND: Record<string, string> = {
  RATE_CARD_CHANGE: "Price change", FEE_CHANGE: "Booking fee change", WELFARE_PARAM_CHANGE: "Support fund change", MATCHER_WEIGHTS: "Job sharing rules",
  ADMIT_MEMBER: "New worker", WELFARE_DISBURSAL: "Support fund payment", FREE_TEXT: "General decision",
};
/** 0–100, higher means work is shared more evenly (100 = perfectly even). Derived from the Gini coefficient. */
export const fairnessScore = (gini: number) => Math.round((1 - gini) * 100);
export const AUDIT_TEXT: Record<string, string> = {
  COOP_CREATED: "Cooperative set up", PROPOSAL_OPENED: "Vote started", PROPOSAL_EXECUTED: "Vote approved and applied", PROPOSAL_FAILED: "Vote not approved",
  VOTE_CAST: "Worker voted (anonymous)", DIRECT_EDIT_BLOCKED: "Price change without a vote was blocked", MEMBER_ACTIVE: "Worker activated", MEMBER_SUSPENDED: "Worker paused",
};
