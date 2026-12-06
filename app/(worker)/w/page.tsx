import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/seed";
import { haversineKm } from "@/lib/matching";
import { respondOffer, workerStep } from "@/lib/actions";
import AutoRefresh from "@/components/AutoRefresh";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { inr } from "@/components/ui";
import { MapPin, Clock, ShieldCheck, HelpCircle } from "lucide-react";

export const dynamic = "force-dynamic";
export default async function WorkerHome({ searchParams }: { searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const offers = s.bookings.filter((b) => b.offers.some((o) => o.memberId === m.id && o.response === "pending"));
  const active = s.bookings.find((b) => b.assignedMemberId === m.id && ["ASSIGNED", "EN_ROUTE", "STARTED"].includes(b.status));
  const cat = (k: string) => CATEGORIES.find((c) => c.key === k)!.names[lang];
  return (
    <div className="pb-24">
      <AutoRefresh ms={2500} />
      <WorkerTop m={m} lang={lang} path="/w" />
      <div className="grid grid-cols-2 gap-3 px-5 -mt-1 pt-4">
        <div className="panel p-4"><div className="text-xs muted">{t(lang, "thisWeek")}</div><div className="text-2xl font-semibold">{inr(m.stats.earningsWeek)}</div></div>
        <div className="panel p-4"><div className="text-xs muted">{t(lang, "jobs")}</div><div className="text-2xl font-semibold">{m.stats.jobsWeek}</div></div>
      </div>
      <div className="px-5 mt-6 space-y-4">
        {offers.map((b) => (
          <div key={b.id} className="rounded-2xl p-5 text-white shadow-xl" style={{ background: "linear-gradient(160deg,#1E2A5A,#2c3b7a)" }}>
            <div className="text-xs uppercase tracking-widest" style={{ color: "#F2A33A" }}>{t(lang, "newOffer")}</div>
            <div className="text-2xl font-semibold mt-1">{cat(b.categoryKey)}</div>
            <div className="flex gap-4 text-sm opacity-80 mt-2"><span className="flex gap-1 items-center"><MapPin size={14} />{haversineKm(m.home, b.location).toFixed(1)} km</span><span className="flex gap-1 items-center"><Clock size={14} />{new Date(b.slot).toLocaleString("en-IN", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
            <div className="mt-4 text-sm opacity-80">{t(lang, "youGet")}</div><div className="text-4xl font-bold">{inr(b.price.service)}</div>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <form action={respondOffer.bind(null, b.id, m.id, false)}><button className="w-full min-h-[52px] rounded-xl border border-white/30 font-semibold">{t(lang, "decline")}</button></form>
              <form action={respondOffer.bind(null, b.id, m.id, true)}><button className="w-full min-h-[52px] rounded-xl font-bold" style={{ background: "#2F9E6B" }}>{t(lang, "accept")}</button></form>
            </div>
            <Link href={`/w/why/${b.id}${q}`} className="flex items-center gap-1 text-sm mt-4 underline opacity-90"><HelpCircle size={14} />{t(lang, "whyMe")}</Link>
          </div>
        ))}
        {active && (
          <div className="panel p-5">
            <div className="flex justify-between"><div className="text-xs uppercase tracking-widest muted">{t(lang, "activeJob")}</div><span className="chip">{active.status}</span></div>
            <div className="text-xl font-semibold mt-1">{cat(active.categoryKey)}</div>
            <div className="text-sm muted">{active.customerName} · {active.address}</div>
            {active.status === "STARTED" && <div className="chip mt-2" style={{ color: "#2F9E6B" }}><ShieldCheck size={12} />{t(lang, "covered")}</div>}
            <form action={workerStep.bind(null, active.id, m.id)} className="mt-4 grid gap-3">
              {active.status === "EN_ROUTE" && <label className="text-sm">{t(lang, "enterOtp")}<input name="otp" inputMode="numeric" maxLength={4} className="input text-center text-3xl font-mono tracking-[.4em] mt-1" placeholder="••••" /></label>}
              <button className="btn btn-leaf justify-center min-h-[52px] text-lg">{active.status === "ASSIGNED" ? t(lang, "startTravel") : active.status === "EN_ROUTE" ? t(lang, "start") : t(lang, "complete")}</button>
            </form>
            <Link href={`/w/why/${active.id}${q}`} className="text-sm underline muted mt-3 block">{t(lang, "whyMe")}</Link>
          </div>
        )}
        {!offers.length && !active && <div className="panel p-8 text-center muted">{t(lang, "noJobs")}</div>}
        <p className="text-xs muted text-center">Demo: switch member with <code>?m=m_002</code></p>
      </div>
      <WorkerNav q={q} lang={lang} active="/w" />
    </div>
  );
}
