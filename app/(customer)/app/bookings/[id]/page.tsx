import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { FLOW } from "@/lib/booking/state";
import { rateBooking } from "@/lib/actions";
import AutoRefresh from "@/components/AutoRefresh";
import { Avatar, CatIcon, Status, inr } from "@/components/ui";
import { ShieldCheck, Star, Wallet, Search, UserCheck, Bike, Hammer, CheckCircle2, BadgeIndianRupee, Smartphone, KeyRound } from "lucide-react";

export const dynamic = "force-dynamic";
const META: Record<string, { label: string; I: typeof Wallet }> = {
  PAID: { label: "Payment received and held safely until the job is done", I: Wallet }, OFFERING: { label: "Finding the right worker for you", I: Search }, ASSIGNED: { label: "Worker confirmed", I: UserCheck },
  EN_ROUTE: { label: "On the way to you", I: Bike }, STARTED: { label: "Job started", I: Hammer }, COMPLETED: { label: "Job finished", I: CheckCircle2 }, SETTLED: { label: "Worker paid the full price", I: BadgeIndianRupee },
};
export default async function Track({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = db(), b = s.bookings.find((x) => x.id === id);
  if (!b) notFound();
  const m = s.members.find((x) => x.id === b.assignedMemberId);
  const pending = b.offers.find((o) => o.response === "pending");
  const reached = new Map(b.timeline.map((t) => [t.status, t.at]));
  const currentIdx = FLOW.findIndex((f) => !reached.has(f));
  const cat = CATEGORIES.find((c) => c.key === b.categoryKey)!;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 animate-rise">
      <AutoRefresh />
      <div className="panel p-6 md:p-8">
        <div className="flex flex-wrap sm:flex-nowrap justify-between items-start gap-4">
          <div className="flex items-center gap-4"><CatIcon k={b.categoryKey} size={56} /><div>
            <div className="text-xs muted">Booking</div>
            <h1 className="font-display text-3xl font-bold">{cat.names.en}</h1>
            <div className="muted text-sm">{b.address} · {new Date(b.slot).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div></div></div>
          <Status s={b.status} />
        </div>
        <ol className="mt-10 space-y-0" aria-label="Job progress">
          {FLOW.map((st, i) => { const at = reached.get(st); const isNow = i === currentIdx; const { label, I } = META[st]; return (
            <li key={st} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${isNow ? "animate-pulse-ring" : ""}`} style={{ background: at ? "#2F9E6B" : isNow ? "#FEF4E6" : "#F4F1EA", color: at ? "white" : isNow ? "#A8600B" : "#9A9AA5" }}><I size={18} /></span>
                {i < FLOW.length - 1 && <span className="w-0.5 flex-1 min-h-6 my-1 rounded" style={{ background: at ? "#2F9E6B" : "var(--line)" }} />}
              </div>
              <div className="pb-6 pt-2">
                <div className={at ? "font-semibold" : isNow ? "font-semibold" : "muted"}>{label}</div>
                {at && <div className="text-xs muted">{new Date(at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</div>}
                {st === "OFFERING" && pending && !b.assignedMemberId && <div className="mt-2 rounded-xl px-3 py-2 text-sm flex flex-wrap items-center gap-x-2" style={{ background: "#FEF4E6", color: "#7A4708" }}>We've asked a worker and are waiting for them to accept. <Link className="font-semibold underline inline-flex items-center gap-1" href={`/w?m=${pending.memberId}`}><Smartphone size={13} />See the worker's phone (demo)</Link></div>}
              </div>
            </li>); })}
        </ol>
      </div>
      <aside className="space-y-4">
        <div className="ink-block rounded-[18px] p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 dots opacity-20" aria-hidden />
          <div className="relative"><div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest opacity-80"><KeyRound size={14} />Your start code</div>
            <div className="flex justify-center gap-2 mt-4">{b.otp.split("").map((d, i) => <span key={i} className="w-12 h-14 rounded-xl grid place-items-center font-display text-3xl font-bold" style={{ background: "#ffffff1a" }}>{d}</span>)}</div><p className="text-xs opacity-75 mt-3">Give this to the worker when they arrive. The job can't start without it.</p></div>
        </div>
        {m ? <div className="panel p-5"><div className="eyebrow muted">Your worker</div>
          <div className="flex items-center gap-3 mt-3"><Avatar name={m.name} size={48} /><div><div className="font-bold text-lg">{m.name}</div><div className="text-sm muted flex items-center gap-1"><Star size={13} fill="#F2A33A" color="#F2A33A" />{m.stats.rating.toFixed(1)} · {m.skills.join(", ")}</div></div></div>
          {b.status === "STARTED" && <div className="mt-4 rounded-xl px-3 py-2 text-sm font-semibold flex items-center gap-2" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ShieldCheck size={16} />Insured while working on your job</div>}</div>
          : <div className="panel p-5 text-sm muted">You'll see your worker's name and rating here as soon as they accept.</div>}
        <div className="panel p-5"><div className="eyebrow muted mb-3">Where your money goes</div>
          <div className="font-mono text-sm space-y-1.5"><div className="flex" style={{ color: "#1D6E49" }}><span>To the worker</span><span className="leader" /><b>{inr(b.price.service)}</b></div><div className="flex"><span>Support fund</span><span className="leader" />{inr(b.price.welfare)}</div><div className="flex"><span>Booking fee</span><span className="leader" />{inr(b.price.fee)}</div>
            <div className="flex font-bold border-t hair pt-2 mt-2"><span>Total</span><span className="leader" />{inr(b.price.total)}</div></div></div>
        {b.status === "SETTLED" && <div className="panel p-5"><div className="font-semibold">How was the job?</div><div className="flex gap-1 mt-3">{[1, 2, 3, 4, 5].map((n) => <form key={n} action={rateBooking.bind(null, b.id, n)}><button aria-label={`Rate ${n} stars`} className="p-1 rounded-lg hover:bg-[#FEF4E6] transition-colors cursor-pointer"><Star size={30} fill={b.rating && n <= b.rating ? "#F2A33A" : "none"} color="#F2A33A" /></button></form>)}</div>
          {b.rating && <div className="text-sm muted mt-2">Thanks for rating your worker!</div>}</div>}
      </aside>
    </div>
  );
}
