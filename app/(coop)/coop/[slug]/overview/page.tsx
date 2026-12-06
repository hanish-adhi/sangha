import Link from "next/link";
import { loadCoop } from "@/lib/coop";
import { balance } from "@/lib/ledger";
import { gini } from "@/lib/matching";
import { CatIcon, Kpi, PageHead, SectionTitle, Status, inr } from "@/components/ui";
import { CATEGORIES } from "@/lib/seed";
import { tally } from "@/lib/governance";
import { fairnessScore } from "@/lib/labels";
import { Users, BadgeIndianRupee, HeartPulse, Landmark, Scale, ArrowRight, CalendarPlus, Settings2 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Overview({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop, members, bookings, ledger } = await loadCoop(params);
  const active = members.filter((m) => m.status === "active");
  const workerTotal = members.reduce((a, m) => a + balance(ledger, `worker:${m.id}`), 0);
  const live = bookings.filter((b) => !["SETTLED", "CANCELLED", "REFUNDED"].includes(b.status));
  const open = s.proposals.filter((p) => p.coopId === coop.id && p.status === "open");
  const g = gini(active.map((m) => m.stats.jobsWeek));
  const top = [...active].sort((a, b) => b.stats.earningsWeek - a.stats.earningsWeek).slice(0, 5);
  return (<>
    <PageHead eyebrow={coop.name} title="Welcome back" sub="Here's how your cooperative is doing this week.">
      <Link href="/app/book" className="btn btn-saffron"><CalendarPlus size={16} />Make a test booking</Link>
    </PageHead>
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      <Kpi icon={Users} label="Active workers" value={String(active.length)} sub={`${members.length - active.length} waiting or paused`} />
      <Kpi icon={BadgeIndianRupee} tone="leaf" label="Paid to workers" value={inr(workerTotal)} sub="full price of every job" />
      <Kpi icon={HeartPulse} tone="leaf" label="Support fund" value={inr(balance(ledger, "welfare"))} sub="for accidents and emergencies" />
      <Kpi icon={Landmark} tone="saffron" label="Running costs" value={inr(balance(ledger, "coop_ops"))} sub="from booking fees" />
      <Kpi icon={Scale} tone={g < 0.3 ? "leaf" : "rose"} label="Fair share score" value={`${fairnessScore(g)}/100`} sub="how evenly jobs are shared" />
    </div>
    <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-6">
      <section className="panel p-6"><SectionTitle action={<Link href={`/coop/${coop.slug}/dispatch`} className="text-sm font-semibold flex items-center gap-1 cursor-pointer" style={{ color: "#2B3B86" }}>See all <ArrowRight size={14} /></Link>}>Jobs happening now</SectionTitle>
        {live.length ? <div className="divide-y divide-[#E9E2D6]">{live.map((b) => <div key={b.id} className="flex items-center gap-3 py-3"><CatIcon k={b.categoryKey} size={38} /><div className="flex-1 min-w-0"><div className="font-semibold text-sm">{CATEGORIES.find((c) => c.key === b.categoryKey)?.names.en}</div><div className="text-xs muted truncate">{b.address}</div></div><Status s={b.status} /></div>)}</div>
          : <div className="rounded-2xl p-8 text-center" style={{ background: "#FBF7F0" }}><p className="muted text-sm">No live jobs right now.</p><Link className="btn btn-ghost mt-3 !py-2 text-sm" href="/app/book">Create a booking</Link></div>}
      </section>
      <section className="panel p-6"><SectionTitle action={<Link href={`/coop/${coop.slug}/proposals`} className="text-sm font-semibold flex items-center gap-1 cursor-pointer" style={{ color: "#2B3B86" }}>All votes <ArrowRight size={14} /></Link>}>Open votes</SectionTitle>
        {open.map((p) => { const t = tally(p, active.length, coop.params); return (
          <Link key={p.id} href={`/coop/${coop.slug}/proposals`} className="block rounded-2xl p-4 mb-2 transition-colors cursor-pointer hover:bg-[#FEF4E6]" style={{ background: "#FBF7F0" }}>
            <div className="font-semibold text-sm">{p.title}</div>
            <div className="h-2 rounded-full mt-2.5 overflow-hidden" style={{ background: "#F1EBE0" }}><div className="h-2 rounded-full" style={{ width: `${Math.min(100, (t.turnout * 100 / coop.params.quorumPct) * 100)}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div>
            <div className="text-xs muted mt-1.5">{p.votes.length} of {Math.ceil(coop.params.quorumPct / 100 * active.length)} votes needed{t.quorumMet ? " ✓" : ""}</div>
          </Link>); })}
        {!open.length && <p className="muted text-sm">Nothing to vote on right now.</p>}
      </section>
    </div>
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      <section className="panel p-6"><SectionTitle>Top earners this week</SectionTitle>
        {top.map((m, i) => <div key={m.id} className="flex items-center gap-3 py-2"><span className="w-6 text-sm font-bold muted">{i + 1}</span><div className="flex-1 text-sm font-medium">{m.name}<span className="muted font-normal"> · {m.skills[0]}</span></div><div className="w-32 h-2 rounded-full" style={{ background: "#F1EBE0" }}><div className="h-2 rounded-full" style={{ width: `${(m.stats.earningsWeek / (top[0].stats.earningsWeek || 1)) * 100}%`, background: "#2F9E6B" }} /></div><div className="w-20 text-right text-sm font-semibold tabular-nums">{inr(m.stats.earningsWeek)}</div></div>)}
      </section>
      <section className="panel p-6"><SectionTitle action={<Settings2 size={16} className="muted" />}>Your rules (set by worker vote)</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {[["To support fund", `${coop.params.welfarePct}% of each job`], ["Booking fee", `₹${coop.params.bookingFee}`], ["Votes needed", `${coop.params.quorumPct}% of workers`], ["Jobs guaranteed", `${coop.params.minWeeklyJobs} per week`]].map(([k, v]) => <div key={k} className="rounded-xl p-3" style={{ background: "#FBF7F0" }}><div className="text-xs muted">{k}</div><div className="font-display text-xl font-bold">{v}</div></div>)}
        </div>
        <div className="text-xs muted mt-4 mb-2 font-semibold uppercase tracking-wider">What matters when giving out jobs</div>
        <div className="flex h-3 rounded-full overflow-hidden">{Object.entries(coop.params.matcherWeights).map(([k, v], i) => <div key={k} title={`${k} ${v}`} style={{ width: `${v * 100}%`, background: ["#2B5BB8", "#0B7285", "#F2A33A", "#2F9E6B", "#6B3FB0"][i] }} />)}</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] muted mt-2">{Object.entries(coop.params.matcherWeights).map(([k, v], i) => <span key={k} className="flex items-center gap-1"><i className="w-2 h-2 rounded-full" style={{ background: ["#2B5BB8", "#0B7285", "#F2A33A", "#2F9E6B", "#6B3FB0"][i] }} />{({ skill: "Skills", proximity: "Distance", fairness: "Whose turn it is", reliability: "Reliability", continuity: "Repeat customers" } as Record<string, string>)[k]} {Math.round(v * 100)}%</span>)}</div>
      </section>
    </div>
  </>);
}
