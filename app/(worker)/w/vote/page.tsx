import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { tally } from "@/lib/governance";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Status } from "@/components/ui";
import { CheckCircle2, ChevronRight, Users } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Votes({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const coop = s.coops.find((c) => c.id === m.coopId)!;
  const voters = s.members.filter((x) => x.coopId === coop.id && x.status === "active").length;
  const list = s.proposals.filter((p) => p.coopId === m.coopId);
  return (
    <div className="pb-28">
      <WorkerTop m={m} lang={lang} path="/w/vote" />
      <div className="p-4 space-y-3">
        <div className="flex items-end justify-between"><h1 className="font-display text-2xl font-bold">Proposals</h1><span className="text-xs muted flex items-center gap-1"><Users size={13} />{voters} voters</span></div>
        {list.map((p) => { const t = tally(p, voters, coop.params); const mine = p.votes.find((v) => v.memberId === m.id); return (
          <Link key={p.id} href={`/w/vote/${p.id}${q}`} className="panel panel-hover p-4 block" style={p.status === "open" && !mine ? { borderColor: "#F2A33A", borderWidth: 2 } : undefined}>
            <div className="flex justify-between items-center"><Status s={p.status} />{mine ? <span className="chip" style={{ background: "#E7F6EE", color: "#1D6E49" }}><CheckCircle2 size={12} />you voted</span> : p.status === "open" ? <span className="chip" style={{ background: "#F2A33A", color: "#141B3D" }}>vote now</span> : null}</div>
            <div className="font-bold mt-2.5 flex items-center justify-between gap-2">{p.title}<ChevronRight size={18} className="muted shrink-0" /></div>
            <div className="h-2.5 rounded-full mt-3 overflow-hidden flex" style={{ background: "#F1EBE0" }}><div style={{ width: `${(t.yes / voters) * 100}%`, background: "#2F9E6B" }} /><div style={{ width: `${(t.no / voters) * 100}%`, background: "#E0565B" }} /></div>
            <div className="text-xs muted mt-1.5">{Math.round(t.turnout * 100)}% turnout · quorum {coop.params.quorumPct}%</div>
          </Link>); })}
        {!list.length && <div className="panel p-6 muted text-center">No proposals for your coop yet.</div>}
      </div>
      <WorkerNav q={q} lang={lang} active="/w/vote" />
    </div>
  );
}
