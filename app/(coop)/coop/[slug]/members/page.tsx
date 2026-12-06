import { loadCoop } from "@/lib/coop";
import { setMemberStatus } from "@/lib/actions";
import { PageHead, Status, inr } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Members({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; status?: string }> }) {
  const { members } = await loadCoop(params);
  const { q = "", status = "" } = await searchParams;
  const rows = members.filter((m) => (!q || (m.name + m.skills.join() + m.ward).toLowerCase().includes(q.toLowerCase())) && (!status || m.status === status));
  return (<>
    <PageHead title="Member register" sub={`${rows.length} of ${members.length} members`}>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search name, skill, ward" className="input !w-64" />
        <select name="status" defaultValue={status} className="input !w-36"><option value="">All</option><option>active</option><option>pending</option><option>suspended</option></select><button className="btn">Filter</button></form>
    </PageHead>
    <div className="panel overflow-x-auto"><table className="dt"><thead><tr><th>ID</th><th>Name</th><th>Skills</th><th>Ward</th><th>Lang</th><th>e-Shram</th><th>Jobs/wk</th><th>Earned/wk</th><th>Rating</th><th>Status</th><th></th></tr></thead><tbody>
      {rows.map((m) => <tr key={m.id}><td className="font-mono text-xs">{m.id}</td><td className="font-medium">{m.name}</td><td>{m.skills.join(", ")}</td><td>{m.ward}</td><td>{m.lang}</td><td className="text-xs">{m.eShramNo ? "✓ linked (mock)" : "—"}</td>
        <td className="tabular-nums">{m.stats.jobsWeek}</td><td className="tabular-nums">{inr(m.stats.earningsWeek)}</td><td>{m.stats.rating.toFixed(1)}</td><td><Status s={m.status} /></td>
        <td><form action={setMemberStatus.bind(null, m.id, m.status === "active" ? "suspended" : "active")}><button className="text-xs underline">{m.status === "active" ? "Suspend" : "Activate"}</button></form></td></tr>)}
    </tbody></table></div>
  </>);
}
