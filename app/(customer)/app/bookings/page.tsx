import Link from "next/link";
import { db } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
import { PageHead, Status, inr } from "@/components/ui";
export const dynamic = "force-dynamic";
export default function Bookings() {
  const list = db().bookings.filter((b) => b.customerName !== "Historical");
  return (<>
    <PageHead title="My bookings" />
    {list.length === 0 ? <div className="panel p-10 text-center muted">No bookings yet. <Link className="underline" href="/app/book">Book a service</Link></div> :
      <table className="dt panel"><thead><tr><th>Service</th><th>Slot</th><th>Status</th><th>Total</th><th></th></tr></thead><tbody>
        {list.map((b) => <tr key={b.id}><td>{CATEGORIES.find((c) => c.key === b.categoryKey)?.names.en}</td><td>{new Date(b.slot).toLocaleString("en-IN")}</td><td><Status s={b.status} /></td><td>{inr(b.price.total)}</td><td><Link className="underline" href={`/app/bookings/${b.id}`}>Track</Link></td></tr>)}
      </tbody></table>}
  </>);
}
