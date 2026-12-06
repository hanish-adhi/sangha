import { loadCoop } from "@/lib/coop";
import { tally } from "@/lib/governance";
import { closeProposal, createProposal, simulateMemberVotes } from "@/lib/actions";
import { PageHead, Status } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Proposals({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop, members } = await loadCoop(params);
  const voters = members.filter((m) => m.status === "active").length;
  const list = s.proposals.filter((p) => p.coopId === coop.id);
  return (<>
    <PageHead title="Proposals" sub={`One member, one vote · ${voters} eligible voters · quorum ${coop.params.quorumPct}% · fee/welfare changes need ⅔`} />
    <div className="space-y-4">
      {list.map((p) => { const t = tally(p, voters, coop.params); const qPct = Math.min(100, (t.turnout * 100 / coop.params.quorumPct) * 100); return (
        <article key={p.id} className="panel p-5">
          <div className="flex justify-between items-start"><div><div className="text-xs muted font-mono">{p.id} · {p.type}</div><h3 className="text-lg font-semibold">{p.title}</h3><p className="text-sm muted mt-1 max-w-2xl">{p.body}</p></div><Status s={p.status} /></div>
          <div className="grid md:grid-cols-2 gap-6 mt-4 text-sm">
            <div><div className="flex justify-between"><span>Yes {t.yes} · No {t.no} · Abstain {t.abstain}</span><span>{t.yesShare.toFixed(0)}% yes (needs &gt;{t.threshold}%)</span></div>
              <div className="h-3 rounded-full mt-1 flex overflow-hidden" style={{ background: "var(--line)" }}><div style={{ width: `${t.yesShare}%`, background: "#2F9E6B" }} /><div style={{ width: `${t.yes + t.no ? 100 - t.yesShare : 0}%`, background: "#dc2626" }} /></div></div>
            <div><div className="flex justify-between"><span>Quorum meter</span><span>{Math.round(t.turnout * 100)}% / {coop.params.quorumPct}%</span></div>
              <div className="h-3 rounded-full mt-1" style={{ background: "var(--line)" }}><div className="h-3 rounded-full" style={{ width: `${qPct}%`, background: t.quorumMet ? "#2F9E6B" : "#F2A33A" }} /></div></div>
          </div>
          {p.status === "open" && <div className="flex gap-2 mt-4">
            <form action={simulateMemberVotes.bind(null, p.id)}><button className="btn btn-ghost text-sm">Simulate 20 member votes</button></form>
            <form action={closeProposal.bind(null, p.id)}><button className="btn text-sm">Close voting & execute</button></form></div>}
        </article>); })}
    </div>
    <form action={createProposal} className="panel p-5 mt-6 grid md:grid-cols-[200px_1fr_140px_auto] gap-3 items-end">
      <input type="hidden" name="coopId" value={coop.id} />
      <label className="text-sm grid gap-1">Type<select name="type" className="input"><option value="FEE_CHANGE">Booking fee</option><option value="WELFARE_PARAM_CHANGE">Welfare %</option><option value="FREE_TEXT">Free text</option></select></label>
      <label className="text-sm grid gap-1">Title / reason<input name="body" className="input" placeholder="Explain the proposal" /></label>
      <label className="text-sm grid gap-1">Value<input name="bookingFee" type="number" defaultValue={10} className="input" /><input type="hidden" name="welfarePct" value="4" /></label>
      <button className="btn btn-saffron">Open proposal</button>
    </form>
  </>);
}
