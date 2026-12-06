import { resolveWorker } from "@/lib/worker";
import { balance } from "@/lib/ledger";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { inr } from "@/components/ui";
import { ShieldCheck, HeartPulse, FileText, CheckCircle2, Clock3, BadgeInfo } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Welfare({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const fund = balance(s.ledger.filter((e) => e.coopId === m.coopId), "welfare");
  return (
    <div className="pb-28">
      <WorkerTop m={m} lang={lang} path="/w/welfare" />
      <div className="p-4 space-y-4">
        <div className="rounded-[22px] p-5 text-white relative overflow-hidden" style={{ background: "linear-gradient(150deg,#2F9E6B,#1D6E49)" }}>
          <HeartPulse className="absolute -right-4 -bottom-4 opacity-15" size={130} aria-hidden />
          <div className="text-sm opacity-85">Coop welfare fund</div><div className="font-display text-5xl font-extrabold mt-1">{inr(fund)}</div>
          <div className="text-xs opacity-80 mt-1">Grows 3% with every booking</div>
        </div>
        <div className="panel p-5 flex gap-3"><span className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ShieldCheck size={20} /></span>
          <div><div className="font-bold">Collective accident cover</div><p className="text-sm muted mt-0.5">Active automatically whenever one of your jobs is in progress.</p></div></div>
        <div className="panel p-5">
          <div className="flex items-center justify-between"><div className="font-bold">Scheme linkage</div><span className="chip" style={{ background: "#FEF4E6", color: "#A8600B" }}><BadgeInfo size={12} />mock</span></div>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-center gap-2.5">{m.eShramNo ? <CheckCircle2 size={18} color="#2F9E6B" /> : <Clock3 size={18} color="#A8600B" />}e-Shram UAN <span className="ml-auto muted font-mono text-xs">{m.eShramNo ?? "not added"}</span></li>
            <li className="flex items-center gap-2.5"><CheckCircle2 size={18} color="#2F9E6B" />PMSBY accident insurance <span className="ml-auto muted text-xs">eligible</span></li>
            <li className="flex items-center gap-2.5"><Clock3 size={18} color="#A8600B" />PM-JAY health cover <span className="ml-auto muted text-xs">check pending</span></li>
          </ul>
        </div>
        <button className="btn w-full min-h-[56px] !rounded-2xl text-base"><FileText size={18} />File a welfare claim</button>
      </div>
      <WorkerNav q={q} lang={lang} active="/w/welfare" />
    </div>
  );
}
