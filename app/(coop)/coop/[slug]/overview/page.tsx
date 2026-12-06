import Link from "next/link";
import { loadCoop } from "@/lib/coop";
import { balance } from "@/lib/ledger";
import { gini } from "@/lib/matching";
import { Kpi, PageHead, Status, inr } from "@/components/ui";
import { CATEGORIES } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default async function Overview({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop, members, bookings, ledger } = await loadCoop(params);
  const active = members.filter((m) => m.status === "active");
  const workerTotal = members.reduce((a, m) => a + balance(ledger, `worker:${m.id}`), 0);
  const live = bookings.filter((b) => !["SETTLED", "CANCELLED", "REFUNDED"].includes(b.status));
  const open = s.proposals.filter((p) => p.coopId === coop.id && p.status === "open");
  return (<>
    <PageHead title={coop.name} sub={`${coop.district} · wards: ${coop.wards.join(", ")}`} />
    <div className="panel grid grid-cols-2 md:grid-cols-5">
      <Kpi label="Active members" value={String(active.length)} sub={`${members.length - active.length} pending/suspended`} />
      <Kpi label="Paid to workers" value={inr(workerTotal)} sub="100% of service price" />
      <Kpi label="Welfare fund" value={inr(balance(ledger, "welfare"))} />
      <Kpi label="Ops fund" value={inr(balance(ledger, "coop_ops"))} />
      <Kpi label="Jobs Gini" value={gini(active.map((m) => m.stats.jobsWeek)).toFixed(2)} sub="lower = fairer" />
    </div>
    <div className="grid md:grid-cols-2 gap-6 mt-6">
      <section className="panel p-5"><h2 className="font-semibold mb-3">Live jobs</h2>
        {live.length ? <table className="dt"><tbody>{live.map((b) => <tr key={b.id}><td>{CATEGORIES.find((c) => c.key === b.categoryKey)?.names.en}</td><td>{b.address}</td><td><Status s={b.status} /></td></tr>)}</tbody></table> : <p className="muted text-sm">No live jobs. <Link className="underline" href="/app/book">Create a booking</Link>.</p>}
      </section>
      <section className="panel p-5"><h2 className="font-semibold mb-3">Open proposals</h2>
        {open.map((p) => <Link key={p.id} href={`/coop/${coop.slug}/proposals`} className="block py-2 border-b hair last:border-0">{p.title} <span className="muted text-xs">· {p.votes.length} votes</span></Link>)}
        {!open.length && <p className="muted text-sm">None</p>}
      </section>
    </div>
    <section className="panel p-5 mt-6"><h2 className="font-semibold mb-2">Voted parameters</h2>
      <div className="text-sm grid md:grid-cols-4 gap-2 font-mono"><div>welfare {coop.params.welfarePct}%</div><div>fee ₹{coop.params.bookingFee}</div><div>quorum {coop.params.quorumPct}%</div><div>min jobs/wk {coop.params.minWeeklyJobs}</div>
        <div className="md:col-span-4 muted">matcher {JSON.stringify(coop.params.matcherWeights)}</div></div></section>
  </>);
}
