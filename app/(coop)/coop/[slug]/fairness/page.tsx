import Link from "next/link";
import { loadCoop } from "@/lib/coop";
import { gini, lorenz } from "@/lib/matching";
import { fairnessScore } from "@/lib/labels";
import { Histogram, LorenzChart } from "@/components/charts";
import { Avatar, Kpi, PageHead, SectionTitle } from "@/components/ui";
import { Scale, Gauge, TrendingUp, UserX, ArrowRight } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Fairness({ params }: { params: Promise<{ slug: string }> }) {
  const { coop, members } = await loadCoop(params);
  const act = members.filter((m) => m.status === "active"), jobs = act.map((m) => m.stats.jobsWeek);
  const max = Math.max(...jobs, 0), hist = Array.from({ length: max + 1 }, (_, i) => ({ bucket: String(i), n: jobs.filter((j) => j === i).length }));
  const idle = act.filter((m) => m.stats.jobsWeek < coop.params.minWeeklyJobs);
  const score = fairnessScore(gini(jobs));
  return (<>
    <PageHead title="Fair share of work" sub="Is everyone getting enough jobs this week? Workers with fewer jobs are offered the next ones first."><Link href="/sim" className="btn btn-ghost">How we compare to other apps <ArrowRight size={16} /></Link></PageHead>
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <Kpi icon={Scale} tone={score >= 70 ? "leaf" : "rose"} label="Fair share score" value={`${score}/100`} sub="100 means everyone has the same number of jobs" />
      <Kpi icon={Gauge} label="Average jobs per worker" value={(jobs.reduce((a, b) => a + b, 0) / (jobs.length || 1)).toFixed(1)} sub="this week" />
      <Kpi icon={TrendingUp} tone="saffron" label="Getting priority" value={String(idle.length)} sub={`fewer than ${coop.params.minWeeklyJobs} jobs so far`} />
      <Kpi icon={UserX} tone="rose" label="Workers with no jobs" value={String(jobs.filter((j) => !j).length)} sub="this week" />
    </div>
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      <section className="panel p-6"><SectionTitle>How many jobs each worker got</SectionTitle><p className="text-sm muted -mt-2 mb-3">Each bar shows how many workers had that many jobs this week. Bars bunched in the middle mean work is shared well.</p><Histogram data={hist} color="#2B3B86" /></section>
      <section className="panel p-6"><SectionTitle>Share of all jobs</SectionTitle><p className="text-sm muted -mt-2 mb-3">The closer the green line is to the dotted line, the more evenly work is shared.</p><LorenzChart series={[{ label: "This week", lorenz: lorenz(jobs) }]} /></section>
    </div>
    <section className="panel p-6 mt-6"><SectionTitle>Workers getting priority for the next jobs</SectionTitle>
      <div className="flex flex-wrap gap-2">{idle.map((m) => <span key={m.id} className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 text-sm border hair bg-white"><Avatar name={m.name} size={24} />{m.name}<span className="muted ml-1">{m.stats.jobsWeek} {m.stats.jobsWeek === 1 ? "job" : "jobs"}</span></span>)}
        {!idle.length && <span className="muted text-sm">Everyone has had enough work this week.</span>}</div></section>
  </>);
}
