import Link from "next/link";
import { db } from "@/lib/store";
import { balance } from "@/lib/ledger";
import { gini } from "@/lib/matching";
import { fairnessScore } from "@/lib/labels";
import { forecast7d, wardDemand } from "@/lib/forecast";
import { verifyChain } from "@/lib/audit";
import { CATEGORIES } from "@/lib/seed";
import { ForecastChart } from "@/components/charts";
import { Kpi, Logo, PageHead, SectionTitle, inr } from "@/components/ui";
import { BadgeIndianRupee, HeartPulse, CalendarCheck, ShieldCheck, Landmark, ArrowUpRight, Info } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Fed({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const s = db();
  const workers = s.members.reduce((a, m) => a + balance(s.ledger, `worker:${m.id}`), 0);
  const fc = forecast7d(s, cat), wards = wardDemand(s), maxW = Math.max(...wards.map((w) => w.perWeek));
  return (
    <div className="min-h-screen mesh">
      <header className="ink-block">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center"><Logo light /><span className="chip !py-1.5 !px-3" style={{ background: "#ffffff1a", color: "white" }}><Landmark size={13} />District overview</span></div>
      </header>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <PageHead eyebrow="Bengaluru" title="How every area is doing" sub="A summary of all the workers' cooperatives in the district." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi icon={BadgeIndianRupee} tone="leaf" label="Paid to workers" value={inr(workers)} sub="the full price of every job" />
          <Kpi icon={HeartPulse} tone="leaf" label="Worker support funds" value={inr(balance(s.ledger, "welfare"))} />
          <Kpi icon={CalendarCheck} label="Jobs this week" value={String(s.bookings.length)} />
          <Kpi icon={ShieldCheck} tone={verifyChain(s.audit).ok ? "leaf" : "rose"} label="Records" value={verifyChain(s.audit).ok ? "All OK" : "Problem"} sub="no changes to past records" />
        </div>
        <section className="panel mt-6 overflow-x-auto scroll-thin"><table className="dt"><thead><tr><th>Cooperative</th><th className="text-right">Workers</th><th className="text-right">Jobs</th><th className="text-right">Paid to workers</th><th className="text-right">Support fund</th><th>Fair share score</th><th className="text-right">Workers who voted last time</th></tr></thead><tbody>
          {s.coops.map((c) => { const ms = s.members.filter((m) => m.coopId === c.id), led = s.ledger.filter((e) => e.coopId === c.id), ps = s.proposals.filter((p) => p.coopId === c.id), f = fairnessScore(gini(ms.map((m) => m.stats.jobsWeek)));
            return <tr key={c.id}><td><Link className="font-semibold flex items-center gap-1 cursor-pointer hover:underline" href={`/coop/${c.slug}/overview`}>{c.name}<ArrowUpRight size={14} className="muted" /></Link><div className="text-xs muted">{c.wards.join(" · ")}</div></td><td className="text-right">{ms.length}</td><td className="text-right">{s.bookings.filter((b) => b.coopId === c.id).length}</td>
              <td className="text-right font-semibold">{inr(ms.reduce((a, m) => a + balance(led, `worker:${m.id}`), 0))}</td><td className="text-right">{inr(balance(led, "welfare"))}</td>
              <td><span className="flex items-center gap-2"><span className="w-16 h-2 rounded-full" style={{ background: "#F1EBE0" }}><span className="block h-2 rounded-full" style={{ width: `${f}%`, background: f >= 65 ? "#2F9E6B" : "#E0565B" }} /></span>{f}/100</span></td>
              <td className="text-right">{ps[0] ? Math.round((ps[0].votes.length / ms.length) * 100) + "%" : "No votes yet"}</td></tr>; })}
        </tbody></table></section>
        <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
          <section className="panel p-6"><SectionTitle>Expected bookings, next 7 days</SectionTitle>
            <div className="flex gap-1.5 flex-wrap mb-4">{[undefined, ...CATEGORIES.map((c) => c.key)].map((k) => { const on = k === cat; return <Link key={k ?? "all"} href={k ? `?cat=${k}` : "?"} className="chip !py-1.5 !px-3 border hair cursor-pointer transition-colors" style={{ background: on ? "#1E2A5A" : "white", color: on ? "white" : undefined }}>{k ? CATEGORIES.find((c) => c.key === k)!.names.en : "All services"}</Link>; })}</div>
            <ForecastChart data={fc} />
            <div className="mt-3 rounded-xl p-3 text-sm flex gap-2" style={{ background: "#FEF4E6", color: "#7A4708" }}><Info size={16} className="shrink-0 mt-0.5" />This helps plan how many workers to have available each day. It is never used to raise prices.</div></section>
          <section className="panel p-6"><SectionTitle>Busiest areas</SectionTitle><div className="text-sm muted -mt-2 mb-4">Average bookings per week</div>
            {wards.map((w, i) => <div key={w.ward} className="mb-3"><div className="flex justify-between text-sm"><span className="font-medium">{w.ward}</span><span className="tabular-nums font-semibold">{w.perWeek}</span></div>
              <div className="h-2.5 rounded-full mt-1" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${(w.perWeek / maxW) * 100}%`, background: i < 3 ? "#F2A33A" : "#2B3B86" }} /></div></div>)}</section>
        </div>
      </div>
    </div>
  );
}
