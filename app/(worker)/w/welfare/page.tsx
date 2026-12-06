import { resolveWorker } from "@/lib/worker";
import { balance } from "@/lib/ledger";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { inr } from "@/components/ui";
import { ShieldCheck } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Welfare({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const fund = balance(s.ledger.filter((e) => e.coopId === m.coopId), "welfare");
  return (
    <div className="pb-24">
      <WorkerTop m={m} lang={lang} path="/w/welfare" />
      <div className="p-5 space-y-4">
        <div className="panel p-5"><div className="text-xs muted">Coop welfare fund</div><div className="text-3xl font-semibold" style={{ color: "#2F9E6B" }}>{inr(fund)}</div></div>
        <div className="panel p-5"><div className="flex items-center gap-2 font-semibold"><ShieldCheck color="#2F9E6B" /> Collective accident cover</div><p className="text-sm muted mt-1">Active automatically whenever one of your jobs is in progress.</p></div>
        <div className="panel p-5"><div className="font-semibold">Scheme linkage <span className="chip ml-1">mock</span></div>
          <ul className="text-sm mt-2 space-y-1"><li>e-Shram UAN: {m.eShramNo ?? <span className="muted">not added</span>}</li><li>PMSBY (accident): eligibility checklist ✓</li><li>PM-JAY (health): check pending</li></ul></div>
        <button className="btn w-full justify-center min-h-[52px]">File a welfare claim</button>
      </div>
      <WorkerNav q={q} lang={lang} active="/w/welfare" />
    </div>
  );
}
