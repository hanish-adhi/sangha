"use client";
import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { createBooking } from "@/lib/actions";
import type { ServiceCategory } from "@/lib/types";
import { CatIcon } from "@/components/ui";
import { Check, Search, MapPin, CalendarDays, Receipt, ShoppingBag, ArrowRight, ArrowLeft, ShieldCheck, Loader2, Users } from "lucide-react";

type P = { initial: string; categories: ServiceCategory[]; wards: string[]; prices: Record<string, Record<string, number>>; params: Record<string, { welfarePct: number; bookingFee: number; coop: string }> };
const STEPS = [{ t: "Service", I: ShoppingBag }, { t: "Address", I: MapPin }, { t: "Date & time", I: CalendarDays }, { t: "Pay", I: Receipt }];
const KEYWORDS: Record<string, string> = { plumbing: "plumber tap leak pipe toilet drain", electrical: "electrician wiring fan light switch", carpentry: "carpenter wood furniture door", cleaning: "cleaner maid housekeeping", cooking: "cooking chef food", caregiving: "caregiver nurse elderly parents" };
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function BookingStepper({ initial, categories, wards, prices, params }: P) {
  const [step, setStep] = useState(0);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(initial);
  const [ward, setWard] = useState("Jayanagar");
  const [address, setAddress] = useState("12, 4th Cross, 9th Block");
  const [name, setName] = useState("Asha Rao");
  const days = useMemo(() => Array.from({ length: 6 }, (_, i) => new Date(Date.now() + (i + 1) * 864e5)), []);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("10:00");
  const price = prices[ward][cat], p = params[ward];
  const welfare = Math.round((price * p.welfarePct) / 100), total = price + welfare + p.bookingFee;
  const slot = new Date(days[day].toDateString() + " " + time).toISOString();
  const filtered = categories.filter((c) => `${c.names.en} ${KEYWORDS[c.key] ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  const category = categories.find((c) => c.key === cat)!;

  return (
    <div className="animate-rise">
      <div className="eyebrow" style={{ color: "#A8600B" }}>New booking</div>
      <h1 className="font-display text-4xl font-bold mt-1">Book a trusted local worker</h1>

      {/* Progress */}
      <ol className="flex items-center gap-2 mt-8 mb-8" aria-label="Progress">
        {STEPS.map(({ t, I }, i) => (
          <li key={t} className="flex items-center gap-2 flex-1 last:flex-none">
            <button onClick={() => i < step && setStep(i)} disabled={i > step} className="flex items-center gap-2.5 cursor-pointer disabled:cursor-default" aria-current={i === step ? "step" : undefined}>
              <span className="w-10 h-10 rounded-xl grid place-items-center transition-colors" style={{ background: i < step ? "#2F9E6B" : i === step ? "#1E2A5A" : "white", color: i <= step ? "white" : "#5B6178", border: i > step ? "1.5px solid var(--line)" : undefined }}>{i < step ? <Check size={18} /> : <I size={18} />}</span>
              <span className={`text-sm hidden sm:block ${i === step ? "font-bold" : "muted"}`}>{t}</span>
            </button>
            {i < STEPS.length - 1 && <span className="flex-1 h-1 rounded-full mx-1" style={{ background: i < step ? "#2F9E6B" : "var(--line)" }} />}
          </li>))}
      </ol>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="panel p-6 md:p-8 min-h-[440px]">
          {step === 0 && (<>
            <h2 className="font-display text-2xl font-bold">What do you need?</h2>
            <label className="mt-5 flex items-center gap-2 input !py-3"><Search size={18} className="muted" /><span className="sr-only">Search services</span><input className="outline-none flex-1 bg-transparent" placeholder="Search, e.g. plumber, cleaning, cook" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              {filtered.map((c) => { const on = cat === c.key; return (
                <button key={c.key} onClick={() => setCat(c.key)} aria-pressed={on} className="text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-center gap-4 hover:border-[#1E2A5A44]" style={{ borderColor: on ? "#1E2A5A" : "var(--line)", background: on ? "#EEF0FA" : "white" }}>
                  <CatIcon k={c.key} size={48} />
                  <span className="flex-1 min-w-0"><span className="font-bold block">{c.names.en}</span><span className="text-xs muted block">About {c.durationMins >= 120 ? `${c.durationMins / 60} hours` : `${c.durationMins} min`}</span></span>
                  <span className="font-display font-bold text-lg tabular-nums">{inr(prices[ward][c.key])}</span>
                </button>); })}
            </div>
            {!filtered.length && <p className="muted text-sm mt-5">No service matches that. Try another word, like &quot;plumber&quot; or &quot;cleaning&quot;.</p>}
          </>)}
          {step === 1 && (<>
            <h2 className="font-display text-2xl font-bold">Where should they come?</h2>
            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <label className="text-sm font-medium grid gap-1.5">Your name<input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="text-sm font-medium grid gap-1.5">House / street<input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
            </div>
            <div className="text-sm font-medium mt-6 mb-2">Area</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{wards.map((w) => { const on = w === ward; return (
              <button key={w} onClick={() => setWard(w)} aria-pressed={on} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium border-2 transition-colors cursor-pointer" style={{ borderColor: on ? "#1E2A5A" : "var(--line)", background: on ? "#1E2A5A" : "white", color: on ? "white" : undefined }}><MapPin size={15} />{w}</button>); })}</div>
            <div className="mt-5 rounded-xl p-4 flex items-center gap-3 text-sm" style={{ background: "#E7F6EE" }}><Users size={18} color="#1D6E49" /><span>Your worker will come from <b>{p.coop}</b>, a group of local workers in your area.</span></div>
          </>)}
          {step === 2 && (<>
            <h2 className="font-display text-2xl font-bold">When suits you?</h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-5">{days.map((d, i) => { const on = i === day; return (
              <button key={i} onClick={() => setDay(i)} aria-pressed={on} className="rounded-2xl py-3 text-center border-2 transition-colors cursor-pointer" style={{ borderColor: on ? "#1E2A5A" : "var(--line)", background: on ? "#1E2A5A" : "white", color: on ? "white" : undefined }}>
                <div className="text-xs opacity-70 uppercase">{d.toLocaleDateString("en-IN", { weekday: "short" })}</div><div className="font-display text-2xl font-bold">{d.getDate()}</div><div className="text-[11px] opacity-70">{d.toLocaleDateString("en-IN", { month: "short" })}</div></button>); })}</div>
            <div className="text-sm font-medium mt-6 mb-2">Time</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">{["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"].map((t) => { const on = t === time; return (
              <button key={t} onClick={() => setTime(t)} aria-pressed={on} className="rounded-xl py-2.5 font-semibold text-sm border-2 transition-colors cursor-pointer" style={{ borderColor: on ? "#F2A33A" : "var(--line)", background: on ? "#FEF4E6" : "white" }}>{t}</button>); })}</div>
          </>)}
          {step === 3 && (
            <form action={createBooking}>
              {[["category", cat], ["ward", ward], ["address", address], ["name", name], ["slot", slot]].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
              <h2 className="font-display text-2xl font-bold">Check and pay</h2>
              <div className="mt-5 rounded-2xl border-2 border-dashed hair p-6 relative" style={{ background: "#FFFDF8" }}>
                <div className="flex items-center gap-3"><CatIcon k={cat} /><div><div className="font-bold">{category.names.en}</div><div className="text-xs muted">{address}, {ward} · {days[day].toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}, {time}</div></div></div>
                <div className="mt-5 font-mono text-sm space-y-2">
                  <Line k="Job price (all of it goes to the worker)" v={inr(price)} strong color="#1D6E49" />
                  <Line k={`Worker support fund (${p.welfarePct}%)`} v={inr(welfare)} />
                  <Line k="Booking fee" v={inr(p.bookingFee)} />
                  <div className="border-t-2 border-dashed hair !my-4" />
                  <Line k="Total" v={inr(total)} strong big />
                </div>
              </div>
              <div className="mt-4 rounded-xl p-4 flex gap-3 text-sm" style={{ background: "#EEF0FA" }}><ShieldCheck size={18} className="shrink-0" color="#1E2A5A" /><span>No hidden fees and no surge pricing. Your worker is insured while they work, and your money is held safely until the job is done.</span></div>
              <PayButton total={total} />
            </form>
          )}
          <div className="flex justify-between mt-8">
            {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={16} />Back</button> : <span />}
            {step < 3 && <button className="btn" onClick={() => setStep(step + 1)}>Continue <ArrowRight size={16} /></button>}
          </div>
        </div>

        {/* Summary */}
        <aside className="panel p-6 lg:sticky lg:top-24">
          <div className="eyebrow muted">Summary</div>
          <div className="flex items-center gap-3 mt-3"><CatIcon k={cat} size={40} /><div className="font-bold">{category.names.en}</div></div>
          <dl className="text-sm mt-5 space-y-2.5">
            <div className="flex justify-between"><dt className="muted">Area</dt><dd className="font-medium">{ward}</dd></div>
            <div className="flex justify-between"><dt className="muted">When</dt><dd className="font-medium">{days[day].toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, {time}</dd></div>
            <div className="flex justify-between"><dt className="muted">Worker gets</dt><dd className="font-semibold" style={{ color: "#1D6E49" }}>{inr(price)}</dd></div>
          </dl>
          <div className="border-t hair mt-5 pt-4 flex justify-between items-baseline"><span className="muted text-sm">Total</span><span className="font-display text-3xl font-bold">{inr(total)}</span></div>
          <div className="mt-4 h-2.5 rounded-full overflow-hidden flex" title="How your money is split"><div style={{ width: `${(price / total) * 100}%`, background: "#2F9E6B" }} /><div style={{ width: `${(welfare / total) * 100}%`, background: "#F2A33A" }} /><div style={{ flex: 1, background: "#1E2A5A" }} /></div>
          <div className="flex gap-3 text-[11px] muted mt-2"><span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-[#2F9E6B]" />worker</span><span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-[#F2A33A]" />support fund</span><span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-[#1E2A5A]" />booking fee</span></div>
        </aside>
      </div>
    </div>
  );
}
function PayButton({ total }: { total: number }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="btn btn-leaf w-full mt-6 !py-4 text-base">{pending ? <><Loader2 size={18} className="animate-spin" />Processing…</> : <>Pay {inr(total)} (demo, no real money)</>}</button>;
}
function Line({ k, v, strong, big, color }: { k: string; v: string; strong?: boolean; big?: boolean; color?: string }) {
  return <div className={`flex items-end ${strong ? "font-bold" : ""} ${big ? "text-lg" : ""}`} style={{ color }}><span>{k}</span><span className="leader" /><span>{v}</span></div>;
}
