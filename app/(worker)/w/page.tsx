import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { CATEGORIES } from "@/lib/seed";
import { haversineKm } from "@/lib/matching";
import { respondOffer, workerStep } from "@/lib/actions";
import AutoRefresh from "@/components/AutoRefresh";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { CatIcon, inr } from "@/components/ui";
import { MapPin, Clock, ShieldCheck, HelpCircle, Check, X, Navigation, Coffee, Play } from "lucide-react";

export const dynamic = "force-dynamic";
const JOB_STEPS = ["ASSIGNED", "EN_ROUTE", "STARTED"] as const;
const STEP_HINT: Record<string, string> = { ASSIGNED: "Tap below when you leave for the job.", EN_ROUTE: "When you arrive, ask the customer for their 4-digit start code.", STARTED: "You're covered by accident insurance until you finish." };
export default async function WorkerHome({ searchParams }: { searchParams: Promise<{ m?: string; wrong?: string }> }) {
  const sp = await searchParams;
  const { s, m, q } = resolveWorker(sp);
  const offers = s.bookings.filter((b) => b.offers.some((o) => o.memberId === m.id && o.response === "pending"));
  const active = s.bookings.find((b) => b.assignedMemberId === m.id && ["ASSIGNED", "EN_ROUTE", "STARTED"].includes(b.status));
  const cat = (k: string) => CATEGORIES.find((c) => c.key === k)!.names.en;
  return (
    <div className="pb-28">
      <AutoRefresh ms={2500} />
      <WorkerTop m={m} stats />
      <div className="px-4 mt-5 space-y-4">
        {offers.map((b) => (
          <section key={b.id} className="rounded-[24px] overflow-hidden bg-white border-2 animate-rise" style={{ borderColor: "#F2A33A", boxShadow: "0 18px 40px -18px #F2A33A99" }} aria-label="New job offer">
            <div className="px-5 py-3 flex items-center justify-between" style={{ background: "#FEF4E6" }}>
              <span className="eyebrow" style={{ color: "#A8600B" }}>● New job for you</span>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3"><CatIcon k={b.categoryKey} size={52} /><div><div className="font-display text-2xl font-bold leading-tight">{cat(b.categoryKey)}</div>
                <div className="flex gap-3 text-sm muted mt-0.5"><span className="flex gap-1 items-center"><MapPin size={14} />{haversineKm(m.home, b.location).toFixed(1)} km away</span><span className="flex gap-1 items-center"><Clock size={14} />{new Date(b.slot).toLocaleString("en-IN", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span></div></div></div>
              <div className="mt-5 rounded-2xl p-4" style={{ background: "#E7F6EE" }}><div className="text-sm" style={{ color: "#1D6E49" }}>You'll get the full amount</div><div className="font-display text-5xl font-extrabold" style={{ color: "#1D6E49" }}>{inr(b.price.service)}</div></div>
              <div className="grid grid-cols-[1fr_1.4fr] gap-3 mt-5">
                <form action={respondOffer.bind(null, b.id, m.id, false)}><button className="w-full min-h-[58px] rounded-2xl border-2 hair font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F4F1EA] transition-colors"><X size={20} />No thanks</button></form>
                <form action={respondOffer.bind(null, b.id, m.id, true)}><button className="w-full min-h-[58px] rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-2 cursor-pointer animate-pulse-ring transition-colors hover:bg-[#28895c]" style={{ background: "#2F9E6B" }}><Check size={22} />Take this job</button></form>
              </div>
              <p className="text-xs muted text-center mt-3">Saying no won't count against you.</p>
              <Link href={`/w/why/${b.id}${q}`} className="flex items-center justify-center gap-1.5 text-sm mt-3 font-semibold cursor-pointer" style={{ color: "#2B3B86" }}><HelpCircle size={16} />Why did I get this job?</Link>
            </div>
          </section>
        ))}
        {active && (
          <section className="panel p-5 animate-rise" aria-label="Your current job">
            <div className="eyebrow muted">Your current job</div>
            <div className="flex items-center gap-3 mt-3"><CatIcon k={active.categoryKey} size={48} /><div><div className="font-display text-xl font-bold">{cat(active.categoryKey)}</div><div className="text-sm muted">{active.customerName} · {active.address}</div></div></div>
            <div className="flex items-center gap-1.5 mt-5" aria-label="Job progress">{JOB_STEPS.map((st, i) => { const idx = JOB_STEPS.indexOf(active.status as typeof JOB_STEPS[number]); return <span key={st} className="flex-1 h-2 rounded-full" style={{ background: i <= idx ? "#2F9E6B" : "var(--line)" }} />; })}</div>
            <p className="text-sm muted mt-3">{STEP_HINT[active.status]}</p>
            {active.status === "STARTED" && <div className="mt-3 rounded-xl px-3 py-2.5 text-sm font-semibold flex items-center gap-2" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ShieldCheck size={18} />Accident insurance is on</div>}
            <form action={workerStep.bind(null, active.id, m.id)} className="mt-5 grid gap-3">
              {active.status === "EN_ROUTE" && <label className="text-sm font-semibold">Customer's start code<input name="otp" inputMode="numeric" maxLength={4} autoComplete="one-time-code" className="input text-center !text-4xl font-display font-bold tracking-[.5em] mt-2 !py-4" placeholder="••••" />{sp.wrong && <span role="alert" className="block mt-2 text-sm" style={{ color: "#B83B40" }}>That code isn't right. Please check it with the customer and try again.</span>}</label>}
              <button className="btn btn-leaf w-full min-h-[58px] text-lg !rounded-2xl">{active.status === "ASSIGNED" ? <><Navigation size={20} />I'm on my way</> : active.status === "EN_ROUTE" ? <><Play size={20} />Start the job</> : <><Check size={20} />Job finished</>}</button>
            </form>
          </section>
        )}
        {!offers.length && !active && (
          <div className="panel p-8 text-center"><span className="w-16 h-16 rounded-2xl grid place-items-center mx-auto" style={{ background: "#EEF0FA", color: "#1E2A5A" }}><Coffee size={28} /></span>
            <p className="mt-4 font-semibold">No new jobs right now</p><p className="text-sm muted mt-1">You're in line. We'll show the next job here as soon as it's your turn.</p></div>
        )}
      </div>
      <WorkerNav q={q} active="/w" />
    </div>
  );
}
