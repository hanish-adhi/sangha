import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { FLOW } from "@/lib/booking/state";
import { rateBooking } from "@/lib/actions";
import AutoRefresh from "@/components/AutoRefresh";
import { Status, inr } from "@/components/ui";
import { ShieldCheck, Star } from "lucide-react";

export const dynamic = "force-dynamic";
const LABEL: Record<string, string> = { PAID: "Payment held in escrow", OFFERING: "Finding a member (fair rotation)", ASSIGNED: "Member assigned", EN_ROUTE: "On the way", STARTED: "Work started (OTP verified)", COMPLETED: "Work completed", SETTLED: "Paid out: 100% to worker" };
export default async function Track({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = db(), b = s.bookings.find((x) => x.id === id);
  if (!b) notFound();
  const m = s.members.find((x) => x.id === b.assignedMemberId);
  const pending = b.offers.find((o) => o.response === "pending");
  const reached = new Map(b.timeline.map((t) => [t.status, t.at]));
  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-6">
      <AutoRefresh />
      <div className="panel p-6">
        <div className="flex justify-between items-start"><div>
          <div className="text-sm muted">Booking {b.id}</div>
          <h1 className="text-2xl font-semibold">{CATEGORIES.find((c) => c.key === b.categoryKey)?.names.en}</h1>
          <div className="muted text-sm">{b.address} · {new Date(b.slot).toLocaleString("en-IN")}</div></div><Status s={b.status} /></div>
        <ol className="mt-8 relative border-l-2 hair ml-3">
          {FLOW.map((st) => { const at = reached.get(st); return (
            <li key={st} className="ml-6 pb-6"><span className="absolute -left-[9px] w-4 h-4 rounded-full border-2" style={{ background: at ? "#2F9E6B" : "var(--panel)", borderColor: at ? "#2F9E6B" : "var(--line)" }} />
              <div className={at ? "font-semibold" : "muted"}>{LABEL[st]}</div>{at && <div className="text-xs muted">{new Date(at).toLocaleTimeString("en-IN")}</div>}
              {st === "OFFERING" && pending && !b.assignedMemberId && <div className="text-xs mt-1" style={{ color: "#F2A33A" }}>Offer sent to rank #{pending.rank} of {b.assignment?.poolSize} eligible members · <Link className="underline" href={`/w?m=${pending.memberId}`}>open their phone →</Link></div>}
            </li>); })}
        </ol>
      </div>
      <aside className="space-y-4">
        <div className="panel p-5 text-center"><div className="text-xs muted uppercase tracking-wider">Share this OTP when work starts</div><div className="text-4xl font-mono font-bold tracking-[.3em] mt-2">{b.otp}</div></div>
        {m && <div className="panel p-5"><div className="text-xs muted uppercase">Your member</div><div className="text-lg font-semibold mt-1">{m.name}</div><div className="text-sm muted">★ {m.stats.rating.toFixed(1)} · {m.skills.join(", ")}</div>
          {b.status === "STARTED" && <div className="chip mt-3" style={{ color: "#2F9E6B" }}><ShieldCheck size={12} /> Accident cover active</div>}</div>}
        <div className="panel p-5 font-mono text-sm"><div className="flex"><span>Worker</span><span className="leader" />{inr(b.price.service)}</div><div className="flex"><span>Welfare</span><span className="leader" />{inr(b.price.welfare)}</div><div className="flex"><span>Coop fee</span><span className="leader" />{inr(b.price.fee)}</div><div className="flex font-bold"><span>Total</span><span className="leader" />{inr(b.price.total)}</div></div>
        {b.status === "SETTLED" && <div className="panel p-5"><div className="text-sm font-semibold">Rate the job</div><div className="flex gap-1 mt-2">{[1, 2, 3, 4, 5].map((n) => <form key={n} action={rateBooking.bind(null, b.id, n)}><button><Star size={24} fill={b.rating && n <= b.rating ? "#F2A33A" : "none"} color="#F2A33A" /></button></form>)}</div></div>}
      </aside>
    </div>
  );
}
