import { loadCoop } from "@/lib/coop";
import { CATEGORIES } from "@/lib/seed";
import AutoRefresh from "@/components/AutoRefresh";
import { Avatar, CatIcon, PageHead, inr } from "@/components/ui";
import { Radio } from "lucide-react";
import { STATUS_LABEL } from "@/lib/labels";
export const dynamic = "force-dynamic";
const COLS = [["OFFERING", "#F2A33A"], ["ASSIGNED", "#1E2A5A"], ["EN_ROUTE", "#3451C7"], ["STARTED", "#0B7285"], ["SETTLED", "#2F9E6B"]] as const;
export default async function Dispatch({ params }: { params: Promise<{ slug: string }> }) {
  const { s, bookings } = await loadCoop(params);
  const recent = bookings.filter((b) => b.customerName !== "Historical");
  const shown = [...recent, ...bookings.filter((b) => b.customerName === "Historical").slice(-6)];
  return (<>
    <AutoRefresh />
    <PageHead title="Live jobs" sub="Every job from booking to payment. This page updates by itself."><span className="chip !py-1.5 !px-3" style={{ background: "#E7F6EE", color: "#1D6E49" }}><Radio size={13} className="animate-pulse" />Live</span></PageHead>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {COLS.map(([c, color]) => { const items = shown.filter((b) => b.status === c); return (
        <div key={c} className="rounded-2xl p-2.5 min-h-[280px]" style={{ background: "#F4EFE6" }}>
          <div className="flex items-center justify-between px-2 py-1.5"><span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"><span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />{STATUS_LABEL[c]}</span><span className="chip bg-white">{items.length}</span></div>
          <div className="space-y-2 mt-1">{items.map((b) => { const m = s.members.find((x) => x.id === b.assignedMemberId); const off = b.offers.find((o) => o.response === "pending"); return (
            <div key={b.id} className="bg-white rounded-xl p-3 text-sm border hair" style={{ borderLeft: `4px solid ${color}` }}>
              <div className="flex items-center gap-2"><CatIcon k={b.categoryKey} size={28} /><div className="font-semibold">{CATEGORIES.find((k) => k.key === b.categoryKey)?.names.en}</div></div>
              <div className="text-xs muted mt-1.5 truncate">{b.address}</div>
              <div className="flex items-center justify-between mt-2.5">{m ? <span className="flex items-center gap-1.5 text-xs font-medium"><Avatar name={m.name} size={20} />{m.name.split(" ")[0]}</span> : off ? <span className="text-xs font-medium" style={{ color: "#A8600B" }}>Waiting for a reply</span> : <span />}<span className="text-xs font-semibold">{inr(b.price.service)}</span></div>
            </div>); })}
            {!items.length && <div className="text-xs muted text-center py-6">No jobs</div>}</div>
        </div>); })}
    </div>
  </>);
}
