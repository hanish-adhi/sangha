import { runSimulation } from "@/lib/sim";
import { LorenzChart, Histogram } from "@/components/charts";
import { Logo, PageHead } from "@/components/ui";
export const dynamic = "force-dynamic";
export default function Sim() {
  const [near, fair] = runSimulation(1000, 200);
  const hist = (j: number[]) => { const max = Math.max(...j); const step = Math.ceil((max + 1) / 10); return Array.from({ length: 10 }, (_, i) => ({ bucket: `${i * step}-${i * step + step - 1}`, n: j.filter((x) => x >= i * step && x < (i + 1) * step).length })); };
  const rows: [string, (r: typeof near) => string][] = [
    ["Gini of jobs per worker", (r) => r.gini.toFixed(3)], ["% workers with zero jobs", (r) => (r.zeroJobPct * 100).toFixed(1) + "%"],
    ["Mean travel distance", (r) => r.meanKm.toFixed(2) + " km"], ["Acceptance rate", (r) => (r.acceptRate * 100).toFixed(1) + "%"], ["Unfilled requests", (r) => (r.unfilledPct * 100).toFixed(1) + "%"],
  ];
  return (
    <main className="max-w-6xl mx-auto px-6 py-6">
      <Logo />
      <div className="mt-8"><PageHead title="Fairness proof: 1,000 requests × 200 workers" sub="Same requests and same acceptance dice. Only the matching strategy changes. Deterministic seed 2026." /></div>
      <table className="dt panel"><thead><tr><th>Metric</th><th>{near.label}</th><th>{fair.label}</th></tr></thead><tbody>
        {rows.map(([k, f]) => <tr key={k}><td>{k}</td><td className="tabular-nums">{f(near)}</td><td className="tabular-nums font-semibold" style={{ color: "#2F9E6B" }}>{f(fair)}</td></tr>)}</tbody></table>
      <p className="text-sm muted mt-3">The trade-off is real: fair rotation adds about {(fair.meanKm - near.meanKm).toFixed(1)} km per job. In return it spreads income much more evenly. Matcher weights are a member-voted setting.</p>
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <section className="panel p-5"><h2 className="font-semibold">Lorenz curves</h2><LorenzChart series={[near, fair]} /></section>
        <section className="panel p-5"><h2 className="font-semibold">Jobs per worker</h2><div className="text-xs muted">Nearest baseline</div><Histogram data={hist(near.jobsPerWorker)} color="#94a3b8" /><div className="text-xs muted">Sangha</div><Histogram data={hist(fair.jobsPerWorker)} color="#2F9E6B" /></section>
      </div>
      <p className="text-xs muted mt-4">Reproduce with <code>npm run sim</code></p>
    </main>
  );
}
