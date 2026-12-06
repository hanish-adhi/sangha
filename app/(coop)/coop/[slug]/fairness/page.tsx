import { loadCoop } from "@/lib/coop";
import { gini, lorenz } from "@/lib/matching";
import { Histogram, LorenzChart } from "@/components/charts";
import { Kpi, PageHead } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Fairness({ params }: { params: Promise<{ slug: string }> }) {
  const { coop, members } = await loadCoop(params);
  const act = members.filter((m) => m.status === "active"), jobs = act.map((m) => m.stats.jobsWeek);
  const max = Math.max(...jobs, 0), hist = Array.from({ length: max + 1 }, (_, i) => ({ bucket: String(i), n: jobs.filter((j) => j === i).length }));
  const idle = act.filter((m) => m.stats.jobsWeek < coop.params.minWeeklyJobs);
  return (<>
    <PageHead title="Fairness monitor" sub="Distribution of jobs this week across active members" />
    <div className="panel grid grid-cols-4"><Kpi label="Gini (jobs)" value={gini(jobs).toFixed(3)} /><Kpi label="Mean jobs/member" value={(jobs.reduce((a, b) => a + b, 0) / (jobs.length || 1)).toFixed(1)} />
      <Kpi label="Below floor" value={String(idle.length)} sub={`< ${coop.params.minWeeklyJobs} jobs, boosted`} /><Kpi label="Zero jobs" value={String(jobs.filter((j) => !j).length)} /></div>
    <div className="grid md:grid-cols-2 gap-6 mt-6">
      <section className="panel p-5"><h2 className="font-semibold">Lorenz curve</h2><LorenzChart series={[{ label: coop.name.split(" ")[0] + " this week", lorenz: lorenz(jobs) }]} /></section>
      <section className="panel p-5"><h2 className="font-semibold">Jobs per member</h2><Histogram data={hist} /></section>
    </div>
    <section className="panel p-5 mt-6"><h2 className="font-semibold mb-2">Members getting a floor boost</h2>
      <div className="flex flex-wrap gap-2">{idle.map((m) => <span key={m.id} className="chip">{m.name} · {m.stats.jobsWeek}</span>)}</div></section>
  </>);
}
