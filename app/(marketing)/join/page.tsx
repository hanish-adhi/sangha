import Link from "next/link";
import { Logo } from "@/components/ui";
export default function Join() {
  return (
    <main className="max-w-2xl mx-auto px-6 py-10">
      <Logo />
      <h1 className="text-3xl font-semibold mt-10">Join your cooperative</h1>
      <p className="muted mt-2">Workers become members with a vote. Customers just book.</p>
      <form className="panel p-6 mt-8 grid gap-4">
        <label className="grid gap-1 text-sm">Full name<input className="input" placeholder="Ravi Kumar" /></label>
        <label className="grid gap-1 text-sm">Phone<input className="input" placeholder="98XXXXXXXX" /></label>
        <label className="grid gap-1 text-sm">Skills<select className="input"><option>Plumbing</option><option>Electrical</option><option>Carpentry</option><option>Cleaning</option><option>Cooking</option><option>Caregiving</option></select></label>
        <label className="grid gap-1 text-sm">e-Shram UAN (optional)<input className="input" placeholder="UAN-…" /><span className="text-xs muted">Mock linkage: stored as a profile field only, no live API.</span></label>
        <label className="grid gap-1 text-sm">Preferred language<select className="input"><option>ಕನ್ನಡ</option><option>हिन्दी</option><option>English</option></select></label>
        <p className="text-xs muted">Your application becomes an <b>ADMIT_MEMBER</b> proposal that existing members vote on.</p>
        <Link href="/w" className="btn justify-center">Submit application (demo)</Link>
      </form>
    </main>
  );
}
