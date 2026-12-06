import { loadCoop } from "@/lib/coop";
import { tally } from "@/lib/governance";
import { closeProposal, createProposal, simulateMemberVotes } from "@/lib/actions";
import { PageHead, Status } from "@/components/ui";
import { Users, Gavel, Sparkles, Plus } from "lucide-react";
import { PROPOSAL_KIND } from "@/lib/labels";
export const dynamic = "force-dynamic";
export default async function Proposals({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop, members } = await loadCoop(params);
  const voters = members.filter((m) => m.status === "active").length;
  const list = s.proposals.filter((p) => p.coopId === coop.id);
  return (<>
    <PageHead title="Votes" sub={`Your ${voters} workers decide prices and rules together, one vote each. A vote counts once at least ${Math.ceil(coop.params.quorumPct / 100 * voters)} workers take part.`} />
    <div className="space-y-4">
      {list.map((p) => { const t = tally(p, voters, coop.params); const qPct = Math.min(100, (t.turnout * 100 / coop.params.quorumPct) * 100); const needed = Math.ceil(coop.params.quorumPct / 100 * voters); return (
        <article key={p.id} className="panel p-6" style={p.status === "open" ? { borderLeft: "5px solid #F2A33A" } : undefined}>
          <div className="flex justify-between items-start gap-4"><div><div className="text-xs muted">{PROPOSAL_KIND[p.type]}</div><h3 className="font-display text-xl font-bold mt-1">{p.title}</h3><p className="text-sm muted mt-1 max-w-2xl">{p.body}</p></div><Status s={p.status} /></div>
          <div className="grid md:grid-cols-2 gap-6 mt-5 items-end">
            <div><div className="flex justify-between text-xs mb-1.5"><span><b style={{ color: "#1D6E49" }}>{t.yes} yes</b> · <b style={{ color: "#B83B40" }}>{t.no} no</b> · {t.abstain} abstain</span><span className="muted">{t.yesShare.toFixed(0)}% yes · needs {t.threshold > 60 ? "two-thirds" : "more than half"}</span></div>
              <div className="h-3 rounded-full flex overflow-hidden relative" style={{ background: "#F1EBE0" }}><div style={{ width: `${t.yesShare}%`, background: "#2F9E6B" }} /><div style={{ width: `${t.yes + t.no ? 100 - t.yesShare : 0}%`, background: "#E0565B" }} /><span className="absolute top-0 bottom-0 w-0.5 bg-[#141B3D]" style={{ left: `${t.threshold}%` }} /></div></div>
            <div><div className="flex justify-between text-xs mb-1.5"><span className="font-semibold flex items-center gap-1"><Users size={12} />Workers who voted</span><span className="muted">{p.votes.length} of {needed} needed</span></div>
              <div className="h-3 rounded-full" style={{ background: "#F1EBE0" }}><div className="h-3 rounded-full transition-all" style={{ width: `${qPct}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div></div>
            {p.status === "open" && <div className="flex flex-wrap gap-2 md:col-span-2">
              <form action={simulateMemberVotes.bind(null, p.id)}><button className="btn btn-ghost text-sm !py-2"><Sparkles size={15} />Add 20 sample votes</button></form>
              <form action={closeProposal.bind(null, p.id)}><button className="btn text-sm !py-2"><Gavel size={15} />End vote now</button></form></div>}
          </div>
        </article>); })}
    </div>
    <form action={createProposal} className="panel p-6 mt-6">
      <div className="font-display text-lg font-bold flex items-center gap-2 mb-4"><Plus size={18} />Start a new vote</div>
      <div className="grid md:grid-cols-[200px_1fr_140px_auto] gap-3 items-end">
        <input type="hidden" name="coopId" value={coop.id} />
        <label className="text-sm font-medium grid gap-1.5">Type<select name="type" className="input"><option value="FEE_CHANGE">Change booking fee</option><option value="WELFARE_PARAM_CHANGE">Change support fund share</option><option value="FREE_TEXT">Something else</option></select></label>
        <label className="text-sm font-medium grid gap-1.5">What and why<input name="body" className="input" placeholder="Explain it in a sentence" /></label>
        <label className="text-sm font-medium grid gap-1.5">New amount (₹ or %)<input name="amount" type="number" min={0} defaultValue={10} className="input" /></label>
        <button className="btn btn-saffron">Start vote</button>
      </div>
    </form>
  </>);
}
