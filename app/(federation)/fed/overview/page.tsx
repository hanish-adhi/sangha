import Link from "next/link";
import { db } from "@/lib/store";
import { balance } from "@/lib/ledger";
import { gini } from "@/lib/matching";
import { forecast7d, wardDemand } from "@/lib/forecast";
import { verifyChain } from "@/lib/audit";
import { CATEGORIES } from "@/lib/seed";
import { ForecastChart } from "@/components/charts";
import { Kpi, Logo, PageHead, inr } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Fed({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const s = db();
  const workers = s.members.reduce((a, m) => a + balance(s.ledger, `worker:${m.id}`), 0);
  const fc = forecast7d(s, cat), wards = wardDemand(s), maxW = Math.max(...wards.map((w) => w.perWeek));
  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      <div className="flex justify-between items-center mb-8"><Logo /><span className="chip">District Federation · NCCT view</span></div>
      <PageHead title="Federation overview" sub="Bengaluru Urban · all member cooperatives" />
      <div className="panel grid grid-cols-2 md:grid-cols-4"><Kpi label="Earnings retained by workers" value={inr(workers)} /><Kpi label="Welfare accrued" value={inr(balance(s.ledger, "welfare"))} />
        <Kpi label="Bookings (7d)" value={String(s.bookings.length)} /><Kpi label="Audit chain" value={verifyChain(s.audit).ok ? "Verified" : "Broken"} /></div>
      <section className="panel mt-6"><table className="dt"><thead><tr><th>Cooperative</th><th>Members</th><th>Bookings</th><th>Paid to workers</th><th>Welfare</th><th>Jobs Gini</th><th>Proposals</th><th>Turnout (last)</th></tr></thead><tbody>
        {s.coops.map((c) => { const ms = s.members.filter((m) => m.coopId === c.id), led = s.ledger.filter((e) => e.coopId === c.id), ps = s.proposals.filter((p) => p.coopId === c.id);
          return <tr key={c.id}><td><Link className="underline" href={`/coop/${c.slug}/overview`}>{c.name}</Link></td><td>{ms.length}</td><td>{s.bookings.filter((b) => b.coopId === c.id).length}</td>
            <td>{inr(ms.reduce((a, m) => a + balance(led, `worker:${m.id}`), 0))}</td><td>{inr(balance(led, "welfare"))}</td><td>{gini(ms.map((m) => m.stats.jobsWeek)).toFixed(2)}</td><td>{ps.length}</td>
            <td>{ps[0] ? Math.round((ps[0].votes.length / ms.length) * 100) + "%" : "—"}</td></tr>; })}
      </tbody></table></section>
      <div className="grid md:grid-cols-[2fr_1fr] gap-6 mt-6">
        <section className="panel p-5"><div className="flex justify-between items-center"><h2 className="font-semibold">7-day demand forecast</h2>
          <div className="flex gap-1 flex-wrap">{[undefined, ...CATEGORIES.map((c) => c.key)].map((k) => <Link key={k ?? "all"} href={k ? `?cat=${k}` : "?"} className="chip" style={{ background: k === cat ? "#F2A33A" : undefined }}>{k ?? "all"}</Link>)}</div></div>
          <ForecastChart data={fc} /><p className="text-xs muted">Seasonal baseline (day-of-week profile, TS fallback). <b>Used to plan worker shifts, never to set prices.</b></p></section>
        <section className="panel p-5"><h2 className="font-semibold mb-3">Ward demand (bookings/week)</h2>
          {wards.map((w) => <div key={w.ward} className="mb-2"><div className="flex justify-between text-sm"><span>{w.ward}</span><span className="tabular-nums">{w.perWeek}</span></div>
            <div className="h-2 rounded-full" style={{ background: "var(--line)" }}><div className="h-2 rounded-full" style={{ width: `${(w.perWeek / maxW) * 100}%`, background: "#1E2A5A" }} /></div></div>)}</section>
      </div>
    </div>
  );
}
