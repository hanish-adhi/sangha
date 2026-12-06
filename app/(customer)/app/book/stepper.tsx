"use client";
import { useMemo, useState } from "react";
import { createBooking } from "@/lib/actions";
import type { ServiceCategory } from "@/lib/types";
import { Check, Search } from "lucide-react";

type P = { categories: ServiceCategory[]; wards: string[]; prices: Record<string, Record<string, number>>; params: Record<string, { welfarePct: number; bookingFee: number; coop: string }> };
const STEPS = ["Service", "Address", "Slot", "Review & pay"];
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function BookingStepper({ categories, wards, prices, params }: P) {
  const [step, setStep] = useState(0);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("plumbing");
  const [ward, setWard] = useState("Jayanagar");
  const [address, setAddress] = useState("12, 4th Cross, 9th Block");
  const [name, setName] = useState("Asha Rao");
  const days = useMemo(() => Array.from({ length: 5 }, (_, i) => { const d = new Date(Date.now() + (i + 1) * 864e5); return d; }), []);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("10:00");
  const price = prices[ward][cat], p = params[ward];
  const welfare = Math.round((price * p.welfarePct) / 100), total = price + welfare + p.bookingFee;
  const slot = new Date(days[day].toDateString() + " " + time).toISOString();
  const filtered = categories.filter((c) => (c.names.en + c.names.kn + c.names.hi).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-8">
      <ol className="space-y-1">
        {STEPS.map((s, i) => (
          <li key={s}><button onClick={() => i < step && setStep(i)} className="flex items-center gap-3 py-2 text-sm w-full text-left">
            <span className="w-7 h-7 rounded-full grid place-items-center text-xs font-bold" style={{ background: i <= step ? "var(--color-indigo-brand)" : "var(--line)", color: i <= step ? "white" : "var(--muted)" }}>{i < step ? <Check size={14} /> : i + 1}</span>
            <span className={i === step ? "font-semibold" : "muted"}>{s}</span></button></li>
        ))}
      </ol>
      <div className="panel p-6 min-h-[420px]">
        {step === 0 && (<>
          <h2 className="text-xl font-semibold">What do you need?</h2>
          <div className="mt-4 flex items-center gap-2 input"><Search size={16} className="muted" /><input className="outline-none flex-1 bg-transparent" placeholder="Search: plumber, ಅಡುಗೆ, सफाई…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <ul className="mt-3 divide-y hair">
            {filtered.map((c) => (
              <li key={c.key}><button onClick={() => setCat(c.key)} className="w-full flex items-center justify-between py-3 px-2 rounded-lg text-left" style={{ background: cat === c.key ? "#F2A33A18" : undefined }}>
                <span><b>{c.names.en}</b> <span className="muted text-sm ml-2">{c.names.kn} · {c.names.hi}</span><span className="block text-xs muted">~{c.durationMins} min · flat, member-voted price</span></span>
                <span className="font-semibold tabular-nums">{inr(prices[ward][c.key])}</span></button></li>))}
          </ul>
        </>)}
        {step === 1 && (<>
          <h2 className="text-xl font-semibold">Where?</h2>
          <div className="grid gap-3 mt-4">
            <label className="text-sm grid gap-1">Your name<input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="text-sm grid gap-1">Address<input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
            <div className="text-sm">Ward</div>
            <div className="flex flex-wrap gap-2">{wards.map((w) => <button key={w} onClick={() => setWard(w)} className="chip !text-sm !px-3 !py-1.5" style={{ background: w === ward ? "var(--color-indigo-brand)" : undefined, color: w === ward ? "white" : undefined }}>{w}</button>)}</div>
            <p className="text-xs muted">Served by <b>{p.coop}</b></p>
          </div>
        </>)}
        {step === 2 && (<>
          <h2 className="text-xl font-semibold">When?</h2>
          <div className="flex gap-2 mt-4">{days.map((d, i) => <button key={i} onClick={() => setDay(i)} className="panel px-4 py-3 text-center" style={{ borderColor: i === day ? "var(--color-indigo-brand)" : undefined, borderWidth: i === day ? 2 : 1 }}>
            <div className="text-xs muted">{d.toLocaleDateString("en-IN", { weekday: "short" })}</div><div className="text-lg font-semibold">{d.getDate()}</div></button>)}</div>
          <div className="flex flex-wrap gap-2 mt-5">{["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"].map((t) => <button key={t} onClick={() => setTime(t)} className="chip !text-sm !px-3 !py-1.5" style={{ background: t === time ? "var(--color-saffron)" : undefined }}>{t}</button>)}</div>
        </>)}
        {step === 3 && (
          <form action={createBooking}>
            <h2 className="text-xl font-semibold">Receipt</h2>
            {[["category", cat], ["ward", ward], ["address", address], ["name", name], ["slot", slot]].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <div className="mt-4 font-mono text-sm max-w-md">
              <Line k={`${categories.find((c) => c.key === cat)!.names.en} → worker gets 100%`} v={inr(price)} strong />
              <Line k={`Welfare fund (${p.welfarePct}%, member-voted)`} v={inr(welfare)} />
              <Line k="Coop booking fee (flat)" v={inr(p.bookingFee)} />
              <div className="border-t-2 border-dashed hair my-3" />
              <Line k="Total" v={inr(total)} strong />
              <p className="text-xs muted mt-3 font-sans">No surge pricing and no commission. The worker is covered by accident insurance while the job is in progress.</p>
            </div>
            <button className="btn btn-leaf mt-6">Pay {inr(total)} via UPI (test mode)</button>
          </form>
        )}
        {step < 3 && <div className="flex justify-end mt-8"><button className="btn" onClick={() => setStep(step + 1)}>Continue</button></div>}
      </div>
    </div>
  );
}
function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return <div className={`flex items-end py-1 ${strong ? "font-bold" : ""}`}><span>{k}</span><span className="leader" /><span>{v}</span></div>;
}
