import { loadCoop } from "@/lib/coop";
import { tally } from "@/lib/governance";
import { closeProposal, createProposal, simulateMemberVotes } from "@/lib/actions";
import { PageHead, Status } from "@/components/ui";
import { Users, Gavel, Sparkles, Plus } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Proposals({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop, members } = await loadCoop(params);
  const voters = members.filter((m) => m.status === "active").length;
  const list = s.proposals.filter((p) => p.coopId === coop.id);
  return (<>
    <PageHead eyebrow="One member, one vote" title="Proposals" sub={`${voters} eligible voters · quorum ${coop.params.quorumPct}% · fee and welfare changes need ⅔`} />
    <div className="space-y-4">
      {list.map((p) => { const t = tally(p, voters, coop.params); const qPct = Math.min(100, (t.turnout * 100 / coop.params.quorumPct) * 100); return (
        <article key={p.id} className="panel p-6" style={p.status === "open" ? { borderLeft: "5px solid #F2A33A" } : undefined}>
          <div className="flex justify-between items-start gap-4"><div><div className="text-xs muted font-mono">{p.id} · {p.type.replaceAll("_", " ").toLowerCase()}</div><h3 className="font-display text-xl font-bold mt-1">{p.title}</h3><p className="text-sm muted mt-1 max-w-2xl">{p.body}</p></div><Status s={p.status} /></div>
          <div className="grid md:grid-cols-[1fr_1fr_auto] gap-6 mt-5 items-end">
            <div><div className="flex justify-between text-xs mb-1.5"><span><b style={{ color: "#1D6E49" }}>{t.yes} yes</b> · <b style={{ color: "#B83B40" }}>{t.no} no</b> · {t.abstain} abstain</span><span className="muted">{t.yesShare.toFixed(0)}% yes · needs &gt;{t.threshold}%</span></div>
              <div className="h-3 rounded-full flex overflow-hidden relative" style={{ background: "#F1EBE0" }}><div style={{ width: `${t.yesShare}%`, background: "#2F9E6B" }} /><div style={{ width: `${t.yes + t.no ? 100 - t.yesShare : 0}%`, background: "#E0565B" }} /><span className="absolute top-0 bottom-0 w-0.5 bg-[#141B3D]" style={{ left: `${t.threshold}%` }} /></div></div>
            <div><div className="flex justify-between text-xs mb-1.5"><span className="font-semibold flex items-center gap-1"><Users size={12} />Quorum</span><span className="muted">{Math.round(t.turnout * 100)}% / {coop.params.quorumPct}%</span></div>
              <div className="h-3 rounded-full" style={{ background: "#F1EBE0" }}><div className="h-3 rounded-full transition-all" style={{ width: `${qPct}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div></div>
            {p.status === "open" && <div className="flex gap-2">
              <form action={simulateMemberVotes.bind(null, p.id)}><button className="btn btn-ghost text-sm !py-2"><Sparkles size={15} />Simulate 20 votes</button></form>
              <form action={closeProposal.bind(null, p.id)}><button className="btn text-sm !py-2"><Gavel size={15} />Close & execute</button></form></div>}
          </div>
        </article>); })}
    </div>
    <form action={createProposal} className="panel p-6 mt-6">
      <div className="font-display text-lg font-bold flex items-center gap-2 mb-4"><Plus size={18} />New proposal</div>
      <div className="grid md:grid-cols-[200px_1fr_140px_auto] gap-3 items-end">
        <input type="hidden" name="coopId" value={coop.id} />
        <label className="text-sm font-medium grid gap-1.5">Type<select name="type" className="input"><option value="FEE_CHANGE">Booking fee</option><option value="WELFARE_PARAM_CHANGE">Welfare %</option><option value="FREE_TEXT">Free text</option></select></label>
        <label className="text-sm font-medium grid gap-1.5">Reason<input name="body" className="input" placeholder="Explain the proposal" /></label>
        <label className="text-sm font-medium grid gap-1.5">Value<input name="bookingFee" type="number" defaultValue={10} className="input" /><input type="hidden" name="welfarePct" value="4" /></label>
        <button className="btn btn-saffron">Open proposal</button>
      </div>
    </form>
  </>);
}
