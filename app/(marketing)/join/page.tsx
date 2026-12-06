import Link from "next/link";
import { Logo } from "@/components/ui";
import { Vote, BadgeIndianRupee, ShieldCheck, ArrowRight } from "lucide-react";
export default function Join() {
  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="ink-block p-10 lg:p-14 flex flex-col relative overflow-hidden">
        <div className="absolute -left-20 -bottom-20 w-96 h-96 rounded-full blur-3xl opacity-25" style={{ background: "#F2A33A" }} aria-hidden />
        <Logo light />
        <div className="my-auto relative py-12">
          <div className="eyebrow" style={{ color: "#F2A33A" }}>Become a member</div>
          <h1 className="font-display text-5xl font-extrabold mt-3 leading-[1.02]">Own the platform you work on.</h1>
          <ul className="mt-10 space-y-5">
            {[[BadgeIndianRupee, "Keep 100% of every service price", "No commission. Ever."], [Vote, "One member, one vote", "Set rates, fees and how jobs are shared."], [ShieldCheck, "Welfare and accident cover", "Built into every booking you take."]].map(([I, t, d]) => { const Icon = I as typeof Vote; return (
              <li key={t as string} className="flex gap-4"><span className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{ background: "#ffffff14", color: "#F2A33A" }}><Icon size={20} /></span><div><div className="font-semibold">{t as string}</div><div className="text-sm opacity-70">{d as string}</div></div></li>); })}
          </ul>
        </div>
      </section>
      <section className="p-8 lg:p-14 flex items-center">
        <form className="w-full max-w-md mx-auto grid gap-4">
          <h2 className="font-display text-3xl font-bold">Apply to your cooperative</h2>
          <p className="muted text-sm -mt-2">Members vote on your application as an <b>ADMIT_MEMBER</b> proposal.</p>
          <label className="grid gap-1.5 text-sm font-medium">Full name<input className="input" placeholder="Ravi Kumar" /></label>
          <label className="grid gap-1.5 text-sm font-medium">Phone<input className="input" inputMode="tel" placeholder="98XXXXXXXX" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5 text-sm font-medium">Main skill<select className="input"><option>Plumbing</option><option>Electrical</option><option>Carpentry</option><option>Cleaning</option><option>Cooking</option><option>Caregiving</option></select></label>
            <label className="grid gap-1.5 text-sm font-medium">Language<select className="input"><option>ಕನ್ನಡ</option><option>हिन्दी</option><option>English</option></select></label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium">e-Shram UAN <span className="muted font-normal">(optional)</span><input className="input" placeholder="UAN-…" /><span className="text-xs muted font-normal">Mock linkage: stored as a profile field only, no live API.</span></label>
          <Link href="/w" className="btn !py-3.5 mt-2">Submit application (demo) <ArrowRight size={16} /></Link>
        </form>
      </section>
    </main>
  );
}
