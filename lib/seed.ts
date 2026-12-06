import type { Cooperative, Member, ServiceCategory, RateCardEntry, Lang } from "./types";

export function rng(seed = 42) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const WARDS: Record<string, { lat: number; lng: number }> = {
  Jayanagar: { lat: 12.925, lng: 77.5838 }, Koramangala: { lat: 12.9352, lng: 77.6245 },
  Indiranagar: { lat: 12.9784, lng: 77.6408 }, Malleshwaram: { lat: 13.0035, lng: 77.5709 },
  Rajajinagar: { lat: 12.9915, lng: 77.5525 }, Whitefield: { lat: 12.9698, lng: 77.75 },
  "HSR Layout": { lat: 12.9116, lng: 77.6474 }, Yelahanka: { lat: 13.1007, lng: 77.5963 },
  Basavanagudi: { lat: 12.9423, lng: 77.5736 }, BTM: { lat: 12.9166, lng: 77.6101 },
};
export const CATEGORIES: ServiceCategory[] = [
  { key: "plumbing", names: { en: "Plumbing", hi: "प्लंबिंग", kn: "ಕೊಳಾಯಿ ಕೆಲಸ" }, durationMins: 60, icon: "Wrench" },
  { key: "electrical", names: { en: "Electrical", hi: "बिजली का काम", kn: "ವಿದ್ಯುತ್ ಕೆಲಸ" }, durationMins: 60, icon: "Zap" },
  { key: "carpentry", names: { en: "Carpentry", hi: "बढ़ईगिरी", kn: "ಬಡಗಿ ಕೆಲಸ" }, durationMins: 90, icon: "Hammer" },
  { key: "cleaning", names: { en: "Home cleaning", hi: "घर की सफाई", kn: "ಮನೆ ಸ್ವಚ್ಛತೆ" }, durationMins: 120, icon: "Sparkles" },
  { key: "cooking", names: { en: "Cook (per meal)", hi: "रसोइया", kn: "ಅಡುಗೆಯವರು" }, durationMins: 90, icon: "ChefHat" },
  { key: "caregiving", names: { en: "Elder care (4h)", hi: "बुज़ुर्ग देखभाल", kn: "ಹಿರಿಯರ ಆರೈಕೆ" }, durationMins: 240, icon: "HeartHandshake" },
];
const BASE_PRICE: Record<string, number> = { plumbing: 399, electrical: 349, carpentry: 499, cleaning: 599, cooking: 299, caregiving: 799 };
const FIRST = ["Ravi", "Manjunath", "Lakshmi", "Shivakumar", "Kavya", "Prakash", "Anitha", "Suresh", "Rekha", "Basavaraj", "Mahesh", "Geetha", "Imran", "Nagaraj", "Shobha", "Venkatesh", "Fathima", "Raju", "Savitha", "Girish", "Arjun", "Sunita", "Yusuf", "Pooja", "Harish"];
const LAST = ["Kumar", "Gowda", "Reddy", "Naik", "Shetty", "Rao", "Patil", "Hegde", "Khan", "Murthy", "Devi", "Swamy"];

export const COOPS: Cooperative[] = [
  { id: "coop_blr_south", slug: "blr-south", name: "Bengaluru South Shramika Sahakara Sangha", district: "Bengaluru Urban", wards: ["Jayanagar", "Koramangala", "HSR Layout", "Basavanagudi", "BTM"], params: defaultParams() },
  { id: "coop_blr_north", slug: "blr-north", name: "Uttara Bengaluru Kushala Karmika Sahakari", district: "Bengaluru Urban", wards: ["Malleshwaram", "Rajajinagar", "Yelahanka"], params: defaultParams() },
  { id: "coop_blr_east", slug: "blr-east", name: "Whitefield Seva Workers' Cooperative", district: "Bengaluru Urban", wards: ["Indiranagar", "Whitefield"], params: defaultParams() },
];
export function defaultParams() {
  return { welfarePct: 3, bookingFee: 15, quorumPct: 30, passPct: 50, feePassPct: 66.67, votingHours: 72, minWeeklyJobs: 3,
    matcherWeights: { skill: 0.3, proximity: 0.25, fairness: 0.3, reliability: 0.1, continuity: 0.05 } };
}
export function seedMembers(count = 200, seed = 7): Member[] {
  const r = rng(seed), out: Member[] = [], langs: Lang[] = ["kn", "kn", "kn", "hi", "en"];
  for (let i = 0; i < count; i++) {
    const coop = COOPS[i % 3];
    const ward = coop.wards[Math.floor(r() * coop.wards.length)];
    const c = WARDS[ward];
    const primary = CATEGORIES[Math.floor(r() * CATEGORIES.length)].key;
    const extra = r() < 0.4 ? [CATEGORIES[Math.floor(r() * CATEGORIES.length)].key] : [];
    out.push({
      id: `m_${String(i + 1).padStart(3, "0")}`, coopId: coop.id,
      name: `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`,
      phone: `98${Math.floor(10000000 + r() * 89999999)}`, lang: langs[Math.floor(r() * langs.length)],
      skills: [...new Set([primary, ...extra])], ward,
      home: { lat: c.lat + (r() - 0.5) * 0.05, lng: c.lng + (r() - 0.5) * 0.05 },
      radiusKm: 6 + Math.floor(r() * 8), status: r() < 0.06 ? "pending" : "active",
      eShramNo: r() < 0.7 ? `UAN-${Math.floor(1e11 + r() * 9e11)}` : undefined, hoursToday: Math.floor(r() * 6),
      stats: { jobsWeek: 0, earningsWeek: 0, rating: 3.6 + r() * 1.4, ratingCount: Math.floor(r() * 60), acceptRate: 0.6 + r() * 0.4, completionRate: 0.85 + r() * 0.15 },
    });
  }
  return out;
}
export function seedRateCards(): RateCardEntry[] {
  return COOPS.flatMap((c, ci) => CATEGORIES.map((k) => ({ coopId: c.id, categoryKey: k.key, price: BASE_PRICE[k.key] + ci * 20, effectiveFrom: "2026-11-01T00:00:00.000Z" })));
}
