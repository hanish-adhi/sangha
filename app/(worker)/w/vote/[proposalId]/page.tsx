import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveWorker } from "@/lib/worker";
import { tally } from "@/lib/governance";
import { vote } from "@/lib/actions";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Status } from "@/components/ui";
import { ArrowLeft, ThumbsUp, ThumbsDown, MinusCircle, CheckCircle2 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function VotePage({ params, searchParams }: { params: Promise<{ proposalId: string }>; searchParams: Promise<{ m?: string }> }) {
  const { proposalId } = await params;
  const { s, m, q } = resolveWorker(await searchParams);
  const p = s.proposals.find((x) => x.id === proposalId); if (!p) notFound();
  const coop = s.coops.find((c) => c.id === p.coopId)!;
  const voters = s.members.filter((x) => x.coopId === coop.id && x.status === "active").length;
  const t = tally(p, voters, coop.params);
  const mine = p.votes.find((v) => v.memberId === m.id);
  const canVote = p.status === "open" && !mine && m.coopId === p.coopId;
  const needed = Math.ceil((coop.params.quorumPct / 100) * voters);
  return (
    <div className="pb-28">
      <WorkerTop m={m} />
      <div className="p-4">
        <Link href={`/w/vote${q}`} className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 cursor-pointer" style={{ color: "#2B3B86" }}><ArrowLeft size={16} />All votes</Link>
        <Status s={p.status} />
        <h1 className="font-display text-2xl font-bold mt-2 leading-tight">{p.title}</h1>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: "#3D4463" }}>{p.body}</p>
        <div className="panel p-5 mt-5 space-y-4">
          <div className="grid grid-cols-3 text-center">
            <div><div className="font-display text-3xl font-bold" style={{ color: "#1D6E49" }}>{t.yes}</div><div className="text-xs muted">Yes</div></div>
            <div><div className="font-display text-3xl font-bold" style={{ color: "#B83B40" }}>{t.no}</div><div className="text-xs muted">No</div></div>
            <div><div className="font-display text-3xl font-bold muted">{t.abstain}</div><div className="text-xs muted">Skipped</div></div>
          </div>
          <div><div className="flex justify-between text-xs mb-1"><span className="font-semibold">Votes so far</span><span className="muted">{p.votes.length} of {needed} needed</span></div>
            <div className="h-2.5 rounded-full" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${Math.min(100, (p.votes.length / needed) * 100)}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div></div>
          <p className="text-xs muted">At least {needed} workers must vote, and {p.type === "FEE_CHANGE" || p.type === "WELFARE_PARAM_CHANGE" ? "two-thirds" : "more than half"} must say yes. Voting ends {new Date(p.closesAt).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.</p>
        </div>
        {canVote && <div className="grid gap-3 mt-5">
          <form action={vote.bind(null, p.id, m.id, "yes")}><button className="btn btn-leaf w-full min-h-[58px] text-lg !rounded-2xl"><ThumbsUp size={20} />Yes</button></form>
          <form action={vote.bind(null, p.id, m.id, "no")}><button className="btn btn-danger w-full min-h-[58px] text-lg !rounded-2xl"><ThumbsDown size={20} />No</button></form>
          <form action={vote.bind(null, p.id, m.id, "abstain")}><button className="btn btn-ghost w-full min-h-[52px] !rounded-2xl"><MinusCircle size={18} />Skip this vote</button></form>
          <p className="text-xs muted text-center">Your vote is private.</p>
        </div>}
        {mine && <div className="panel p-4 mt-5 text-sm flex items-center gap-3"><span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: "#E7F6EE", color: "#1D6E49" }}><CheckCircle2 size={18} /></span><div><b>Thanks, your vote is in.</b><div className="text-xs muted">It's private. Only the totals are shown.</div></div></div>}
      </div>
      <WorkerNav q={q} active="/w/vote" />
    </div>
  );
}
