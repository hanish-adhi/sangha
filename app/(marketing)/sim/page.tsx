import Link from "next/link";
import { runSimulation } from "@/lib/sim";
import { LorenzChart, Histogram } from "@/components/charts";
import { Logo, PageHead, SectionTitle } from "@/components/ui";
import { ArrowLeft, Terminal } from "lucide-react";
export const dynamic = "force-dynamic";
export default function Sim() {
  const [near, fair] = runSimulation(1000, 200);
  const hist = (j: number[]) => { const max = Math.max(...j); const step = Math.ceil((max + 1) / 10); return Array.from({ length: 10 }, (_, i) => ({ bucket: `${i * step}-${i * step + step - 1}`, n: j.filter((x) => x >= i * step && x < (i + 1) * step).length })); };
  const rows: [string, (r: typeof near) => string, boolean][] = [
    ["Gini of jobs per worker", (r) => r.gini.toFixed(3), true], ["Workers with zero jobs", (r) => (r.zeroJobPct * 100).toFixed(1) + "%", true],
    ["Mean travel distance", (r) => r.meanKm.toFixed(2) + " km", false], ["Acceptance rate", (r) => (r.acceptRate * 100).toFixed(1) + "%", false], ["Unfilled requests", (r) => (r.unfilledPct * 100).toFixed(1) + "%", false],
  ];
  return (
    <main className="min-h-screen mesh">
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between"><Logo /><Link href="/" className="btn btn-ghost !py-2 text-sm"><ArrowLeft size={15} />Home</Link></div>
        <div className="mt-10"><PageHead eyebrow="Fairness proof" title="1,000 requests × 200 workers" sub="Both runs use the same requests and the same acceptance dice. Only the matching strategy changes. Deterministic seed 2026." /></div>
        <div className="grid md:grid-cols-2 gap-4">
          {[[near, "#9CA3AF", "Private-platform baseline"], [fair, "#2F9E6B", "Sangha"]].map(([r, c, tag]) => { const res = r as typeof near; return (
            <div key={res.label} className={`rounded-[22px] p-6 ${tag === "Sangha" ? "ink-block" : "panel"}`}>
              <div className="eyebrow" style={{ color: tag === "Sangha" ? "#F2A33A" : "#5B6178" }}>{tag as string}</div><div className="font-display text-xl font-bold mt-1">{res.label}</div>
              <div className="grid grid-cols-2 gap-4 mt-5"><div><div className="text-xs opacity-70">Gini</div><div className="font-display text-5xl font-extrabold" style={{ color: tag === "Sangha" ? "#7FE0B0" : (c as string) }}>{res.gini.toFixed(2)}</div></div>
                <div><div className="text-xs opacity-70">Zero-job workers</div><div className="font-display text-5xl font-extrabold" style={{ color: tag === "Sangha" ? "#7FE0B0" : (c as string) }}>{(res.zeroJobPct * 100).toFixed(0)}%</div></div></div>
            </div>); })}
        </div>
        <div className="panel mt-6 overflow-hidden"><table className="dt"><thead><tr><th>Metric</th><th className="text-right">Nearest-available</th><th className="text-right">Sangha fair rotation</th></tr></thead><tbody>
          {rows.map(([k, f, win]) => <tr key={k}><td className="font-medium">{k}</td><td className="text-right tabular-nums muted">{f(near)}</td><td className="text-right tabular-nums font-bold" style={{ color: win ? "#1D6E49" : undefined }}>{f(fair)}</td></tr>)}</tbody></table></div>
        <p className="text-sm mt-4 rounded-xl p-4" style={{ background: "#FEF4E6", color: "#7A4708" }}>The trade-off is real: fair rotation adds about <b>{(fair.meanKm - near.meanKm).toFixed(1)} km per job</b>. In return it spreads income much more evenly. Matcher weights are a member-voted setting.</p>
        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <section className="panel p-6"><SectionTitle>Lorenz curves</SectionTitle><LorenzChart series={[near, fair]} /></section>
          <section className="panel p-6"><SectionTitle>Jobs per worker</SectionTitle><div className="text-xs font-semibold muted">Nearest baseline</div><Histogram data={hist(near.jobsPerWorker)} color="#9CA3AF" /><div className="text-xs font-semibold mt-2" style={{ color: "#1D6E49" }}>Sangha</div><Histogram data={hist(fair.jobsPerWorker)} color="#2F9E6B" /></section>
        </div>
        <p className="text-xs muted mt-6 flex items-center gap-2"><Terminal size={14} />Reproduce with <code className="font-mono px-1.5 py-0.5 rounded bg-white border hair">npm run sim</code></p>
      </div>
    </main>
  );
}
