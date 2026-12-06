export type Lang = "en" | "hi" | "kn";
export type BookingStatus =
  | "DRAFT" | "PAID" | "OFFERING" | "ASSIGNED" | "EN_ROUTE" | "STARTED"
  | "COMPLETED" | "SETTLED" | "CANCELLED" | "DISPUTED" | "REFUNDED";

export interface Point { lat: number; lng: number }
export interface MatcherWeights { skill: number; proximity: number; fairness: number; reliability: number; continuity: number }
export interface CoopParams {
  welfarePct: number; bookingFee: number; quorumPct: number; passPct: number; feePassPct: number;
  votingHours: number; matcherWeights: MatcherWeights; minWeeklyJobs: number;
}
export interface Cooperative { id: string; slug: string; name: string; district: string; wards: string[]; params: CoopParams }
export interface Member {
  id: string; coopId: string; name: string; phone: string; lang: Lang; skills: string[];
  home: Point; ward: string; radiusKm: number; status: "active" | "pending" | "suspended";
  eShramNo?: string; hoursToday: number;
  stats: { jobsWeek: number; earningsWeek: number; rating: number; ratingCount: number; acceptRate: number; completionRate: number };
}
export interface ServiceCategory { key: string; names: Record<Lang, string>; durationMins: number; icon: string }
export interface RateCardEntry { coopId: string; categoryKey: string; price: number; effectiveFrom: string; sourceProposalId?: string }
export interface PriceBreakdown { service: number; welfare: number; fee: number; total: number }
export interface ScoreBreakdown { skill: number; proximity: number; fairness: number; reliability: number; continuity: number }
export interface Booking {
  id: string; coopId: string; customerName: string; categoryKey: string; location: Point; address: string;
  slot: string; status: BookingStatus; price: PriceBreakdown; otp: string;
  assignedMemberId?: string; assignment?: { score: number; breakdown: ScoreBreakdown; rank: number; poolSize: number };
  offers: { memberId: string; rank: number; response: "pending" | "accepted" | "declined" | "expired" }[];
  timeline: { status: BookingStatus; at: string; by: string }[];
  rating?: number;
}
export interface LedgerEntry { id: string; coopId: string; bookingId?: string; account: string; debit: number; credit: number; memo: string; at: string }
export type ProposalType = "RATE_CARD_CHANGE" | "FEE_CHANGE" | "WELFARE_PARAM_CHANGE" | "MATCHER_WEIGHTS" | "ADMIT_MEMBER" | "WELFARE_DISBURSAL" | "FREE_TEXT";
export interface Proposal {
  id: string; coopId: string; type: ProposalType; title: string; body: string; payload: Record<string, unknown>;
  createdBy: string; opensAt: string; closesAt: string;
  status: "open" | "passed" | "failed" | "executed"; votes: { memberId: string; choice: "yes" | "no" | "abstain"; receipt: string }[];
}
export interface AuditEntry { seq: number; coopId: string; action: string; actor: string; payload: unknown; prevHash: string; hash: string; at: string }
