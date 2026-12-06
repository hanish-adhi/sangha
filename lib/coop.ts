import { notFound } from "next/navigation";
import { coopBySlug, db } from "./store";
export async function loadCoop(params: Promise<{ slug: string }>) {
  const { slug } = await params; const coop = coopBySlug(slug); if (!coop) notFound();
  const s = db();
  return { s, coop, members: s.members.filter((m) => m.coopId === coop.id), bookings: s.bookings.filter((b) => b.coopId === coop.id), ledger: s.ledger.filter((e) => e.coopId === coop.id) };
}
