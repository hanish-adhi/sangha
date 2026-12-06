"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, currentPrice, coopForLocationWard } from "./store";
import { WARDS } from "./seed";
import { priceBreakdown } from "./booking/pricing";
import { assertTransition } from "./booking/state";
import { rankFair } from "./matching";
import { settlementEntries } from "./ledger";
import { appendAudit } from "./audit";
import { castVote } from "./governance";
import { closeAndExecute } from "./execute";
import type { Booking, BookingStatus, ProposalType } from "./types";

const now = () => new Date().toISOString();
function move(b: Booking, to: BookingStatus, by: string) {
  assertTransition(b.status, to);
  b.status = to; b.timeline.push({ status: to, at: now(), by });
}
function offerNext(b: Booking) {
  const s = db(), coop = s.coops.find((c) => c.id === b.coopId)!;
  const tried = new Set(b.offers.map((o) => o.memberId));
  const ranked = rankFair(s.members.filter((m) => m.coopId === coop.id), { categoryKey: b.categoryKey, location: b.location }, coop.params.matcherWeights, coop.params.minWeeklyJobs);
  const next = ranked.find((r) => !tried.has(r.member.id));
  if (!next) return;
  const rank = ranked.indexOf(next) + 1;
  b.offers.push({ memberId: next.member.id, rank, response: "pending" });
  b.assignment = { score: next.score, breakdown: next.breakdown, rank, poolSize: ranked.length };
}

export async function createBooking(fd: FormData) {
  const s = db();
  const ward = String(fd.get("ward"));
  const categoryKey = String(fd.get("category"));
  const coop = coopForLocationWard(ward);
  const c = WARDS[ward];
  const price = priceBreakdown(currentPrice(s, coop.id, categoryKey), coop.params);
  const b: Booking = {
    id: `bk_${Date.now().toString(36)}`, coopId: coop.id, customerName: String(fd.get("name") || "Guest"), categoryKey,
    location: { lat: c.lat + 0.003, lng: c.lng - 0.002 }, address: `${String(fd.get("address") || "")}, ${ward}`,
    slot: String(fd.get("slot")), status: "DRAFT", price, otp: String(1000 + Math.floor(Math.random() * 9000)), offers: [],
    timeline: [{ status: "DRAFT", at: now(), by: "customer" }],
  };
  s.bookings.unshift(b);
  // Simulated payment (Razorpay test mode slot-in): funds held in escrow
  move(b, "PAID", "payment:test");
  s.ledger.push({ id: `le_pay_${b.id}`, coopId: coop.id, bookingId: b.id, account: "customer_escrow", debit: 0, credit: price.total, memo: "Test UPI payment held", at: now() });
  s.ledger.push({ id: `le_payc_${b.id}`, coopId: coop.id, bookingId: b.id, account: "customer", debit: price.total, credit: 0, memo: "Customer paid", at: now() });
  move(b, "OFFERING", "matcher");
  offerNext(b);
  redirect(`/app/bookings/${b.id}`);
}

export async function respondOffer(bookingId: string, memberId: string, accept: boolean) {
  const s = db(), b = s.bookings.find((x) => x.id === bookingId)!;
  const o = b.offers.find((x) => x.memberId === memberId && x.response === "pending");
  if (!o) throw new Error("No pending offer");
  if (accept) { o.response = "accepted"; b.assignedMemberId = memberId; move(b, "ASSIGNED", memberId); }
  else { o.response = "declined"; offerNext(b); }
  revalidatePath("/", "layout");
}
export async function workerStep(bookingId: string, memberId: string, fd?: FormData) {
  const s = db(), b = s.bookings.find((x) => x.id === bookingId)!;
  if (b.assignedMemberId !== memberId) throw new Error("Not your job");
  if (b.status === "ASSIGNED") move(b, "EN_ROUTE", memberId);
  else if (b.status === "EN_ROUTE") {
    if (String(fd?.get("otp") ?? "") !== b.otp) redirect(`/w?m=${memberId}&wrong=1`);
    move(b, "STARTED", memberId);
  } else if (b.status === "STARTED") {
    move(b, "COMPLETED", memberId);
    move(b, "SETTLED", "ledger");
    s.ledger.push(...settlementEntries(b));
    const m = s.members.find((x) => x.id === memberId)!;
    m.stats.jobsWeek++; m.stats.earningsWeek += b.price.service; m.hoursToday += 1.5;
  }
  revalidatePath("/", "layout");
}
export async function rateBooking(bookingId: string, rating: number) {
  const b = db().bookings.find((x) => x.id === bookingId)!; b.rating = rating;
  revalidatePath("/", "layout");
}

