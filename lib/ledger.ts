import type { Booking, LedgerEntry } from "./types";
let n = 0;
const id = () => `le_${Date.now().toString(36)}_${(n++).toString(36)}`;
/** Double-entry settlement of a completed booking. Sum(debit) === Sum(credit). */
export function settlementEntries(b: Booking, at = new Date().toISOString()): LedgerEntry[] {
  if (!b.assignedMemberId) throw new Error("Cannot settle unassigned booking");
  const base = { coopId: b.coopId, bookingId: b.id, at };
  return [
    { ...base, id: id(), account: "customer_escrow", debit: b.price.total, credit: 0, memo: `Release escrow ${b.id}` },
    { ...base, id: id(), account: `worker:${b.assignedMemberId}`, debit: 0, credit: b.price.service, memo: "Service price (100%)" },
    { ...base, id: id(), account: "welfare", debit: 0, credit: b.price.welfare, memo: "Welfare contribution" },
    { ...base, id: id(), account: "coop_ops", debit: 0, credit: b.price.fee, memo: "Coop booking fee" },
  ];
}
export function balance(entries: LedgerEntry[], account: string) {
  return entries.filter((e) => e.account === account).reduce((s, e) => s + e.credit - e.debit, 0);
}
export function isBalanced(entries: LedgerEntry[]) {
  return entries.reduce((s, e) => s + e.debit, 0) === entries.reduce((s, e) => s + e.credit, 0);
}
