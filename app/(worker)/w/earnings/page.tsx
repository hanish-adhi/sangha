import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { Spark } from "@/components/charts";
import { inr } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Earnings({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const rows = s.ledger.filter((e) => e.account === `worker:${m.id}`).sort((a, b) => b.at.localeCompare(a.at));
  const total = rows.reduce((a, e) => a + e.credit - e.debit, 0);
  const byDay = new Map<string, number>(); rows.forEach((e) => byDay.set(e.at.slice(0, 10), (byDay.get(e.at.slice(0, 10)) ?? 0) + e.credit));
  const spark = [...byDay.entries()].sort().map(([d, v]) => ({ d, v }));
  return (
    <div className="pb-24">
      <WorkerTop m={m} lang={lang} path="/w/earnings" />
      <div className="p-5">
        <div className="text-xs muted">{t(lang, "earnings")} · ledger balance</div><div className="text-4xl font-semibold">{inr(total)}</div>
        {spark.length > 1 && <Spark data={spark} />}
        <table className="dt mt-4"><thead><tr><th>Date</th><th>Memo</th><th className="text-right">₹</th></tr></thead><tbody>
          {rows.map((e) => <tr key={e.id}><td>{new Date(e.at).toLocaleDateString("en-IN")}</td><td className="text-xs">{e.memo}<div className="muted">{e.bookingId}</div></td><td className="text-right font-semibold" style={{ color: "#2F9E6B" }}>+{e.credit}</td></tr>)}
          {!rows.length && <tr><td colSpan={3} className="muted text-center py-6">No payouts yet</td></tr>}
        </tbody></table>
        <p className="text-xs muted mt-3">Payout status: settled weekly to your UPI (simulated).</p>
      </div>
      <WorkerNav q={q} lang={lang} active="/w/earnings" />
    </div>
  );
}
