import { notFound } from "next/navigation";
import { resolveWorker } from "@/lib/worker";
import { tally } from "@/lib/governance";
import { vote } from "@/lib/actions";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Status } from "@/components/ui";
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
  return (
    <div className="pb-24">
      <WorkerTop m={m} lang={lang} path={`/w/vote/${p.id}`} />
      <div className="p-5">
        <Status s={p.status} />
        <h1 className="text-xl font-semibold mt-2">{p.title}</h1>
        <p className="text-sm muted mt-2">{p.body}</p>
        <div className="panel p-4 mt-4 text-sm space-y-1">
          <div>Yes <b>{t.yes}</b> · No <b>{t.no}</b> · Abstain <b>{t.abstain}</b></div>
          <div>Turnout {Math.round(t.turnout * 100)}% (quorum {coop.params.quorumPct}%) {t.quorumMet ? "✓" : ""}</div>
          <div>Needs &gt; {t.threshold}% yes · closes {new Date(p.closesAt).toLocaleString("en-IN")}</div>
        </div>
        {canVote && <div className="grid gap-3 mt-5">{(["yes", "no", "abstain"] as const).map((c) => (
          <form key={c} action={vote.bind(null, p.id, m.id, c)}><button className="btn w-full justify-center min-h-[52px] text-lg capitalize" style={{ background: c === "yes" ? "#2F9E6B" : c === "no" ? "#dc2626" : "#78716c" }}>{c}</button></form>))}</div>}
        {mine && <div className="panel p-4 mt-5 text-sm">Your vote is recorded. Receipt: <code className="font-mono">{mine.receipt}</code></div>}
      </div>
      <WorkerNav q={q} lang={lang} active="/w/vote" />
    </div>
  );
}
