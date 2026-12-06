import { db } from "./store";
import type { Lang } from "./types";
/** Demo identity: ?m=<memberId>; defaults to whoever holds the newest pending offer, else first active member. */
export function resolveWorker(sp: { m?: string; lang?: string }) {
  const s = db();
  let id = sp.m;
  if (!id) id = s.bookings.flatMap((b) => b.offers.filter((o) => o.response === "pending").map((o) => o.memberId))[0];
  if (!id) id = s.bookings.find((b) => b.assignedMemberId && ["ASSIGNED", "EN_ROUTE", "STARTED"].includes(b.status))?.assignedMemberId;
  const m = s.members.find((x) => x.id === id) ?? s.members.find((x) => x.status === "active")!;
  const lang = (["en", "kn", "hi"].includes(sp.lang ?? "") ? sp.lang : m.lang) as Lang;
  return { s, m, lang, q: `?m=${m.id}&lang=${lang}` };
}
