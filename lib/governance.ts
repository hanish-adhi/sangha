import { createHash } from "crypto";
import type { CoopParams, Proposal } from "./types";
export function receipt(proposalId: string, memberId: string, salt: string) {
  return createHash("sha256").update(`${proposalId}:${memberId}:${salt}`).digest("hex").slice(0, 16);
}
export function castVote(p: Proposal, memberId: string, choice: "yes" | "no" | "abstain", now = new Date()) {
  if (p.status !== "open") throw new Error("Proposal is not open");
  if (now > new Date(p.closesAt)) throw new Error("Voting window closed");
  if (p.votes.some((v) => v.memberId === memberId)) throw new Error("Member has already voted (one member, one vote)");
  const r = receipt(p.id, memberId, now.toISOString());
  p.votes.push({ memberId, choice, receipt: r });
  return r;
}
export function tally(p: Proposal, eligibleVoters: number, params: CoopParams) {
  const yes = p.votes.filter((v) => v.choice === "yes").length;
  const no = p.votes.filter((v) => v.choice === "no").length;
  const abstain = p.votes.length - yes - no;
  const turnout = eligibleVoters ? p.votes.length / eligibleVoters : 0;
  const quorumMet = turnout * 100 >= params.quorumPct;
  const threshold = p.type === "FEE_CHANGE" || p.type === "WELFARE_PARAM_CHANGE" ? params.feePassPct : params.passPct;
  const yesShare = yes + no ? (yes / (yes + no)) * 100 : 0;
  return { yes, no, abstain, turnout, quorumMet, threshold, yesShare, passes: quorumMet && yesShare > threshold - 1e-9 && yes > no };
}
