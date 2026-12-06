import type { AuditEntry, Booking, Cooperative, LedgerEntry, Member, Proposal, RateCardEntry } from "./types";
import { COOPS, CATEGORIES, WARDS, rng, seedMembers, seedRateCards } from "./seed";
import { rankFair, rankNearest } from "./matching";
import { priceBreakdown } from "./booking/pricing";
import { settlementEntries } from "./ledger";
import { appendAudit } from "./audit";

/**
 * In-memory demo store (survives hot reloads via globalThis).
 * Swap for Mongoose models in lib/db.ts when MONGODB_URI is configured.
 */
export interface Store {
  coops: Cooperative[]; members: Member[]; rateCards: RateCardEntry[]; bookings: Booking[];
  ledger: LedgerEntry[]; proposals: Proposal[]; audit: AuditEntry[];
  history: { categoryKey: string; ward: string; day: number; hour: number; at: string }[];
}
const g = globalThis as unknown as { __sangha?: Store };
export function db(): Store { return (g.__sangha ??= build()); }
export function resetStore() { g.__sangha = build(); }

function build(): Store {
  const s: Store = { coops: structuredClone(COOPS), members: seedMembers(), rateCards: seedRateCards(), bookings: [], ledger: [], proposals: [], audit: [], history: [] };
  const r = rng(99);
  const now = Date.now();
  // Historical bookings (last 28 days) for forecast + fairness stats; last 7 days matched with fair matcher.
  const wards = Object.keys(WARDS);
  for (let i = 0; i < 2000; i++) {
    const daysAgo = Math.floor(r() * 28);
    const hourW = [8, 9, 10, 10, 11, 12, 16, 17, 18, 18, 19][Math.floor(r() * 11)];
    const at = new Date(now - daysAgo * 864e5);
    at.setHours(hourW, 0, 0, 0);
    const cat = CATEGORIES[Math.floor(Math.pow(r(), 1.3) * CATEGORIES.length)].key;
    const weekendBoost = [0, 6].includes(at.getDay()) && (cat === "cleaning" || cat === "cooking");
    if (!weekendBoost && r() < 0.15) continue;
    const ward = wards[Math.floor(r() * wards.length)];
    s.history.push({ categoryKey: cat, ward, day: at.getDay(), hour: hourW, at: at.toISOString() });
  }
  for (const h of s.history.filter((h) => now - +new Date(h.at) < 7 * 864e5)) {
    const coop = s.coops.find((c) => c.wards.includes(h.ward))!;
    const pool = s.members.filter((m) => m.coopId === coop.id);
    const loc = { lat: WARDS[h.ward].lat + (r() - 0.5) * 0.02, lng: WARDS[h.ward].lng + (r() - 0.5) * 0.02 };
    const ranked = rankFair(pool, { categoryKey: h.categoryKey, location: loc }, coop.params.matcherWeights, coop.params.minWeeklyJobs);
    if (!ranked.length) continue;
    const pick = r() < 0.85 ? ranked[0] : ranked[Math.min(1, ranked.length - 1)];
    const price = priceBreakdown(currentPrice(s, coop.id, h.categoryKey), coop.params);
    const b: Booking = {
      id: `bk_h${s.bookings.length}`, coopId: coop.id, customerName: "Historical", categoryKey: h.categoryKey, location: loc,
      address: h.ward, slot: h.at, status: "SETTLED", price, otp: "0000", assignedMemberId: pick.member.id,
      assignment: { score: pick.score, breakdown: pick.breakdown, rank: 1, poolSize: ranked.length }, offers: [],
      timeline: [{ status: "SETTLED", at: h.at, by: "system" }], rating: 4 + Math.round(r()),
    };
    s.bookings.push(b);
    s.ledger.push(...settlementEntries(b, h.at));
    pick.member.stats.jobsWeek++; pick.member.stats.earningsWeek += price.service;
  }
  // Keep a nearest-baseline shadow count for the fairness monitor comparison
  void rankNearest;
  // Governance seed: one open proposal with votes, one executed
  const south = s.coops[0];
  const southMembers = s.members.filter((m) => m.coopId === south.id && m.status === "active");
  appendAudit(s.audit, { coopId: south.id, action: "COOP_CREATED", actor: "system", payload: { name: south.name }, at: new Date(now - 40 * 864e5).toISOString() });
  s.proposals.push({
    id: "pr_001", coopId: south.id, type: "WELFARE_PARAM_CHANGE", title: "Raise the support fund share from 2% to 3%",
    body: "More workers needed help after accidents this monsoon. Putting 3% of each booking into the fund would cover about 6 months of claims.",
    payload: { welfarePct: 3 }, createdBy: southMembers[0].id, opensAt: new Date(now - 20 * 864e5).toISOString(),
    closesAt: new Date(now - 17 * 864e5).toISOString(), status: "executed",
    votes: southMembers.slice(0, 41).map((m, i) => ({ memberId: m.id, choice: i < 33 ? "yes" : "no", receipt: "seed" })),
  });
  appendAudit(s.audit, { coopId: south.id, action: "PROPOSAL_EXECUTED", actor: "governance", payload: { proposalId: "pr_001", welfarePct: 3 }, at: new Date(now - 17 * 864e5).toISOString() });
  s.proposals.push({
    id: "pr_002", coopId: south.id, type: "RATE_CARD_CHANGE", title: "Change plumbing price from ₹399 to ₹449",
    body: "Trips to buy spare parts now take longer. Other services in South Bengaluru charge around ₹460, so ₹449 is still fair for customers.",
    payload: { categoryKey: "plumbing", price: 449 }, createdBy: southMembers[1].id,
    opensAt: new Date(now - 864e5).toISOString(), closesAt: new Date(now + 2 * 864e5).toISOString(), status: "open",
    votes: southMembers.slice(2, 16).map((m, i) => ({ memberId: m.id, choice: i % 5 === 4 ? "no" : "yes", receipt: "seed" })),
  });
  appendAudit(s.audit, { coopId: south.id, action: "PROPOSAL_OPENED", actor: southMembers[1].id, payload: { proposalId: "pr_002" }, at: new Date(now - 864e5).toISOString() });
  return s;
}
export function currentPrice(s: Store, coopId: string, categoryKey: string) {
  const rows = s.rateCards.filter((r) => r.coopId === coopId && r.categoryKey === categoryKey).sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
  return rows[0]?.price ?? 0;
}
export function coopBySlug(slug: string) { return db().coops.find((c) => c.slug === slug); }
export function coopForLocationWard(ward: string) { return db().coops.find((c) => c.wards.includes(ward)) ?? db().coops[0]; }
