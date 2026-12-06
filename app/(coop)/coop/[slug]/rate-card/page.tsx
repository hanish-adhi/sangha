import { loadCoop } from "@/lib/coop";
import { currentPrice } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { createProposal } from "@/lib/actions";
import { PageHead, inr } from "@/components/ui";
import BlockedEdit from "./blocked";
export const dynamic = "force-dynamic";
export default async function RateCard({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop } = await loadCoop(params);
  return (<>
    <PageHead title="Rate card" sub="Prices are set by member vote. Admins can only propose changes." />
    <div className="panel"><table className="dt"><thead><tr><th>Service</th><th>ಕನ್ನಡ</th><th>Current price</th><th>Source</th><th></th></tr></thead><tbody>
      {CATEGORIES.map((c) => { const src = s.rateCards.filter((r) => r.coopId === coop.id && r.categoryKey === c.key).sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0];
        return <tr key={c.key}><td className="font-medium">{c.names.en}</td><td>{c.names.kn}</td><td className="font-semibold tabular-nums">{inr(currentPrice(s, coop.id, c.key))}</td><td className="text-xs muted">{src?.sourceProposalId ? `proposal ${src.sourceProposalId}` : "founding rate card"}</td><td><BlockedEdit coopId={coop.id} /></td></tr>; })}
    </tbody></table></div>
    <form action={createProposal} className="panel p-5 mt-6 grid md:grid-cols-[1fr_140px_2fr_auto] gap-3 items-end">
      <input type="hidden" name="coopId" value={coop.id} /><input type="hidden" name="type" value="RATE_CARD_CHANGE" />
      <label className="text-sm grid gap-1">Service<select name="categoryKey" className="input">{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.names.en}</option>)}</select></label>
      <label className="text-sm grid gap-1">New price ₹<input name="price" type="number" required defaultValue={449} className="input" /></label>
      <label className="text-sm grid gap-1">Reason<input name="body" className="input" placeholder="Why members should support this" /></label>
      <button className="btn btn-saffron">Open proposal</button>
    </form>
  </>);
}
