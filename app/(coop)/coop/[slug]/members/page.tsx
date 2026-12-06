import { loadCoop } from "@/lib/coop";
import { setMemberStatus } from "@/lib/actions";
import { Avatar, CatIcon, PageHead, Status, inr } from "@/components/ui";
import { Search, Star, BadgeCheck } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Members({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; status?: string }> }) {
  const { members } = await loadCoop(params);
  const { q = "", status = "" } = await searchParams;
  const rows = members.filter((m) => (!q || (m.name + m.skills.join() + m.ward).toLowerCase().includes(q.toLowerCase())) && (!status || m.status === status));
  const counts = { "": members.length, active: members.filter((m) => m.status === "active").length, pending: members.filter((m) => m.status === "pending").length, suspended: members.filter((m) => m.status === "suspended").length };
  return (<>
    <PageHead title="Workers" sub={`${members.length} workers belong to your cooperative. Each one is a co-owner with one vote.`} />
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div className="flex p-1 rounded-xl bg-white border hair text-sm" role="tablist">
        {(["", "active", "pending", "suspended"] as const).map((k) => <a key={k} href={`?status=${k}&q=${q}`} role="tab" aria-selected={status === k} className="px-3.5 py-1.5 rounded-lg font-medium cursor-pointer transition-colors capitalize" style={{ background: status === k ? "#1E2A5A" : undefined, color: status === k ? "white" : undefined }}>{({ "": "All", active: "Active", pending: "Waiting for approval", suspended: "Paused" } as Record<string, string>)[k]} <span className="opacity-60">{counts[k]}</span></a>)}
      </div>
      <form className="flex gap-2"><input type="hidden" name="status" value={status} /><label className="flex items-center gap-2 input !w-72 !py-2"><Search size={16} className="muted" /><span className="sr-only">Search</span><input name="q" defaultValue={q} placeholder="Search by name, skill or area" className="outline-none bg-transparent flex-1 text-sm" /></label></form>
    </div>
    <div className="panel overflow-x-auto scroll-thin"><table className="dt"><thead><tr><th>Worker</th><th>Skills</th><th>Area</th><th>Worker ID</th><th className="text-right">Jobs this week</th><th className="text-right">Earned this week</th><th>Rating</th><th>Status</th><th></th></tr></thead><tbody>
      {rows.map((m) => <tr key={m.id}>
        <td><div className="flex items-center gap-3"><Avatar name={m.name} size={34} /><div><div className="font-semibold">{m.name}</div><div className="text-xs muted">{m.phone}</div></div></div></td>
        <td><div className="flex gap-1.5">{m.skills.map((k) => <span key={k} title={k}><CatIcon k={k} size={28} /></span>)}</div></td>
        <td>{m.ward}</td>
        <td>{m.eShramNo ? <span className="chip" style={{ background: "#E7F6EE", color: "#1D6E49" }}><BadgeCheck size={12} />Added</span> : <span className="muted">—</span>}</td>
        <td className="text-right tabular-nums font-semibold">{m.stats.jobsWeek}</td><td className="text-right tabular-nums">{inr(m.stats.earningsWeek)}</td>
        <td><span className="flex items-center gap-1"><Star size={13} fill="#F2A33A" color="#F2A33A" />{m.stats.rating.toFixed(1)}</span></td><td><Status s={m.status} /></td>
        <td><form action={setMemberStatus.bind(null, m.id, m.status === "active" ? "suspended" : "active")}><button className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border hair cursor-pointer transition-colors hover:bg-[#FBF7F0]">{m.status === "active" ? "Pause" : m.status === "pending" ? "Approve" : "Reactivate"}</button></form></td></tr>)}
    </tbody></table></div>
  </>);
}
