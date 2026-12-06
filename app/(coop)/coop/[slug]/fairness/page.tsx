import Link from "next/link";
import { loadCoop } from "@/lib/coop";
import { gini, lorenz } from "@/lib/matching";
import { Histogram, LorenzChart } from "@/components/charts";
import { Avatar, Kpi, PageHead, SectionTitle } from "@/components/ui";
import { Scale, Gauge, TrendingUp, UserX, ArrowRight } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Fairness({ params }: { params: Promise<{ slug: string }> }) {
  const { coop, members } = await loadCoop(params);
  const act = members.filter((m) => m.status === "active"), jobs = act.map((m) => m.stats.jobsWeek);
  const max = Math.max(...jobs, 0), hist = Array.from({ length: max + 1 }, (_, i) => ({ bucket: String(i), n: jobs.filter((j) => j === i).length }));
  const idle = act.filter((m) => m.stats.jobsWeek < coop.params.minWeeklyJobs);
  const g = gini(jobs);
  return (<>
    <PageHead eyebrow="Fair rotation" title="Fairness monitor" sub="How this week's jobs are spread across active members"><Link href="/sim" className="btn btn-ghost">Simulation proof <ArrowRight size={16} /></Link></PageHead>
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <Kpi icon={Scale} tone={g < 0.3 ? "leaf" : "rose"} label="Gini (jobs)" value={g.toFixed(3)} sub="0 = perfectly equal" />
      <Kpi icon={Gauge} label="Mean jobs/member" value={(jobs.reduce((a, b) => a + b, 0) / (jobs.length || 1)).toFixed(1)} />
      <Kpi icon={TrendingUp} tone="saffron" label="Below floor" value={String(idle.length)} sub={`< ${coop.params.minWeeklyJobs} jobs · boosted`} />
      <Kpi icon={UserX} tone="rose" label="Zero jobs" value={String(jobs.filter((j) => !j).length)} />
    </div>
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      <section className="panel p-6"><SectionTitle>Lorenz curve</SectionTitle><LorenzChart series={[{ label: "This week", lorenz: lorenz(jobs) }]} /></section>
      <section className="panel p-6"><SectionTitle>Jobs per member</SectionTitle><Histogram data={hist} color="#2B3B86" /></section>
    </div>
    <section className="panel p-6 mt-6"><SectionTitle>Members getting a floor boost</SectionTitle>
      <div className="flex flex-wrap gap-2">{idle.map((m) => <span key={m.id} className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 text-sm border hair bg-white"><Avatar name={m.name} size={24} />{m.name}<b className="ml-1" style={{ color: "#A8600B" }}>{m.stats.jobsWeek}</b></span>)}
        {!idle.length && <span className="muted text-sm">Everyone is above the floor this week.</span>}</div></section>
  </>);
}
