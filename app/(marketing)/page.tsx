import Link from "next/link";
import { db } from "@/lib/store";
import { balance } from "@/lib/ledger";
import { runSimulation } from "@/lib/sim";
import { Logo, inr } from "@/components/ui";
import { ArrowRight, Scale, Vote, HeartPulse, Languages, ShieldCheck, Coins } from "lucide-react";

export const dynamic = "force-dynamic";
export default function Landing() {
  const s = db();
  const retained = s.members.reduce((t, m) => t + balance(s.ledger, `worker:${m.id}`), 0);
  const welfare = s.coops.reduce((t, c) => t + s.ledger.filter((e) => e.coopId === c.id && e.account === "welfare").reduce((a, e) => a + e.credit - e.debit, 0), 0);
  const [near, fair] = runSimulation(600, 200);
  const price = 449, commission = Math.round(price * 0.25);
  return (
    <main>
      <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex gap-5 text-sm items-center">
          <a href="#how" className="muted hover:underline">How it works</a>
          <Link href="/sim" className="muted hover:underline">Fairness proof</Link>
          <Link href="/w" className="muted hover:underline">Worker app</Link>
          <Link href="/coop/blr-south/overview" className="muted hover:underline">Coop admin</Link>
          <Link href="/app/book" className="btn btn-saffron">Book a service</Link>
        </nav>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-14 pb-20 grid md:grid-cols-[1.3fr_1fr] gap-12 items-center">
        <div>
          <span className="chip" style={{ color: "#2F9E6B" }}>SIH26089 · Ministry of Cooperation</span>
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05] mt-5">
            The platform is owned by <span style={{ color: "var(--color-saffron)" }}>the people who do the work.</span>
          </h1>
          <p className="muted text-lg mt-5 max-w-xl">Each labour cooperative runs its own booking marketplace. Workers keep 100% of the service price, jobs rotate fairly, and members vote on rates. Welfare cover is built into every booking.</p>
          <div className="flex gap-3 mt-8">
            <Link href="/app/book" className="btn">Book a plumber <ArrowRight size={16} /></Link>
            <Link href="/join" className="btn btn-ghost">Join as a worker</Link>
          </div>
        </div>
        <div className="panel p-6" style={{ background: "var(--color-indigo-brand)", color: "white", borderColor: "transparent" }}>
          <div className="text-xs uppercase tracking-widest opacity-70">Retained by workers this week</div>
          <div className="text-5xl font-semibold tabular-nums mt-2">{inr(retained)}</div>
          <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
            <div><div className="opacity-70">Welfare fund grew</div><div className="text-xl font-semibold" style={{ color: "#7fe0b0" }}>{inr(welfare)}</div></div>
            <div><div className="opacity-70">Worker-members</div><div className="text-xl font-semibold">{s.members.length}</div></div>
            <div><div className="opacity-70">Cooperatives</div><div className="text-xl font-semibold">{s.coops.length}</div></div>
            <div><div className="opacity-70">Commission taken</div><div className="text-xl font-semibold" style={{ color: "var(--color-saffron)" }}>₹0</div></div>
          </div>
        </div>
      </section>

      {/* Compare */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-semibold mb-6">Same ₹{price} plumbing visit. Two very different payslips.</h2>
        <div className="grid md:grid-cols-2 panel overflow-hidden">
          <div className="p-6 border-r hair">
            <div className="muted text-sm">Typical private app</div>
            <Row k="Customer pays" v={inr(price + 49)} /><Row k="Platform commission (25%)" v={"− " + inr(commission)} bad />
            <Row k="Surge / convenience fee" v="kept by platform" bad /><Row k="Social security" v="none" bad />
            <div className="mt-4 text-3xl font-semibold">{inr(price - commission)} <span className="text-sm muted font-normal">to worker</span></div>
          </div>
          <div className="p-6" style={{ background: "#2F9E6B10" }}>
            <div className="text-sm" style={{ color: "#2F9E6B" }}>Sangha cooperative</div>
            <Row k="Service price (member-voted)" v={inr(price)} /><Row k="Welfare fund (3%)" v={"+ " + inr(price * 0.03)} />
            <Row k="Coop booking fee (flat)" v="+ ₹15" /><Row k="Accident cover while on job" v="included" />
            <div className="mt-4 text-3xl font-semibold" style={{ color: "#2F9E6B" }}>{inr(price)} <span className="text-sm muted font-normal">to worker (100%)</span></div>
          </div>
        </div>
      </section>

      {/* Bento */}
      <section id="how" className="max-w-6xl mx-auto px-6 pb-20 grid md:grid-cols-3 gap-4 auto-rows-[minmax(160px,auto)]">
        <Bento className="md:col-span-2 md:row-span-2" icon={<Scale />} title="Fair rotation, measured">
          A weighted matcher balances skill, distance and how far each member is behind the coop's weekly average. In a 600-request simulation it cut income inequality (Gini) from <b>{near.gini.toFixed(2)}</b> to <b>{fair.gini.toFixed(2)}</b>, and the share of workers with zero jobs from <b>{(near.zeroJobPct * 100).toFixed(0)}%</b> to <b>{(fair.zeroJobPct * 100).toFixed(0)}%</b>.
          The cost is about {(fair.meanKm - near.meanKm).toFixed(1)} km more travel per job.
          <Link href="/sim" className="block mt-4 font-semibold" style={{ color: "#2F9E6B" }}>See the full proof →</Link>
        </Bento>
        <Bento icon={<Vote />} title="One member, one vote">Rates, fees and matcher weights change only through passed proposals. Admins can't edit them directly.</Bento>
        <Bento icon={<HeartPulse />} title="Welfare in every booking">3% goes to the welfare fund, and accident cover is active whenever a job is in progress.</Bento>
        <Bento icon={<ShieldCheck />} title="Hash-chained audit">Every vote, payout and override is chained with SHA-256, so the federation can verify nothing was rewritten.</Bento>
        <Bento icon={<Languages />} title="ಕನ್ನಡ · हिन्दी · English">The worker app uses large tap targets, one action per screen and a low-bandwidth PWA.</Bento>
        <Bento icon={<Coins />} title="No surge, ever">Demand forecasts schedule shifts. They never raise prices.</Bento>
      </section>
      <footer className="border-t hair py-8 text-center text-sm muted">Sangha · prototype for Smart India Hackathon · payments in test mode · e-Shram/PMSBY linkage is mock</footer>
    </main>
  );
}
function Row({ k, v, bad }: { k: string; v: string; bad?: boolean }) {
  return <div className="flex items-end text-sm mt-2"><span>{k}</span><span className="leader" /><span style={{ color: bad ? "#dc2626" : undefined }}>{v}</span></div>;
}
function Bento({ icon, title, children, className = "" }: { icon: React.ReactNode; title: string; children: React.ReactNode; className?: string }) {
  return <div className={`panel p-6 ${className}`}><div style={{ color: "var(--color-saffron)" }}>{icon}</div><h3 className="font-semibold text-lg mt-3">{title}</h3><p className="muted mt-2 text-sm leading-relaxed">{children}</p></div>;
}
