import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { tally } from "@/lib/governance";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Status } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Votes({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const coop = s.coops.find((c) => c.id === m.coopId)!;
  const voters = s.members.filter((x) => x.coopId === coop.id && x.status === "active").length;
  const list = s.proposals.filter((p) => p.coopId === m.coopId);
  return (
    <div className="pb-24">
      <WorkerTop m={m} lang={lang} path="/w/vote" />
      <div className="p-5 space-y-3">
        <h1 className="text-xl font-semibold">Proposals</h1>
        {list.map((p) => { const t = tally(p, voters, coop.params); const mine = p.votes.find((v) => v.memberId === m.id); return (
          <Link key={p.id} href={`/w/vote/${p.id}${q}`} className="panel p-4 block">
            <div className="flex justify-between"><Status s={p.status} />{mine && <span className="chip">you voted</span>}</div>
            <div className="font-semibold mt-2">{p.title}</div>
            <div className="h-2 rounded-full mt-3 overflow-hidden flex" style={{ background: "var(--line)" }}><div style={{ width: `${(t.yes / voters) * 100}%`, background: "#2F9E6B" }} /><div style={{ width: `${(t.no / voters) * 100}%`, background: "#dc2626" }} /></div>
            <div className="text-xs muted mt-1">{Math.round(t.turnout * 100)}% turnout · quorum {coop.params.quorumPct}%</div>
          </Link>); })}
        {!list.length && <div className="muted">No proposals for your coop yet.</div>}
      </div>
      <WorkerNav q={q} lang={lang} active="/w/vote" />
    </div>
  );
}
