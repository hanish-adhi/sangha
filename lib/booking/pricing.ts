import type { CoopParams, PriceBreakdown } from "../types";
/** Worker gets 100% of service price. Welfare + coop fee are added on top, never deducted. */
export function priceBreakdown(servicePrice: number, p: Pick<CoopParams, "welfarePct" | "bookingFee">): PriceBreakdown {
  const service = Math.round(servicePrice);
  const welfare = Math.round((service * p.welfarePct) / 100);
  const fee = Math.round(p.bookingFee);
  return { service, welfare, fee, total: service + welfare + fee };
}
