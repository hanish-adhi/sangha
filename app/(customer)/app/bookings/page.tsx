import Link from "next/link";
import { db } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { CatIcon, PageHead, Status, inr } from "@/components/ui";
import { ArrowRight, CalendarPlus, Inbox } from "lucide-react";
export const dynamic = "force-dynamic";
export default function Bookings() {
  const list = db().bookings.filter((b) => b.customerName !== "Historical");
  return (<>
    <PageHead eyebrow="Your account" title="My bookings"><Link href="/app/book" className="btn"><CalendarPlus size={16} />New booking</Link></PageHead>
    {list.length === 0 ? (
      <div className="panel p-14 text-center"><span className="w-16 h-16 rounded-2xl grid place-items-center mx-auto" style={{ background: "#FEF4E6", color: "#A8600B" }}><Inbox size={28} /></span>
        <h2 className="font-display text-xl font-bold mt-4">No bookings yet</h2><p className="muted mt-1">Your first booking supports a worker-owned cooperative.</p>
        <Link className="btn btn-saffron mt-6" href="/app/book">Book a service <ArrowRight size={16} /></Link></div>
    ) : (
      <div className="grid grid-cols-1 gap-3">{list.map((b) => (
        <Link key={b.id} href={`/app/bookings/${b.id}`} className="panel panel-hover p-5 flex flex-wrap sm:flex-nowrap items-center gap-4">
          <CatIcon k={b.categoryKey} />
          <div className="flex-1 min-w-[60%] sm:min-w-0"><div className="font-bold">{CATEGORIES.find((c) => c.key === b.categoryKey)?.names.en}</div><div className="text-sm muted sm:truncate">{b.address} · {new Date(b.slot).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div></div>
          <Status s={b.status} /><div className="font-display font-bold text-lg ml-auto text-right">{inr(b.price.total)}</div><ArrowRight size={18} className="muted" />
        </Link>))}</div>
    )}
  </>);
}
