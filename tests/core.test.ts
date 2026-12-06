import { describe, it, expect } from "vitest";
import { priceBreakdown } from "../lib/booking/pricing";
import { canTransition, assertTransition } from "../lib/booking/state";
import { settlementEntries, isBalanced, balance } from "../lib/ledger";
import { appendAudit, verifyChain } from "../lib/audit";
import { gini, rankFair } from "../lib/matching";
import { castVote, tally } from "../lib/governance";
import { defaultParams, seedMembers } from "../lib/seed";
import { runSimulation } from "../lib/sim";
import type { Booking, Proposal, AuditEntry } from "../lib/types";

describe("pricing", () => {
  it("worker gets 100% of service price, extras on top", () => {
    const p = priceBreakdown(400, { welfarePct: 3, bookingFee: 15 });
    expect(p).toEqual({ service: 400, welfare: 12, fee: 15, total: 427 });
  });
});
describe("state machine", () => {
  it("rejects illegal moves", () => {
    expect(canTransition("PAID", "OFFERING")).toBe(true);
    expect(() => assertTransition("PAID", "COMPLETED")).toThrow();
    expect(() => assertTransition("SETTLED", "STARTED")).toThrow();
  });
});
describe("ledger", () => {
  it("settlement is balanced and pays worker the full price", () => {
    const b = { id: "b1", coopId: "c", assignedMemberId: "m1", price: priceBreakdown(500, { welfarePct: 3, bookingFee: 15 }) } as Booking;
    const e = settlementEntries(b);
    expect(isBalanced(e)).toBe(true);
    expect(balance(e, "worker:m1")).toBe(500);
    expect(balance(e, "welfare")).toBe(15);
  });
});
describe("audit chain", () => {
  it("detects tampering", () => {
    const c: AuditEntry[] = [];
    appendAudit(c, { coopId: "c", action: "A", actor: "x", payload: { v: 1 } });
    appendAudit(c, { coopId: "c", action: "B", actor: "x", payload: { v: 2 } });
    expect(verifyChain(c).ok).toBe(true);
    (c[0].payload as { v: number }).v = 99;
    expect(verifyChain(c)).toEqual({ ok: false, brokenAt: 0 });
  });
});
describe("matching", () => {
  it("gini of equal list is 0", () => { expect(gini([2, 2, 2])).toBe(0); });
  it("ranks only eligible members, with breakdown", () => {
    const ms = seedMembers(60).filter((m) => m.coopId === "coop_blr_south");
    const r = rankFair(ms, { categoryKey: "plumbing", location: { lat: 12.925, lng: 77.5838 } }, defaultParams().matcherWeights);
    r.forEach((x) => expect(x.member.skills).toContain("plumbing"));
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
  });
  it("fair matcher beats nearest baseline on Gini", () => {
    const [near, fair] = runSimulation(400, 120);
    expect(fair.gini).toBeLessThan(near.gini);
    expect(fair.zeroJobPct).toBeLessThanOrEqual(near.zeroJobPct);
  });
});
describe("governance", () => {
  const mk = (): Proposal => ({ id: "p", coopId: "c", type: "RATE_CARD_CHANGE", title: "", body: "", payload: {}, createdBy: "x",
    opensAt: new Date(Date.now() - 1000).toISOString(), closesAt: new Date(Date.now() + 1e6).toISOString(), status: "open", votes: [] });
  it("one member one vote", () => {
    const p = mk(); castVote(p, "m1", "yes");
    expect(() => castVote(p, "m1", "no")).toThrow();
  });
  it("needs quorum and majority; fee changes need 2/3", () => {
    const params = defaultParams();
    const p = mk(); ["a", "b", "c"].forEach((m) => castVote(p, m, "yes")); castVote(p, "d", "no");
    expect(tally(p, 100, params).passes).toBe(false); // 4% turnout < 30% quorum
    expect(tally(p, 10, params).passes).toBe(true);
    const f = { ...mk(), type: "FEE_CHANGE" as const }; ["a", "b"].forEach((m) => castVote(f, m, "yes")); ["c", "d"].forEach((m) => castVote(f, m, "no"));
    castVote(f, "e", "yes");
    expect(tally(f, 10, params).passes).toBe(false); // 60% < 66.67%
  });
});
