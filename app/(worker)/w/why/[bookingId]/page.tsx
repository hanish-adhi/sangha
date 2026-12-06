import Link from "next/link";
import { resolveWorker } from "@/lib/worker";
import { t } from "@/lib/i18n";
import { WorkerTop, WorkerNav } from "@/components/WorkerChrome";

export const dynamic = "force-dynamic";
export default async function Why({ params, searchParams }: { params: Promise<{ bookingId: string }>; searchParams: Promise<{ m?: string; lang?: string }> }) {
  const { bookingId } = await params;
  const { s, m, lang, q } = resolveWorker(await searchParams);
  const b = s.bookings.find((x) => x.id === bookingId);
  const coop = s.coops.find((c) => c.id === b?.coopId);
  if (!b?.assignment || !coop) return <div className="p-6">No assignment data.</div>;
  const w = coop.params.matcherWeights, bd = b.assignment.breakdown;
  const rows = [
    ["Skill match", bd.skill, w.skill, "Your primary skill fits this job"],
    ["Distance", bd.proximity, w.proximity, "Closer is better, within your radius"],
    ["Fair share", bd.fairness, w.fairness, `You have ${m.stats.jobsWeek} jobs this week; members with fewer jobs move up`],
    ["Reliability", bd.reliability, w.reliability, "Acceptance, completion and a smoothed rating"],
    ["Continuity", bd.continuity, w.continuity, "Repeat customer, if both opted in"],
  ] as const;
  return (
    <div className="pb-24">
      <WorkerTop m={m} lang={lang} path={`/w/why/${bookingId}`} />
      <div className="p-5">
        <h1 className="text-xl font-semibold">{t(lang, "whyMe")}</h1>
        <p className="muted text-sm mt-1">You were ranked <b>#{b.assignment.rank}</b> of {b.assignment.poolSize} eligible members. Total score {b.assignment.score.toFixed(2)}.</p>
        <div className="mt-5 space-y-4">
          {rows.map(([k, v, wt, why]) => (
            <div key={k}><div className="flex justify-between text-sm"><b>{k}</b><span className="muted tabular-nums">{v.toFixed(2)} × {wt} = {(v * wt).toFixed(2)}</span></div>
              <div className="h-3 rounded-full mt-1" style={{ background: "var(--line)" }}><div className="h-3 rounded-full" style={{ width: `${v * 100}%`, background: k === "Fair share" ? "#F2A33A" : "#1E2A5A" }} /></div>
              <div className="text-xs muted mt-1">{why}</div></div>
          ))}
        </div>
        <p className="text-xs muted mt-6">Weights are set by member vote. Declining an offer doesn't lower your fair-share score.</p>
        <Link href={`/w${q}`} className="btn mt-4">← Back</Link>
      </div>
      <WorkerNav q={q} lang={lang} active="/w" />
    </div>
  );
}
