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
          <div className="eyebrow" style={{ color: "#F2A33A" }}>For workers</div>
          <h1 className="font-display text-5xl font-extrabold mt-3 leading-[1.02]">Earn the full price for your work.</h1>
          <ul className="mt-10 space-y-5">
            {[[BadgeIndianRupee, "Keep every rupee of the job price", "No app company takes a cut."], [Vote, "Have a say", "You vote on prices and rules with the other workers."], [ShieldCheck, "Insurance and a support fund", "You're covered during every job."]].map(([I, t, d]) => { const Icon = I as typeof Vote; return (
              <li key={t as string} className="flex gap-4"><span className="w-11 h-11 rounded-xl grid place-items-center shrink-0" style={{ background: "#ffffff14", color: "#F2A33A" }}><Icon size={20} /></span><div><div className="font-semibold">{t as string}</div><div className="text-sm opacity-70">{d as string}</div></div></li>); })}
          </ul>
        </div>
      </section>
      <section className="p-8 lg:p-14 flex items-center">
        <form className="w-full max-w-md mx-auto grid gap-4">
          <h2 className="font-display text-3xl font-bold">Join as a worker</h2>
          <p className="muted text-sm -mt-2">The workers already in your area will review your request, usually within a few days.</p>
          <label className="grid gap-1.5 text-sm font-medium">Full name<input className="input" placeholder="Ravi Kumar" /></label>
          <label className="grid gap-1.5 text-sm font-medium">Phone number<input className="input" inputMode="tel" placeholder="98XXXXXXXX" /></label>
          <label className="grid gap-1.5 text-sm font-medium">What work do you do?<select className="input"><option>Plumbing</option><option>Electrical</option><option>Carpentry</option><option>Home cleaning</option><option>Cooking</option><option>Elder care</option></select></label>
          <label className="grid gap-1.5 text-sm font-medium">Worker ID card number (e-Shram) <span className="muted font-normal">optional</span><input className="input" placeholder="If you have one" /></label>
          <Link href="/w" className="btn !py-3.5 mt-2">Send my request <ArrowRight size={16} /></Link>
          <p className="text-xs muted text-center">This is a demo. Nothing is sent.</p>
        </form>
      </section>
    </main>
  );
}
