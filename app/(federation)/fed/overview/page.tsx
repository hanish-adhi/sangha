import Link from "next/link";
import { db } from "@/lib/store";
import { balance } from "@/lib/ledger";
import { gini } from "@/lib/matching";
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
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center"><Logo light /><span className="chip !py-1.5 !px-3" style={{ background: "#ffffff1a", color: "white" }}><Landmark size={13} />District Federation · NCCT</span></div>
      </header>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <PageHead eyebrow="Bengaluru Urban" title="Federation overview" sub="All member cooperatives, in one view." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi icon={BadgeIndianRupee} tone="leaf" label="Retained by workers" value={inr(workers)} />
          <Kpi icon={HeartPulse} tone="leaf" label="Welfare accrued" value={inr(balance(s.ledger, "welfare"))} />
          <Kpi icon={CalendarCheck} label="Bookings (7d)" value={String(s.bookings.length)} />
          <Kpi icon={ShieldCheck} tone={verifyChain(s.audit).ok ? "leaf" : "rose"} label="Audit chain" value={verifyChain(s.audit).ok ? "Verified" : "Broken"} sub={`${s.audit.length} entries`} />
        </div>
        <section className="panel mt-6 overflow-x-auto scroll-thin"><table className="dt"><thead><tr><th>Cooperative</th><th className="text-right">Members</th><th className="text-right">Bookings</th><th className="text-right">Paid to workers</th><th className="text-right">Welfare</th><th>Jobs Gini</th><th className="text-right">Proposals</th><th className="text-right">Last turnout</th></tr></thead><tbody>
          {s.coops.map((c) => { const ms = s.members.filter((m) => m.coopId === c.id), led = s.ledger.filter((e) => e.coopId === c.id), ps = s.proposals.filter((p) => p.coopId === c.id), g = gini(ms.map((m) => m.stats.jobsWeek));
            return <tr key={c.id}><td><Link className="font-semibold flex items-center gap-1 cursor-pointer hover:underline" href={`/coop/${c.slug}/overview`}>{c.name}<ArrowUpRight size={14} className="muted" /></Link><div className="text-xs muted">{c.wards.join(" · ")}</div></td><td className="text-right">{ms.length}</td><td className="text-right">{s.bookings.filter((b) => b.coopId === c.id).length}</td>
              <td className="text-right font-semibold">{inr(ms.reduce((a, m) => a + balance(led, `worker:${m.id}`), 0))}</td><td className="text-right">{inr(balance(led, "welfare"))}</td>
              <td><span className="flex items-center gap-2"><span className="w-16 h-2 rounded-full" style={{ background: "#F1EBE0" }}><span className="block h-2 rounded-full" style={{ width: `${g * 100}%`, background: g < 0.35 ? "#2F9E6B" : "#E0565B" }} /></span>{g.toFixed(2)}</span></td><td className="text-right">{ps.length}</td>
              <td className="text-right">{ps[0] ? Math.round((ps[0].votes.length / ms.length) * 100) + "%" : "—"}</td></tr>; })}
        </tbody></table></section>
        <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
          <section className="panel p-6"><SectionTitle>7-day demand forecast</SectionTitle>
            <div className="flex gap-1.5 flex-wrap mb-4">{[undefined, ...CATEGORIES.map((c) => c.key)].map((k) => { const on = k === cat; return <Link key={k ?? "all"} href={k ? `?cat=${k}` : "?"} className="chip !py-1.5 !px-3 border hair cursor-pointer transition-colors capitalize" style={{ background: on ? "#1E2A5A" : "white", color: on ? "white" : undefined }}>{k ?? "all"}</Link>; })}</div>
            <ForecastChart data={fc} />
            <div className="mt-3 rounded-xl p-3 text-xs flex gap-2" style={{ background: "#FEF4E6", color: "#7A4708" }}><Info size={14} className="shrink-0" />Seasonal baseline (day-of-week profile, TS fallback). <b>Used to plan worker shifts. It never sets prices.</b></div></section>
          <section className="panel p-6"><SectionTitle>Ward demand</SectionTitle><div className="text-xs muted -mt-2 mb-4">bookings per week</div>
            {wards.map((w, i) => <div key={w.ward} className="mb-3"><div className="flex justify-between text-sm"><span className="font-medium">{w.ward}</span><span className="tabular-nums font-semibold">{w.perWeek}</span></div>
              <div className="h-2.5 rounded-full mt-1" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${(w.perWeek / maxW) * 100}%`, background: i < 3 ? "#F2A33A" : "#2B3B86" }} /></div></div>)}</section>
        </div>
      </div>
    </div>
  );
}
