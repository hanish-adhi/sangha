import type { BookingStatus } from "../types";
export const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  DRAFT: ["PAID", "CANCELLED"],
  PAID: ["OFFERING", "CANCELLED", "REFUNDED"],
  OFFERING: ["ASSIGNED", "CANCELLED", "REFUNDED"],
  ASSIGNED: ["EN_ROUTE", "OFFERING", "CANCELLED"],
  EN_ROUTE: ["STARTED", "CANCELLED"],
  STARTED: ["COMPLETED", "DISPUTED"],
  COMPLETED: ["SETTLED", "DISPUTED"],
  SETTLED: ["DISPUTED"],
  DISPUTED: ["SETTLED", "REFUNDED"],
  CANCELLED: [], REFUNDED: [],
};
export function canTransition(from: BookingStatus, to: BookingStatus) { return TRANSITIONS[from].includes(to); }
export function assertTransition(from: BookingStatus, to: BookingStatus) {
  if (!canTransition(from, to)) throw new Error(`Illegal booking transition ${from} → ${to}`);
}
export const FLOW: BookingStatus[] = ["PAID", "OFFERING", "ASSIGNED", "EN_ROUTE", "STARTED", "COMPLETED", "SETTLED"];
