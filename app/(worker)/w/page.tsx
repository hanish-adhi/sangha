import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/seed";
import { haversineKm } from "@/lib/matching";
import { respondOffer, workerStep } from "@/lib/actions";
import AutoRefresh from "@/components/AutoRefresh";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { CatIcon, inr } from "@/components/ui";
import { MapPin, Clock, ShieldCheck, HelpCircle, Check, X, Navigation, Coffee } from "lucide-react";

export const dynamic = "force-dynamic";
const JOB_STEPS = ["ASSIGNED", "EN_ROUTE", "STARTED"] as const;
export default async function WorkerHome({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const offers = s.bookings.filter((b) => b.offers.some((o) => o.memberId === m.id && o.response === "pending"));
  const active = s.bookings.find((b) => b.assignedMemberId === m.id && ["ASSIGNED", "EN_ROUTE", "STARTED"].includes(b.status));
  const cat = (k: string) => CATEGORIES.find((c) => c.key === k)!.names[lang];
  return (
    <div className="pb-28">
      <AutoRefresh ms={2500} />
      <WorkerTop m={m} lang={lang} path="/w" stats />
      <div className="px-4 mt-5 space-y-4">
        {offers.map((b) => (
          <section key={b.id} className="rounded-[24px] overflow-hidden bg-white border-2 animate-rise" style={{ borderColor: "#F2A33A", boxShadow: "0 18px 40px -18px #F2A33A99" }} aria-label={t(lang, "newOffer")}>
            <div className="px-5 py-3 flex items-center justify-between" style={{ background: "#FEF4E6" }}>
              <span className="eyebrow" style={{ color: "#A8600B" }}>● {t(lang, "newOffer")}</span>
              <span className="relative w-10 h-10" aria-label="Offer timer"><svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90"><circle cx="18" cy="18" r="15" fill="none" stroke="#F2A33A33" strokeWidth="4" /><circle cx="18" cy="18" r="15" fill="none" stroke="#F2A33A" strokeWidth="4" strokeDasharray="94" strokeDashoffset="24" strokeLinecap="round" /></svg><span className="absolute inset-0 grid place-items-center text-[11px] font-bold" style={{ color: "#A8600B" }}>45s</span></span>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3"><CatIcon k={b.categoryKey} size={52} /><div><div className="font-display text-2xl font-bold leading-tight">{cat(b.categoryKey)}</div>
                <div className="flex gap-3 text-sm muted mt-0.5"><span className="flex gap-1 items-center"><MapPin size={14} />{haversineKm(m.home, b.location).toFixed(1)} km</span><span className="flex gap-1 items-center"><Clock size={14} />{new Date(b.slot).toLocaleString("en-IN", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span></div></div></div>
              <div className="mt-5 rounded-2xl p-4" style={{ background: "#E7F6EE" }}><div className="text-sm" style={{ color: "#1D6E49" }}>{t(lang, "youGet")}</div><div className="font-display text-5xl font-extrabold" style={{ color: "#1D6E49" }}>{inr(b.price.service)}</div></div>
              <div className="grid grid-cols-[1fr_1.4fr] gap-3 mt-5">
                <form action={respondOffer.bind(null, b.id, m.id, false)}><button className="w-full min-h-[58px] rounded-2xl border-2 hair font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F4F1EA] transition-colors"><X size={20} />{t(lang, "decline")}</button></form>
                <form action={respondOffer.bind(null, b.id, m.id, true)}><button className="w-full min-h-[58px] rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-2 cursor-pointer animate-pulse-ring transition-colors hover:bg-[#28895c]" style={{ background: "#2F9E6B" }}><Check size={22} />{t(lang, "accept")}</button></form>
              </div>
              <Link href={`/w/why/${b.id}${q}`} className="flex items-center justify-center gap-1.5 text-sm mt-4 font-semibold cursor-pointer" style={{ color: "#2B3B86" }}><HelpCircle size={16} />{t(lang, "whyMe")}</Link>
            </div>
          </section>
        ))}
        {active && (
          <section className="panel p-5 animate-rise" aria-label={t(lang, "activeJob")}>
            <div className="eyebrow muted">{t(lang, "activeJob")}</div>
            <div className="flex items-center gap-3 mt-3"><CatIcon k={active.categoryKey} size={48} /><div><div className="font-display text-xl font-bold">{cat(active.categoryKey)}</div><div className="text-sm muted">{active.customerName} · {active.address}</div></div></div>
            <div className="flex items-center gap-1.5 mt-5" aria-label="Job stage">{JOB_STEPS.map((st, i) => { const idx = JOB_STEPS.indexOf(active.status as typeof JOB_STEPS[number]); return <span key={st} className="flex-1 h-2 rounded-full" style={{ background: i <= idx ? "#2F9E6B" : "var(--line)" }} />; })}</div>
            {active.status === "STARTED" && <div className="mt-4 rounded-xl px-3 py-2.5 text-sm font-semibold flex items-center gap-2" style={{ background: "#E7F6EE", color: "#1D6E49" }}><ShieldCheck size={18} />{t(lang, "covered")}</div>}
            <form action={workerStep.bind(null, active.id, m.id)} className="mt-5 grid gap-3">
              {active.status === "EN_ROUTE" && <label className="text-sm font-semibold">{t(lang, "enterOtp")}<input name="otp" inputMode="numeric" maxLength={4} autoComplete="one-time-code" className="input text-center !text-4xl font-display font-bold tracking-[.5em] mt-2 !py-4" placeholder="••••" /></label>}
              <button className="btn btn-leaf w-full min-h-[58px] text-lg !rounded-2xl">{active.status === "ASSIGNED" ? <><Navigation size={20} />{t(lang, "startTravel")}</> : active.status === "EN_ROUTE" ? t(lang, "start") : <><Check size={20} />{t(lang, "complete")}</>}</button>
            </form>
            <Link href={`/w/why/${active.id}${q}`} className="text-sm font-semibold flex items-center justify-center gap-1.5 mt-4 cursor-pointer" style={{ color: "#2B3B86" }}><HelpCircle size={15} />{t(lang, "whyMe")}</Link>
          </section>
        )}
        {!offers.length && !active && (
          <div className="panel p-8 text-center"><span className="w-16 h-16 rounded-2xl grid place-items-center mx-auto" style={{ background: "#EEF0FA", color: "#1E2A5A" }}><Coffee size={28} /></span>
            <p className="mt-4 font-semibold">{t(lang, "noJobs")}</p></div>
        )}
        <p className="text-xs muted text-center">Demo: switch member with <code className="font-mono">?m=m_002</code></p>
      </div>
      <WorkerNav q={q} lang={lang} active="/w" />
    </div>
  );
}
