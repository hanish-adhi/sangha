import { resolveWorker } from "@/lib/worker";
import { balance } from "@/lib/ledger";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { inr } from "@/components/ui";
import { ShieldCheck, HeartPulse, FileText, CheckCircle2, Clock3 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Welfare({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { s, m, q } = resolveWorker(await searchParams);
  const fund = balance(s.ledger.filter((e) => e.coopId === m.coopId), "welfare");
  return (
    <div className="pb-28">
      <WorkerTop m={m} />
      <div className="p-4 space-y-4">
        <h1 className="font-display text-2xl font-bold">Your benefits</h1>
        <div className="rounded-[22px] p-5 text-white relative overflow-hidden" style={{ background: "linear-gradient(150deg,#2F9E6B,#1D6E49)" }}>
          <HeartPulse className="absolute -right-4 -bottom-4 opacity-15" size={130} aria-hidden />
          <div className="text-sm opacity-85">Shared support fund</div><div className="font-display text-5xl font-extrabold mt-1">{inr(fund)}</div>
          <div className="text-sm opacity-90 mt-1">A small part of every booking goes here to help workers in need.</div>
        </div>
        <div className="panel p-5 flex gap-3"><span className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ShieldCheck size={20} /></span>
          <div><div className="font-bold">Accident insurance</div><p className="text-sm muted mt-0.5">You're covered automatically whenever you're working on a job. Nothing to sign up for.</p></div></div>
        <div className="panel p-5">
          <div className="font-bold">Government schemes</div>
          <p className="text-xs muted mt-0.5">Shown for demo only, not yet connected.</p>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-center gap-2.5">{m.eShramNo ? <CheckCircle2 size={18} color="#2F9E6B" /> : <Clock3 size={18} color="#A8600B" />}Worker ID card (e-Shram)<span className="ml-auto muted text-xs">{m.eShramNo ? "Added" : "Not added"}</span></li>
            <li className="flex items-center gap-2.5"><CheckCircle2 size={18} color="#2F9E6B" />Accident insurance scheme<span className="ml-auto muted text-xs">You qualify</span></li>
            <li className="flex items-center gap-2.5"><Clock3 size={18} color="#A8600B" />Health insurance scheme<span className="ml-auto muted text-xs">Checking</span></li>
          </ul>
        </div>
        <button className="btn w-full min-h-[56px] !rounded-2xl text-base"><FileText size={18} />Ask for help from the fund</button>
      </div>
      <WorkerNav q={q} active="/w/welfare" />
    </div>
  );
}
