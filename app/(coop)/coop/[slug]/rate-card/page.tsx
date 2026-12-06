import { loadCoop } from "@/lib/coop";
import { currentPrice } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { createProposal } from "@/lib/actions";
import { CatIcon, PageHead, inr } from "@/components/ui";
import BlockedEdit from "./blocked";
import { Lock, Vote } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function RateCard({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop } = await loadCoop(params);
  return (<>
    <PageHead eyebrow="Governance-enforced" title="Rate card" sub="Prices are set by member vote. Admins can only propose changes." />
    <div className="rounded-2xl p-4 mb-5 flex items-center gap-3 text-sm" style={{ background: "#EEF0FA" }}><Lock size={18} color="#1E2A5A" /><span>Direct edits are blocked by the <b>server</b>, not only hidden in the UI. Every attempt is logged.</span></div>
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      {CATEGORIES.map((c) => { const src = s.rateCards.filter((r) => r.coopId === coop.id && r.categoryKey === c.key).sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0]; return (
        <div key={c.key} className="panel p-5">
          <div className="flex items-center gap-3"><CatIcon k={c.key} size={46} /><div><div className="font-bold">{c.names.en}</div><div className="text-xs muted">{c.names.kn} · {c.names.hi}</div></div></div>
          <div className="font-display text-4xl font-extrabold mt-4">{inr(currentPrice(s, coop.id, c.key))}</div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t hair">
            {src?.sourceProposalId ? <span className="chip" style={{ background: "#E7F6EE", color: "#1D6E49" }}><Vote size={12} />voted · {src.sourceProposalId}</span> : <span className="text-xs muted">founding rate card</span>}
            <BlockedEdit coopId={coop.id} />
          </div>
        </div>); })}
    </div>
    <form action={createProposal} className="panel p-6 mt-6" style={{ background: "linear-gradient(135deg,#FEF4E6,#ffffff 60%)" }}>
      <div className="font-display text-lg font-bold flex items-center gap-2"><Vote size={18} />Propose a new rate</div>
      <p className="text-sm muted mb-4">Members vote for {coop.params.votingHours} h. If it passes, the new rate goes live automatically.</p>
      <div className="grid md:grid-cols-[1fr_140px_2fr_auto] gap-3 items-end">
        <input type="hidden" name="coopId" value={coop.id} /><input type="hidden" name="type" value="RATE_CARD_CHANGE" />
        <label className="text-sm font-medium grid gap-1.5">Service<select name="categoryKey" className="input">{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.names.en}</option>)}</select></label>
        <label className="text-sm font-medium grid gap-1.5">New price ₹<input name="price" type="number" required defaultValue={449} className="input" /></label>
        <label className="text-sm font-medium grid gap-1.5">Reason<input name="body" className="input" placeholder="Why members should support this" /></label>
        <button className="btn btn-saffron">Open proposal</button>
      </div>
    </form>
  </>);
}
