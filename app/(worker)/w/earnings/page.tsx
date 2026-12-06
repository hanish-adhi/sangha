import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Spark } from "@/components/charts";
import { inr } from "@/components/ui";
import { ArrowDownLeft, Landmark } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Earnings({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const rows = s.ledger.filter((e) => e.account === `worker:${m.id}`).sort((a, b) => b.at.localeCompare(a.at));
  const total = rows.reduce((a, e) => a + e.credit - e.debit, 0);
  const byDay = new Map<string, number>(); rows.forEach((e) => byDay.set(e.at.slice(0, 10), (byDay.get(e.at.slice(0, 10)) ?? 0) + e.credit));
  const spark = [...byDay.entries()].sort().map(([d, v]) => ({ d, v }));
  return (
    <div className="pb-28">
      <WorkerTop m={m} lang={lang} path="/w/earnings" />
      <div className="p-4 space-y-4">
        <div className="panel p-5 overflow-hidden">
          <div className="text-sm muted">{t(lang, "earnings")} · ledger balance</div>
          <div className="font-display text-5xl font-extrabold mt-1" style={{ color: "#1D6E49" }}>{inr(total)}</div>
          <div className="text-xs muted mt-1">100% of every service price · no deductions</div>
          {spark.length > 1 && <div className="-mx-5 -mb-5 mt-3"><Spark data={spark} /></div>}
        </div>
        <div className="panel p-4 flex items-center gap-3"><span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: "#EEF0FA", color: "#1E2A5A" }}><Landmark size={18} /></span><div className="text-sm flex-1"><b>Next payout:</b> Monday to UPI<div className="text-xs muted">weekly batch, approved by the coop (simulated)</div></div></div>
        <div className="panel divide-y divide-[#E9E2D6]">
          {rows.map((e) => (
            <div key={e.id} className="flex items-center gap-3 p-4">
              <span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ArrowDownLeft size={18} /></span>
              <div className="flex-1 min-w-0"><div className="text-sm font-semibold">{e.memo}</div><div className="text-xs muted font-mono truncate">{new Date(e.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {e.bookingId}</div></div>
              <div className="font-display font-bold text-lg" style={{ color: "#1D6E49" }}>+{inr(e.credit)}</div>
            </div>))}
          {!rows.length && <div className="muted text-center p-8 text-sm">No payouts yet</div>}
        </div>
      </div>
      <WorkerNav q={q} lang={lang} active="/w/earnings" />
    </div>
  );
}
