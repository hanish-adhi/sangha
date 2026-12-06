import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { ArrowLeft, Target, MapPin, Scale, BadgeCheck, Repeat } from "lucide-react";

export const dynamic = "force-dynamic";
const level = (v: number) => (v >= 0.75 ? "Strong" : v >= 0.4 ? "Medium" : v > 0 ? "Low" : "—");
export default async function Why({ params, searchParams }: { params: Promise<{ bookingId: string }>; searchParams: Promise<{ m?: string }> }) {
  const { bookingId } = await params;
  const { s, m, q } = resolveWorker(await searchParams);
  const b = s.bookings.find((x) => x.id === bookingId);
  if (!b?.assignment) return <div className="p-6">We couldn't find this job.</div>;
  const bd = b.assignment.breakdown;
  const rows = [
    ["Your skills", bd.skill, "This job matches what you do best.", Target, "#2B5BB8"],
    ["Distance", bd.proximity, "You're close enough to get there easily.", MapPin, "#0B7285"],
    ["Your turn", bd.fairness, `You've had ${m.stats.jobsWeek} jobs this week. Workers with fewer jobs get offers first, so everyone earns.`, Scale, "#A8600B"],
    ["Reliability", bd.reliability, "You usually accept and finish jobs, and customers rate you well.", BadgeCheck, "#1D6E49"],
    ["Returning customer", bd.continuity, "Extra points if this customer has booked you before.", Repeat, "#6B3FB0"],
  ] as const;
  return (
    <div className="pb-28">
      <WorkerTop m={m} />
      <div className="p-4">
        <Link href={`/w${q}`} className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 cursor-pointer" style={{ color: "#2B3B86" }}><ArrowLeft size={16} />Back</Link>
        <h1 className="font-display text-2xl font-bold">Why did I get this job?</h1>
        <div className="panel p-5 mt-4">
          <div className="font-display text-xl font-bold" style={{ color: "#1E2A5A" }}>{b.assignment.rank === 1 ? "You were the best match" : `You were match #${b.assignment.rank}`}</div>
          <div className="text-sm muted mt-1">out of {b.assignment.poolSize} workers who could do this job</div>
        </div>
        <div className="mt-4 space-y-3">
          {rows.map(([k, v, why, Icon, c]) => (
            <div key={k} className="panel p-4">
              <div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: c + "18", color: c }}><Icon size={18} /></span>
                <div className="flex-1"><div className="flex justify-between text-sm"><b>{k}</b><span className="font-semibold text-xs" style={{ color: c }}>{level(v)}</span></div>
                  <div className="h-2.5 rounded-full mt-2" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${Math.max(3, v * 100)}%`, background: c }} /></div></div></div>
              <div className="text-sm muted mt-2 pl-[52px]">{why}</div>
            </div>
          ))}
        </div>
        <p className="text-sm muted mt-5 text-center">Workers decide together, by vote, how much each of these counts.</p>
      </div>
      <WorkerNav q={q} active="/w" />
    </div>
  );
}
