import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveWorker } from "@/lib/worker";
import { tally } from "@/lib/governance";
import { vote } from "@/lib/actions";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Status } from "@/components/ui";
import { ArrowLeft, ThumbsUp, ThumbsDown, MinusCircle, Receipt } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function VotePage({ params, searchParams }: { params: Promise<{ proposalId: string }>; searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { proposalId } = await params;
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const p = s.proposals.find((x) => x.id === proposalId); if (!p) notFound();
  const coop = s.coops.find((c) => c.id === p.coopId)!;
  const voters = s.members.filter((x) => x.coopId === coop.id && x.status === "active").length;
  const t = tally(p, voters, coop.params);
  const mine = p.votes.find((v) => v.memberId === m.id);
  const canVote = p.status === "open" && !mine && m.coopId === p.coopId;
  const qPct = Math.min(100, (t.turnout * 100 / coop.params.quorumPct) * 100);
  return (
    <div className="pb-28">
      <WorkerTop m={m} lang={lang} path={`/w/vote/${p.id}`} />
      <div className="p-4">
        <Link href={`/w/vote${q}`} className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 cursor-pointer" style={{ color: "#2B3B86" }}><ArrowLeft size={16} />All proposals</Link>
        <Status s={p.status} />
        <h1 className="font-display text-2xl font-bold mt-2 leading-tight">{p.title}</h1>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: "#3D4463" }}>{p.body}</p>
        <div className="panel p-5 mt-5 space-y-4">
          <div className="grid grid-cols-3 text-center">
            <div><div className="font-display text-3xl font-bold" style={{ color: "#1D6E49" }}>{t.yes}</div><div className="text-xs muted">yes</div></div>
            <div><div className="font-display text-3xl font-bold" style={{ color: "#B83B40" }}>{t.no}</div><div className="text-xs muted">no</div></div>
            <div><div className="font-display text-3xl font-bold muted">{t.abstain}</div><div className="text-xs muted">abstain</div></div>
          </div>
          <div><div className="flex justify-between text-xs mb-1"><span className="font-semibold">Quorum</span><span className="muted">{Math.round(t.turnout * 100)}% / {coop.params.quorumPct}%</span></div>
            <div className="h-2.5 rounded-full" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${qPct}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div></div>
          <div className="text-xs muted">Needs &gt; {t.threshold}% yes · closes {new Date(p.closesAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div>
        </div>
        {canVote && <div className="grid gap-3 mt-5">
          <form action={vote.bind(null, p.id, m.id, "yes")}><button className="btn btn-leaf w-full min-h-[58px] text-lg !rounded-2xl"><ThumbsUp size={20} />Yes</button></form>
          <form action={vote.bind(null, p.id, m.id, "no")}><button className="btn btn-danger w-full min-h-[58px] text-lg !rounded-2xl"><ThumbsDown size={20} />No</button></form>
          <form action={vote.bind(null, p.id, m.id, "abstain")}><button className="btn btn-ghost w-full min-h-[52px] !rounded-2xl"><MinusCircle size={18} />Abstain</button></form>
        </div>}
        {mine && <div className="panel p-4 mt-5 text-sm flex items-center gap-3"><span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: "#E7F6EE", color: "#1D6E49" }}><Receipt size={18} /></span><div>Your vote is recorded.<div className="text-xs muted">Receipt <code className="font-mono">{mine.receipt}</code></div></div></div>}
      </div>
      <WorkerNav q={q} lang={lang} active="/w/vote" />
    </div>
  );
}