export async function createProposal(fd: FormData) {
  const s = db(), coopId = String(fd.get("coopId")), type = String(fd.get("type")) as ProposalType;
  const coop = s.coops.find((c) => c.id === coopId)!;
  const payload: Record<string, unknown> = {};
  let title = String(fd.get("title") || "");
  if (type === "RATE_CARD_CHANGE") {
    payload.categoryKey = String(fd.get("categoryKey")); payload.price = Number(fd.get("price"));
    const label = String(payload.categoryKey).charAt(0).toUpperCase() + String(payload.categoryKey).slice(1);
    title ||= `Change ${label.toLowerCase()} price from ₹${currentPrice(s, coopId, String(payload.categoryKey))} to ₹${payload.price}`;
  } else if (type === "FEE_CHANGE") { payload.bookingFee = Number(fd.get("amount")); title ||= `Change the booking fee to ₹${payload.bookingFee}`; }
  else if (type === "WELFARE_PARAM_CHANGE") { payload.welfarePct = Number(fd.get("amount")); title ||= `Change the support fund share to ${payload.welfarePct}%`; }
  title ||= String(fd.get("body") || "") || "General decision";
  const p = { id: `pr_${Date.now().toString(36)}`, coopId, type, title, body: String(fd.get("body") || ""), payload,
    createdBy: String(fd.get("createdBy") || "admin"), opensAt: now(), closesAt: new Date(Date.now() + coop.params.votingHours * 36e5).toISOString(),
    status: "open" as const, votes: [] };
  s.proposals.unshift(p);
  appendAudit(s.audit, { coopId, action: "PROPOSAL_OPENED", actor: p.createdBy, payload: { proposalId: p.id, type, payload } });
  revalidatePath("/", "layout");
  redirect(`/coop/${coop.slug}/proposals`);
}
export async function vote(proposalId: string, memberId: string, choice: "yes" | "no" | "abstain") {
  const s = db(), p = s.proposals.find((x) => x.id === proposalId)!;
  const r = castVote(p, memberId, choice);
  appendAudit(s.audit, { coopId: p.coopId, action: "VOTE_CAST", actor: "member:anon", payload: { proposalId, receipt: r } });
  revalidatePath("/", "layout");
}
/** Demo helper: fill remaining votes from members (seeded, ~75% yes) so the quorum moment can be shown live. */
export async function simulateMemberVotes(proposalId: string) {
  const s = db(), p = s.proposals.find((x) => x.id === proposalId)!;
  const voted = new Set(p.votes.map((v) => v.memberId));
  const pool = s.members.filter((m) => m.coopId === p.coopId && m.status === "active" && !voted.has(m.id)).slice(0, 20);
  pool.forEach((m, i) => { try { castVote(p, m.id, i % 4 === 3 ? "no" : "yes"); } catch {} });
  revalidatePath("/", "layout");
}
export async function closeProposal(proposalId: string) {
  const s = db(), p = s.proposals.find((x) => x.id === proposalId)!;
  closeAndExecute(s, p);
  revalidatePath("/", "layout");
}
/** Admins cannot change prices directly — enforced server-side, attempt is logged. */
export async function adminDirectPriceEdit(coopId: string) {
  const s = db();
  appendAudit(s.audit, { coopId, action: "DIRECT_EDIT_BLOCKED", actor: "coop_admin", payload: { reason: "Rate card changes require a passed member proposal" } });
  revalidatePath("/", "layout");
  return { ok: false, error: "Prices can only change after the workers vote for it. Start a vote below instead." };
}
export async function setMemberStatus(memberId: string, status: "active" | "suspended") {
  const s = db(), m = s.members.find((x) => x.id === memberId)!;
  m.status = status;
  appendAudit(s.audit, { coopId: m.coopId, action: `MEMBER_${status.toUpperCase()}`, actor: "coop_admin", payload: { memberId } });
  revalidatePath("/", "layout");
}
