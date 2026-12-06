import { CATEGORIES, COOPS, WARDS, defaultParams, rng, seedMembers } from "./seed";
import { gini, haversineKm, lorenz, rankFair, rankNearest } from "./matching";
import type { Member } from "./types";

export interface SimResult {
  label: string; gini: number; zeroJobPct: number; meanKm: number; acceptRate: number; unfilledPct: number;
  jobsPerWorker: number[]; lorenz: { pop: number; share: number }[];
}
/** 1,000 requests × 200 workers. Same requests and same acceptance dice for both strategies. */
export function runSimulation(requests = 1000, workers = 200, seed = 2026): SimResult[] {
  const run = (label: string, strategy: "fair" | "nearest"): SimResult => {
    const members: Member[] = seedMembers(workers, seed).map((m) => ({ ...m, status: "active", hoursToday: 0, stats: { ...m.stats, jobsWeek: 0 } }));
    const r = rng(seed + 1), wards = Object.keys(WARDS), params = defaultParams();
    let km = 0, filled = 0, offers = 0, accepts = 0;
    for (let i = 0; i < requests; i++) {
      const ward = wards[Math.floor(r() * wards.length)];
      const coop = COOPS.find((c) => c.wards.includes(ward))!;
      const loc = { lat: WARDS[ward].lat + (r() - 0.5) * 0.04, lng: WARDS[ward].lng + (r() - 0.5) * 0.04 };
      const cat = CATEGORIES[Math.floor(r() * CATEGORIES.length)].key;
      const pool = members.filter((m) => m.coopId === coop.id);
      const ranked = strategy === "fair"
        ? rankFair(pool, { categoryKey: cat, location: loc }, params.matcherWeights, params.minWeeklyJobs).map((x) => x.member)
        : rankNearest(pool, { categoryKey: cat, location: loc }).map((x) => x.member);
      const dice = Array.from({ length: 5 }, () => r());
      for (let k = 0; k < Math.min(5, ranked.length); k++) {
        offers++;
        const m = ranked[k];
        if (dice[k] < m.stats.acceptRate) {
          accepts++; filled++; m.stats.jobsWeek++; m.hoursToday += 1.5;
          if (m.hoursToday >= 10) m.hoursToday = 0; // new day roll-over approximation
          km += haversineKm(m.home, loc); break;
        }
      }
    }
    const jobs = members.map((m) => m.stats.jobsWeek);
    return { label, gini: gini(jobs), zeroJobPct: jobs.filter((j) => j === 0).length / jobs.length, meanKm: km / (filled || 1),
      acceptRate: accepts / (offers || 1), unfilledPct: 1 - filled / requests, jobsPerWorker: jobs, lorenz: lorenz(jobs) };
  };
  return [run("Nearest-available (private platform)", "nearest"), run("Sangha fair rotation", "fair")];
}
