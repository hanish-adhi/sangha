import { loadCoop } from "@/lib/coop";
import { CATEGORIES } from "@/lib/seed";
import AutoRefresh from "@/components/AutoRefresh";
import { PageHead, inr } from "@/components/ui";
export const dynamic = "force-dynamic";
const COLS = ["OFFERING", "ASSIGNED", "EN_ROUTE", "STARTED", "SETTLED"] as const;
export default async function Dispatch({ params }: { params: Promise<{ slug: string }> }) {
  const { s, bookings } = await loadCoop(params);
  const recent = bookings.filter((b) => b.customerName !== "Historical" || b.status !== "SETTLED").slice(0, 60);
  const shown = recent.length ? recent : bookings.slice(-8);
  return (<>
    <AutoRefresh />
    <PageHead title="Dispatch board" sub="Live, refreshes every 3 s. Manual overrides are written to the audit log." />
    <div className="grid grid-cols-5 gap-3">
      {COLS.map((c) => { const items = shown.filter((b) => b.status === c); return (
        <div key={c} className="rounded-xl p-2" style={{ background: "var(--line)" }}>
          <div className="text-xs font-semibold uppercase tracking-wider px-2 py-1 flex justify-between">{c.replace("_", " ")}<span>{items.length}</span></div>
          <div className="space-y-2 mt-1">{items.map((b) => { const m = s.members.find((x) => x.id === b.assignedMemberId); const off = b.offers.find((o) => o.response === "pending"); return (
            <div key={b.id} className="panel p-3 text-sm"><div className="font-semibold">{CATEGORIES.find((k) => k.key === b.categoryKey)?.names.en}</div>
              <div className="text-xs muted">{b.address}</div><div className="text-xs mt-1">{m ? m.name : off ? `offer → rank #${off.rank}` : "—"}</div>
              <div className="text-xs muted">{inr(b.price.service)} · score {b.assignment?.score.toFixed(2) ?? "–"}</div></div>); })}</div>
        </div>); })}
    </div>
  </>);
}
