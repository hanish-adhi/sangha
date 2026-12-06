import { db, currentPrice, coopForLocationWard } from "@/lib/store";
import { CATEGORIES, WARDS } from "@/lib/seed";
import BookingStepper from "./stepper";

export const dynamic = "force-dynamic";
export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const initial = CATEGORIES.some((c) => c.key === service) ? service! : "plumbing";
  const s = db();
  const prices: Record<string, Record<string, number>> = {};
  const params: Record<string, { welfarePct: number; bookingFee: number; coop: string }> = {};
  for (const w of Object.keys(WARDS)) {
    const c = coopForLocationWard(w);
    prices[w] = Object.fromEntries(CATEGORIES.map((k) => [k.key, currentPrice(s, c.id, k.key)]));
    params[w] = { welfarePct: c.params.welfarePct, bookingFee: c.params.bookingFee, coop: c.name };
  }
  return <BookingStepper key={initial} initial={initial} categories={CATEGORIES} wards={Object.keys(WARDS)} prices={prices} params={params} />;
}
