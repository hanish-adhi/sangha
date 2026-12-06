import Link from "next/link";
import { runSimulation } from "@/lib/sim";
import { fairnessScore } from "@/lib/labels";
import { Histogram } from "@/components/charts";
import { Logo, PageHead, SectionTitle } from "@/components/ui";
import { ArrowLeft } from "lucide-react";
export const dynamic = "force-dynamic";
export default function Sim() {
  const [near, fair] = runSimulation(1000, 200);
  const hist = (j: number[]) => { const max = Math.max(...j); const step = Math.ceil((max + 1) / 10); return Array.from({ length: 10 }, (_, i) => ({ bucket: `${i * step}–${i * step + step - 1}`, n: j.filter((x) => x >= i * step && x < (i + 1) * step).length })); };
  const rows: [string, (r: typeof near) => string, boolean][] = [
    ["Fair share score (out of 100)", (r) => String(fairnessScore(r.gini)), true], ["Workers who got no jobs at all", (r) => (r.zeroJobPct * 100).toFixed(0) + "%", true],
    ["Average travel per job", (r) => r.meanKm.toFixed(1) + " km", false], ["Job offers accepted", (r) => (r.acceptRate * 100).toFixed(0) + "%", false], ["Bookings left without a worker", (r) => (r.unfilledPct * 100).toFixed(0) + "%", false],
  ];
  return (
    <main className="min-h-screen mesh">
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between"><Logo /><Link href="/" className="btn btn-ghost !py-2 text-sm"><ArrowLeft size={15} />Home</Link></div>
        <div className="mt-10"><PageHead eyebrow="Why Sangha is fairer" title="Same bookings, two ways of giving out jobs" sub="We gave the same 1,000 bookings to the same 200 workers twice: once the way most apps do it (closest worker wins), and once the Sangha way." /></div>
        <div className="grid md:grid-cols-2 gap-4">
          {[[near, "Typical app", "Closest worker always gets the job"], [fair, "Sangha", "Workers with fewer jobs get priority"]].map(([r, tag, how]) => { const res = r as typeof near; const us = tag === "Sangha"; return (
            <div key={tag as string} className={`rounded-[22px] p-6 ${us ? "ink-block" : "panel"}`}>
              <div className="eyebrow" style={{ color: us ? "#F2A33A" : "#5B6178" }}>{tag as string}</div><div className="font-display text-xl font-bold mt-1">{how as string}</div>
              <div className="grid grid-cols-2 gap-4 mt-5"><div><div className="text-sm opacity-70">Fair share score</div><div className="font-display text-5xl font-extrabold" style={{ color: us ? "#7FE0B0" : "#6B7280" }}>{fairnessScore(res.gini)}<span className="text-xl opacity-60">/100</span></div></div>
                <div><div className="text-sm opacity-70">Workers with no jobs</div><div className="font-display text-5xl font-extrabold" style={{ color: us ? "#7FE0B0" : "#6B7280" }}>{(res.zeroJobPct * 100).toFixed(0)}%</div></div></div>
            </div>); })}
        </div>
        <div className="panel mt-6 overflow-hidden"><table className="dt"><thead><tr><th></th><th className="text-right">Typical app</th><th className="text-right">Sangha</th></tr></thead><tbody>
          {rows.map(([k, f, win]) => <tr key={k}><td className="font-medium">{k}</td><td className="text-right tabular-nums muted">{f(near)}</td><td className="text-right tabular-nums font-bold" style={{ color: win ? "#1D6E49" : undefined }}>{f(fair)}</td></tr>)}</tbody></table></div>
        <p className="text-sm mt-4 rounded-xl p-4" style={{ background: "#FEF4E6", color: "#7A4708" }}>To be honest about it: sharing work fairly means workers travel about <b>{(fair.meanKm - near.meanKm).toFixed(1)} km more per job</b>. In return, nobody is left without work. Workers can vote to change this balance.</p>
        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <section className="panel p-6"><SectionTitle>Typical app: jobs per worker</SectionTitle><p className="text-sm muted -mt-2 mb-2">A few workers get lots of jobs, and many get very few.</p><Histogram data={hist(near.jobsPerWorker)} color="#9CA3AF" /></section>
          <section className="panel p-6"><SectionTitle>Sangha: jobs per worker</SectionTitle><p className="text-sm muted -mt-2 mb-2">Most workers get a similar number of jobs.</p><Histogram data={hist(fair.jobsPerWorker)} color="#2F9E6B" /></section>
        </div>
      </div>
    </main>
  );
}
