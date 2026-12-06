import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";
import { ArrowLeft, Target, MapPin, Scale, BadgeCheck, Repeat } from "lucide-react";

export const dynamic = "force-dynamic";
export default async function Why({ params, searchParams }: { params: Promise<{ bookingId: string }>; searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { bookingId } = await params;
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const b = s.bookings.find((x) => x.id === bookingId);
  const coop = s.coops.find((c) => c.id === b?.coopId);
  if (!b?.assignment || !coop) return <div className="p-6">No assignment data.</div>;
  const w = coop.params.matcherWeights, bd = b.assignment.breakdown;
  const rows = [
    ["Skill match", bd.skill, w.skill, "Your primary skill fits this job", Target, "#2B5BB8"],
    ["Distance", bd.proximity, w.proximity, "Closer is better, within your radius", MapPin, "#0B7285"],
    ["Fair share", bd.fairness, w.fairness, `You have ${m.stats.jobsWeek} jobs this week; members with fewer jobs move up`, Scale, "#A8600B"],
    ["Reliability", bd.reliability, w.reliability, "Acceptance, completion and a smoothed rating", BadgeCheck, "#1D6E49"],
    ["Continuity", bd.continuity, w.continuity, "Repeat customer, if both opted in", Repeat, "#6B3FB0"],
  ] as const;
  return (
    <div className="pb-28">
      <WorkerTop m={m} lang={lang} path={`/w/why/${bookingId}`} />
      <div className="p-4">
        <Link href={`/w${q}`} className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 cursor-pointer" style={{ color: "#2B3B86" }}><ArrowLeft size={16} />Back</Link>
        <h1 className="font-display text-2xl font-bold">{t(lang, "whyMe")}</h1>
        <div className="panel p-5 mt-4 flex items-center gap-4">
          <div className="font-display text-5xl font-extrabold" style={{ color: "#1E2A5A" }}>#{b.assignment.rank}</div>
          <div className="text-sm">of <b>{b.assignment.poolSize}</b> eligible members<div className="muted">total score {b.assignment.score.toFixed(2)}</div></div>
        </div>
        <div className="mt-4 space-y-3">
          {rows.map(([k, v, wt, why, Icon, c]) => (
            <div key={k} className="panel p-4">
              <div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: c + "18", color: c }}><Icon size={18} /></span>
                <div className="flex-1"><div className="flex justify-between text-sm"><b>{k}</b><span className="muted tabular-nums font-mono text-xs">{v.toFixed(2)} × {wt} = <b style={{ color: c }}>{(v * wt).toFixed(2)}</b></span></div>
                  <div className="h-2.5 rounded-full mt-2" style={{ background: "#F1EBE0" }}><div className="h-2.5 rounded-full" style={{ width: `${Math.max(3, v * 100)}%`, background: c }} /></div></div></div>
              <div className="text-xs muted mt-2 pl-[52px]">{why}</div>
            </div>
          ))}
        </div>
        <p className="text-xs muted mt-5 text-center">Weights are set by member vote. Declining an offer doesn't lower your fair-share score.</p>
      </div>
      <WorkerNav q={q} lang={lang} active="/w" />
    </div>
  );
}
