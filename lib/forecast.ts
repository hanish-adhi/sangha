import type { Store } from "./store";
/** Seasonal-baseline fallback: day-of-week profile × recent level, with a Poisson-ish band. Used for scheduling, never pricing. */
export function forecast7d(s: Store, categoryKey?: string) {
  const hist = s.history.filter((h) => !categoryKey || h.categoryKey === categoryKey);
  const weeks = 4, byDow = Array(7).fill(0);
  hist.forEach((h) => byDow[h.day]++);
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getTime() + (i + 1) * 864e5);
    const mean = byDow[d.getDay()] / weeks;
    const sd = Math.sqrt(Math.max(mean, 1));
    return { date: d.toISOString().slice(0, 10), label: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
      mean: +mean.toFixed(1), lo: +Math.max(0, mean - 1.64 * sd).toFixed(1), hi: +(mean + 1.64 * sd).toFixed(1) };
  });
}
export function wardDemand(s: Store) {
  const m = new Map<string, number>();
  s.history.forEach((h) => m.set(h.ward, (m.get(h.ward) ?? 0) + 1));
  return [...m.entries()].map(([ward, n]) => ({ ward, perWeek: +(n / 4).toFixed(1) })).sort((a, b) => b.perWeek - a.perWeek);
}
