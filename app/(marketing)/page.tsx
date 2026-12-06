import Link from "next/link";
import { db, currentPrice } from "@/lib/store";
import { balance } from "@/lib/ledger";
import { runSimulation } from "@/lib/sim";
import { CATEGORIES } from "@/lib/seed";
import { Avatar, CatIcon, Logo, inr } from "@/components/ui";
import NumberTicker from "@/components/NumberTicker";
import { ArrowRight, Scale, Vote, HeartPulse, ShieldCheck, TrendingDown, MapPin, Clock, Check, X, Smartphone, LayoutDashboard, Landmark, ShoppingBag, Sparkles, KeyRound, MousePointerClick, ChevronDown } from "lucide-react";
import { fairnessScore } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default function Landing() {
  const s = db();
  const retained = s.members.reduce((t, m) => t + balance(s.ledger, `worker:${m.id}`), 0);
  const welfare = balance(s.ledger, "welfare");
  const jobs = s.bookings.length;
  const [near, fair] = runSimulation(600, 200);
  const price = 449, commission = Math.round(price * 0.25);
  const faces = s.members.slice(0, 5);

  return (
    <main className="overflow-x-clip">
      {/* Floating nav */}
      <header className="sticky top-4 z-50 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-2.5 rounded-2xl border hair backdrop-blur-md" style={{ background: "#ffffffd9", boxShadow: "0 10px 30px -18px #1E2A5A55" }}>
          <Logo />
          <nav className="hidden md:flex gap-1 text-sm font-medium" aria-label="Main">
            {[["#how", "How it works"], ["#faq", "What's a cooperative?"], ["/w", "For workers"], ["/coop/blr-south/overview", "For cooperatives"]].map(([h, l]) => (
              <Link key={h} href={h} className="px-3 py-2 rounded-lg hover:bg-[#EEF0FA] transition-colors cursor-pointer">{l}</Link>))}
          </nav>
          <Link href="/app/book" className="btn btn-saffron !py-2">Book a service</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative -mt-20 pt-36 pb-24 mesh">
        <div className="absolute inset-0 dots opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]" aria-hidden />
        <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-[1.25fr_1fr] gap-14 items-center">
          <div className="animate-rise min-w-0">
            <span className="chip !py-1.5 !px-3 border hair" style={{ background: "white", color: "var(--color-leaf-700)" }}><Sparkles size={13} /> Fair pay for local workers</span>
            <h1 className="font-display text-[2.6rem] sm:text-6xl md:text-7xl font-extrabold leading-[0.98] mt-6">
              Owned by the people <span className="relative sm:whitespace-nowrap"><span className="relative z-10">who do the work</span><svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden><path d="M2 12 Q 75 2 150 10 T 298 8" stroke="#F2A33A" strokeWidth="8" fill="none" strokeLinecap="round" /></svg></span>.
            </h1>
            <p className="text-lg md:text-xl mt-7 max-w-xl leading-relaxed" style={{ color: "#3D4463" }}>
              Book trusted plumbers, electricians, cleaners and cooks near you. They own this service together, so the worker keeps <b style={{ color: "var(--color-leaf-700)" }}>the full price</b>, jobs are shared fairly, and the workers set the prices. No app company takes a cut.
            </p>
            <div className="flex flex-wrap gap-3 mt-9">
              <Link href="/app/book" className="btn !px-6 !py-3.5 text-base">Book a service <ArrowRight size={18} /></Link>
              <Link href="/join" className="btn btn-ghost !px-6 !py-3.5 text-base">Join as a worker</Link>
            </div>
            <div className="flex items-center gap-4 mt-10">
              <div className="flex -space-x-2.5">{faces.map((m) => <span key={m.id} className="ring-2 ring-white rounded-full"><Avatar name={m.name} size={38} /></span>)}</div>
              <div className="text-sm"><b>{s.members.length} local workers</b> across {s.coops.length} Bengaluru neighbourhood groups<div className="muted">Every one of them is a co-owner.</div></div>
            </div>
          </div>

          {/* Phone mockup */}
          <div className="relative mx-auto animate-rise [animation-delay:150ms]" aria-hidden>
            <div className="absolute -inset-10 rounded-full blur-3xl opacity-40" style={{ background: "conic-gradient(from 90deg,#F2A33A,#2F9E6B,#2B3B86,#F2A33A)" }} />
            <div className="relative w-[300px] rounded-[42px] p-3 shadow-2xl" style={{ background: "#141B3D" }}>
              <div className="rounded-[32px] overflow-hidden" style={{ background: "#FBF7F0" }}>
                <div className="ink-block px-5 pt-7 pb-5"><div className="text-[11px] opacity-70">Hello,</div><div className="font-display font-bold text-lg">Lakshmi Gowda</div>
                  <div className="grid grid-cols-2 gap-2 mt-3 text-xs"><div className="rounded-xl p-2.5" style={{ background: "#ffffff14" }}><div className="opacity-70">This week</div><div className="font-bold text-base">₹4,820</div></div><div className="rounded-xl p-2.5" style={{ background: "#ffffff14" }}><div className="opacity-70">Jobs</div><div className="font-bold text-base">11</div></div></div></div>
                <div className="p-4">
                  <div className="rounded-2xl p-4 bg-white border hair">
                    <div className="eyebrow" style={{ color: "#A8600B" }}>New job for you</div>
                    <div className="flex items-center gap-3 mt-2"><CatIcon k="plumbing" size={40} /><div><div className="font-bold">Plumbing</div><div className="text-xs muted flex gap-2"><span className="flex items-center gap-0.5"><MapPin size={11} />2.1 km</span><span className="flex items-center gap-0.5"><Clock size={11} />10:00</span></div></div></div>
                    <div className="mt-3 text-xs muted">You get the full amount</div><div className="font-display text-3xl font-extrabold" style={{ color: "#1D6E49" }}>₹449</div>
                    <div className="grid grid-cols-2 gap-2 mt-3"><div className="rounded-xl py-2.5 text-center text-sm font-semibold border hair">No thanks</div><div className="rounded-xl py-2.5 text-center text-sm font-bold text-white animate-pulse-ring" style={{ background: "#2F9E6B" }}>Take job</div></div>
                  </div>
                  <div className="h-24" />
                </div>
              </div>
            </div>
            <div className="hidden sm:flex absolute -left-16 top-24 panel px-4 py-3 flex items-center gap-3 text-sm rotate-[-4deg]"><span className="w-9 h-9 rounded-xl grid place-items-center" style={{ background: "#E7F6EE", color: "#1D6E49" }}><HeartPulse size={18} /></span><div><div className="font-semibold">Insured on the job</div><div className="text-xs muted">accident cover included</div></div></div>
            <div className="hidden sm:flex absolute -right-12 bottom-24 panel px-4 py-3 flex items-center gap-3 text-sm rotate-[3deg]"><span className="w-9 h-9 rounded-xl grid place-items-center" style={{ background: "#FEF4E6", color: "#A8600B" }}><Vote size={18} /></span><div><div className="font-semibold">Workers voted</div><div className="text-xs muted">new price approved</div></div></div>
          </div>
        </div>
      </section>

      {/* Category marquee */}
      <section className="border-y hair bg-white py-5 overflow-hidden" aria-label="Services">
        <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
          {[...CATEGORIES, ...CATEGORIES, ...CATEGORIES, ...CATEGORIES].map((c, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2 rounded-2xl border hair" style={{ background: "#FBF7F0" }}>
              <CatIcon k={c.key} size={36} /><div className="text-sm"><div className="font-semibold">{c.names.en}</div><div className="muted text-xs">{inr(currentPrice(s, s.coops[0].id, c.key))} fixed price</div></div>
            </div>))}
        </div>
      </section>

      {/* Stats band */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="ink-block rounded-[28px] p-8 md:p-12 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl opacity-30" style={{ background: "#F2A33A" }} aria-hidden />
          <div className="eyebrow" style={{ color: "#F2A33A" }}>So far, across Bengaluru</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-6 relative">
            <Stat label="Paid to workers" big={<NumberTicker value={retained} prefix="₹" />} note="the full price of every job" />
            <Stat label="Worker support fund" big={<NumberTicker value={welfare} prefix="₹" />} note="for accidents and emergencies" accent="#7FE0B0" />
            <Stat label="Jobs done" big={<NumberTicker value={jobs} />} note="in the last 7 days" />
            <Stat label="Taken by an app company" big="₹0" note="there isn't one. Workers run it." accent="#F2A33A" />
          </div>
        </div>
      </section>

      {/* Payslip comparison */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="eyebrow" style={{ color: "#A8600B" }}>Where your money goes</div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-2">Same ₹{price} plumbing visit. Two very different payslips.</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <div className="panel p-7" style={{ background: "#FAFAF9" }}>
            <div className="flex items-center justify-between"><div className="font-semibold muted">A typical booking app</div><span className="chip" style={{ background: "#FDECEC", color: "#B83B40" }}>app takes a cut</span></div>
            <div className="mt-5 space-y-3 text-sm">
              <Row k="You pay" v={inr(price + 49)} /><Row k="App company's cut (25%)" v={"− " + inr(commission)} bad /><Row k="Busy-hour and extra fees" v="kept by the app" bad /><Row k="Insurance for the worker" v="none" bad />
            </div>
            <Bar pct={75} color="#9CA3AF" />
            <div className="mt-4 font-display text-4xl font-bold" style={{ color: "#6B7280" }}>{inr(price - commission)} <span className="text-base font-sans font-normal muted">to worker</span></div>
          </div>
          <div className="panel p-7 relative overflow-hidden" style={{ background: "linear-gradient(160deg,#E7F6EE,#ffffff 60%)", borderColor: "#2F9E6B55" }}>
            <div className="flex items-center justify-between"><div className="font-semibold" style={{ color: "#1D6E49" }}>Sangha</div><span className="chip" style={{ background: "#2F9E6B", color: "white" }}>owned by workers</span></div>
            <div className="mt-5 space-y-3 text-sm">
              <Row k="Job price (set by the workers)" v={inr(price)} good /><Row k="Worker support fund (3%)" v={"+ " + inr(price * 0.03)} good /><Row k="Small booking fee" v="+ ₹15" good /><Row k="Accident insurance on the job" v="included" good />
            </div>
            <Bar pct={100} color="#2F9E6B" />
            <div className="mt-4 font-display text-4xl font-bold" style={{ color: "#1D6E49" }}>{inr(price)} <span className="text-base font-sans font-normal muted">to the worker. All of it.</span></div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-white border-y hair py-24 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="eyebrow" style={{ color: "#A8600B" }}>How it works</div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 max-w-2xl">Booking takes about a minute.</h2>
          <ol className="grid md:grid-cols-5 gap-4 mt-12">
            {[
              [ShoppingBag, "Choose a service", "Pick what you need, where and when. You see the full price up front."],
              [Scale, "We find someone", "A skilled worker nearby who hasn't had much work this week gets the job."],
              [Smartphone, "They accept", "You'll see their name and rating as soon as they say yes."],
              [KeyRound, "Share your code", "Give them your 4-digit code when they arrive so the job can start."],
              [HeartPulse, "Done", "The worker is paid the full price and a little goes to their support fund."],
            ].map(([I, t, d], i) => { const Icon = I as typeof Scale; return (
              <li key={i} className="relative">
                <div className="flex items-center gap-3"><span className="font-display text-sm font-bold w-8 h-8 rounded-full grid place-items-center text-white" style={{ background: "#1E2A5A" }}>{i + 1}</span>{i < 4 && <span className="hidden md:block flex-1 h-px border-t-2 border-dashed hair" />}</div>
                <div className="mt-5 w-11 h-11 rounded-xl grid place-items-center" style={{ background: ["#FEF4E6", "#EEF0FA", "#E3F5F8", "#E7F6EE", "#FDECEC"][i], color: ["#A8600B", "#1E2A5A", "#0B7285", "#1D6E49", "#B83B40"][i] }}><Icon size={20} /></div>
                <div className="font-display font-bold text-lg mt-3">{t as string}</div><p className="text-sm muted mt-1 leading-relaxed">{d as string}</p>
              </li>); })}
          </ol>
        </div>
      </section>

      {/* Bento */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="eyebrow" style={{ color: "#A8600B" }}>Why it's different</div>
        <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 max-w-3xl">Built so workers get a fair deal.</h2>
        <div className="grid md:grid-cols-6 gap-4 mt-12">
          <div className="md:col-span-4 md:row-span-2 ink-block rounded-[22px] p-8 relative overflow-hidden">
            <Scale style={{ color: "#F2A33A" }} />
            <h3 className="font-display text-3xl font-bold mt-4">Everyone gets their share of work.</h3>
            <p className="mt-3 opacity-80 max-w-lg leading-relaxed">Most apps send every job to whoever is closest, so a few people get everything. Sangha gives priority to workers who've had less work. We tested both approaches on the same 600 bookings:</p>
            <div className="grid sm:grid-cols-3 gap-4 mt-8">
              <Compare label="Fairness score (out of 100)" a={String(fairnessScore(near.gini))} b={String(fairnessScore(fair.gini))} />
              <Compare label="Workers left with no jobs" a={`${(near.zeroJobPct * 100).toFixed(0)}%`} b={`${(fair.zeroJobPct * 100).toFixed(0)}%`} />
              <Compare label="Travel per job" a={`${near.meanKm.toFixed(1)} km`} b={`${fair.meanKm.toFixed(1)} km`} cost />
            </div>
            <Link href="/sim" className="inline-flex items-center gap-2 mt-8 font-semibold rounded-xl px-4 py-2.5 cursor-pointer transition-colors hover:bg-white/20" style={{ background: "#ffffff14" }}>See the full comparison <ArrowRight size={16} /></Link>
          </div>
          <Tile className="md:col-span-2" icon={Vote} tone={["#FEF4E6", "#A8600B"]} title="Workers set the prices">
            Prices only change when the workers vote for it. Nobody can raise them on their own.
            <div className="mt-4 h-2.5 rounded-full overflow-hidden flex" style={{ background: "#F1EBE0" }}><div style={{ width: "80%", background: "#2F9E6B" }} /><div style={{ width: "20%", background: "#E0565B" }} /></div>
            <div className="flex justify-between text-xs mt-1.5"><span>80% voted yes</span><span>approved ✓</span></div>
          </Tile>
          <Tile className="md:col-span-2" icon={HeartPulse} tone={["#E7F6EE", "#1D6E49"]} title="A safety net in every booking">3% of each booking goes to a support fund, and workers are insured while they work.</Tile>
          <Tile className="md:col-span-2" icon={ShieldCheck} tone={["#EEF0FA", "#1E2A5A"]} title="Nothing changes in secret">
            Every vote and price change is recorded. If anyone tampers with the record, it shows.
            
          </Tile>
          <Tile className="md:col-span-2" icon={MousePointerClick} tone={["#F1EAFB", "#6B3FB0"]} title="Simple for everyone">Big buttons and one step at a time. It works on any phone, even a basic one.</Tile>
          <Tile className="md:col-span-2" icon={TrendingDown} tone={["#FDECEC", "#B83B40"]} title="No surge pricing">The price is the same when it rains, late at night or on a holiday.</Tile>
        </div>
      </section>

      {/* Portals */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-display text-3xl font-bold">Who are you?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {[
            ["/app/book", ShoppingBag, "I need a service", "Book a trusted local worker", ["#FEF4E6", "#A8600B"]],
            ["/w", Smartphone, "I'm a worker", "See jobs, earnings and votes", ["#E7F6EE", "#1D6E49"]],
            ["/coop/blr-south/overview", LayoutDashboard, "I run a cooperative", "Manage your workers, jobs and prices", ["#EEF0FA", "#1E2A5A"]],
            ["/fed/overview", Landmark, "Government officer", "See how every area is doing", ["#F1EAFB", "#6B3FB0"]],
          ].map(([href, I, t, d, tone]) => { const Icon = I as typeof Scale; const [bg, fg] = tone as string[]; return (
            <Link key={href as string} href={href as string} className="panel panel-hover p-6 group">
              <span className="w-12 h-12 rounded-2xl grid place-items-center" style={{ background: bg, color: fg }}><Icon size={22} /></span>
              <div className="font-display font-bold text-xl mt-5 flex items-center justify-between">{t as string}<ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></div>
              <p className="text-sm muted mt-1">{d as string}</p>
            </Link>); })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 pb-24 scroll-mt-24">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-center">Questions people ask</h2>
        <div className="mt-8 space-y-3">
          {[
            ["What's a cooperative?", "It's a group of local workers who own and run a business together. There's no outside company or boss taking a cut. Each worker gets one vote on how things are run, including prices."],
            ["What will I pay?", "You pay the job price plus a small support fund contribution and a flat ₹15 booking fee, and the total is shown before you pay. There's no surge pricing."],
            ["How do I know the worker is trustworthy?", "Every worker is checked and approved by the cooperative, and you can see their rating. They can only start the job with the 4-digit code you give them."],
            ["Why might a worker come from a little further away?", "So that work is shared fairly. Sangha gives priority to good workers who've had fewer jobs that week, even if someone else is slightly closer."],
          ].map(([q, a]) => (
            <details key={q} className="panel p-5 group cursor-pointer">
              <summary className="flex items-center justify-between font-semibold list-none">{q}<ChevronDown size={18} className="muted transition-transform group-open:rotate-180" /></summary>
              <p className="muted mt-3 leading-relaxed">{a}</p>
            </details>))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="rounded-[28px] p-10 md:p-14 grid md:grid-cols-[1fr_auto] gap-8 items-center relative overflow-hidden" style={{ background: "#F2A33A" }}>
          <div className="absolute inset-0 dots opacity-40" aria-hidden />
          <div className="relative"><h2 className="font-display text-4xl md:text-5xl font-extrabold" style={{ color: "#141B3D" }}>Hire your neighbour. Fund their future.</h2>
            <p className="mt-3 text-lg" style={{ color: "#3D2A0A" }}>When you book, the worker keeps the full price.</p></div>
          <div className="relative flex gap-3"><Link href="/app/book" className="btn !px-6 !py-3.5">Book now <ArrowRight size={18} /></Link><Link href="/join" className="btn btn-ghost !px-6 !py-3.5">Join as a worker</Link></div>
        </div>
      </section>

      <footer className="border-t hair bg-white">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-wrap justify-between gap-6 text-sm">
          <div><Logo /><p className="muted mt-3 max-w-xs">Local workers, fairly paid. A prototype built for Smart India Hackathon 2026.</p></div>
          <div className="muted space-y-1"><div className="flex items-center gap-2"><Check size={14} /> Demo payments, no real money</div><div className="flex items-center gap-2"><Check size={14} /> Government scheme links are for demo</div><div className="flex items-center gap-2"><Check size={14} /> Sample Bengaluru data</div></div>
        </div>
      </footer>
    </main>
  );
}

function Stat({ label, big, note, accent }: { label: string; big: React.ReactNode; note: string; accent?: string }) {
  return <div><div className="text-sm opacity-70">{label}</div><div className="font-display text-3xl lg:text-[2.6rem] leading-tight font-extrabold mt-2 break-words" style={{ color: accent }}>{big}</div><div className="text-xs opacity-60 mt-2">{note}</div></div>;
}
function Row({ k, v, bad, good }: { k: string; v: string; bad?: boolean; good?: boolean }) {
  return <div className="flex items-end"><span className="flex items-center gap-2">{bad ? <X size={15} color="#B83B40" /> : good ? <Check size={15} color="#1D6E49" /> : <span className="w-[15px]" />}{k}</span><span className="leader" /><span className="font-semibold" style={{ color: bad ? "#B83B40" : undefined }}>{v}</span></div>;
}
function Bar({ pct, color }: { pct: number; color: string }) {
  return <div className="mt-6 h-3 rounded-full overflow-hidden" style={{ background: "#00000010" }}><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>;
}
function Compare({ label, a, b, cost }: { label: string; a: string; b: string; cost?: boolean }) {
  return <div className="rounded-2xl p-4" style={{ background: "#ffffff10" }}><div className="text-xs opacity-70">{label}</div>
    <div className="flex items-baseline gap-2 mt-2"><span className="opacity-50 line-through text-lg">{a}</span><ArrowRight size={14} className="opacity-60" /><span className="font-display text-3xl font-bold" style={{ color: cost ? "#F2A33A" : "#7FE0B0" }}>{b}</span></div>
    <div className="text-[11px] opacity-60 mt-1">{cost ? "a small trade-off" : "typical app → Sangha"}</div></div>;
}
function Tile({ icon: Icon, title, children, tone, className = "" }: { icon: typeof Scale; title: string; children: React.ReactNode; tone: string[]; className?: string }) {
  return <div className={`panel p-6 ${className}`}><span className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: tone[0], color: tone[1] }}><Icon size={20} /></span><h3 className="font-display font-bold text-lg mt-4">{title}</h3><div className="muted text-sm mt-1.5 leading-relaxed">{children}</div></div>;
}
