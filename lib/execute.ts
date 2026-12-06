import type { Store } from "./store";
import type { Proposal } from "./types";
import { tally } from "./governance";
import { appendAudit } from "./audit";

/** Close a proposal: tally and, if passed, apply its payload automatically. No admin approval step. */
export function closeAndExecute(s: Store, p: Proposal) {
  const coop = s.coops.find((c) => c.id === p.coopId)!;
  const voters = s.members.filter((m) => m.coopId === coop.id && m.status === "active").length;
  const t = tally(p, voters, coop.params);
  if (!t.passes) {
    p.status = "failed";
    appendAudit(s.audit, { coopId: coop.id, action: "PROPOSAL_FAILED", actor: "governance", payload: { proposalId: p.id, ...t } });
    return t;
  }
  p.status = "passed";
  const pl = p.payload as Record<string, unknown>;
  switch (p.type) {
    case "RATE_CARD_CHANGE":
      s.rateCards.push({ coopId: coop.id, categoryKey: String(pl.categoryKey), price: Number(pl.price), effectiveFrom: new Date().toISOString(), sourceProposalId: p.id });
      break;
    case "FEE_CHANGE": coop.params.bookingFee = Number(pl.bookingFee); break;
    case "WELFARE_PARAM_CHANGE": coop.params.welfarePct = Number(pl.welfarePct); break;
    case "MATCHER_WEIGHTS": coop.params.matcherWeights = pl.weights as typeof coop.params.matcherWeights; break;
    case "ADMIT_MEMBER": { const m = s.members.find((x) => x.id === pl.memberId); if (m) m.status = "active"; break; }
    default: break;
  }
  p.status = "executed";
  appendAudit(s.audit, { coopId: coop.id, action: "PROPOSAL_EXECUTED", actor: "governance", payload: { proposalId: p.id, type: p.type, payload: pl, yes: t.yes, no: t.no, turnout: +t.turnout.toFixed(3) } });
  return t;
}
