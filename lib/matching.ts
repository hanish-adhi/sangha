import type { Member, MatcherWeights, Point, ScoreBreakdown } from "./types";

export function haversineKm(a: Point, b: Point) {
  const R = 6371, toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const MAX_HOURS_PER_DAY = 10;

export interface MatchRequest { categoryKey: string; location: Point; customerId?: string; preferredMemberId?: string }
export function eligible(members: Member[], req: MatchRequest) {
  return members.filter((m) =>
    m.status === "active" && m.skills.includes(req.categoryKey) &&
    haversineKm(m.home, req.location) <= m.radiusKm && m.hoursToday < MAX_HOURS_PER_DAY);
}
/** Gini coefficient of a list of non-negative values (0 = perfectly equal). */
export function gini(values: number[]) {
  const v = [...values].sort((a, b) => a - b), n = v.length, sum = v.reduce((s, x) => s + x, 0);
  if (!n || !sum) return 0;
  let cum = 0; v.forEach((x, i) => (cum += (i + 1) * x));
  return (2 * cum) / (n * sum) - (n + 1) / n;
}
export function lorenz(values: number[], points = 20) {
  const v = [...values].sort((a, b) => a - b), sum = v.reduce((s, x) => s + x, 0) || 1;
  const out = [{ pop: 0, share: 0 }];
  for (let i = 1; i <= points; i++) {
    const k = Math.round((i / points) * v.length);
    out.push({ pop: i / points, share: v.slice(0, k).reduce((s, x) => s + x, 0) / sum });
  }
  return out;
}
export function scoreMember(m: Member, req: MatchRequest, pool: Member[], minWeeklyJobs: number): ScoreBreakdown {
  const dist = haversineKm(m.home, req.location);
  const mean = pool.reduce((s, p) => s + p.stats.jobsWeek, 0) / (pool.length || 1);
  const max = Math.max(...pool.map((p) => p.stats.jobsWeek), 1);
  let fairness = Math.max(0, Math.min(1, 0.5 + (mean - m.stats.jobsWeek) / (2 * Math.max(max, 1))));
  if (m.stats.jobsWeek < minWeeklyJobs) fairness = Math.min(1, fairness + 0.35); // floor guarantee boost
  // Bayesian-smoothed rating: prior 4.0 with weight 5
  const smoothed = (m.stats.rating * m.stats.ratingCount + 4 * 5) / (m.stats.ratingCount + 5);
  const reliability = 0.4 * m.stats.acceptRate + 0.3 * m.stats.completionRate + 0.3 * (smoothed / 5);
  return {
    skill: m.skills[0] === req.categoryKey ? 1 : 0.8,
    proximity: Math.max(0, 1 - dist / m.radiusKm),
    fairness,
    reliability,
    continuity: req.preferredMemberId === m.id ? 1 : 0,
  };
}
export function total(b: ScoreBreakdown, w: MatcherWeights) {
  return b.skill * w.skill + b.proximity * w.proximity + b.fairness * w.fairness + b.reliability * w.reliability + b.continuity * w.continuity;
}
export function rankFair(members: Member[], req: MatchRequest, w: MatcherWeights, minWeeklyJobs = 3) {
  const pool = eligible(members, req);
  return pool
    .map((m) => { const breakdown = scoreMember(m, req, pool, minWeeklyJobs); return { member: m, breakdown, score: total(breakdown, w) }; })
    .sort((a, b) => b.score - a.score);
}
/** Baseline: nearest available worker wins (what private platforms do). */
export function rankNearest(members: Member[], req: MatchRequest) {
  return eligible(members, req)
    .map((m) => ({ member: m, dist: haversineKm(m.home, req.location) }))
    .sort((a, b) => a.dist - b.dist);
}
