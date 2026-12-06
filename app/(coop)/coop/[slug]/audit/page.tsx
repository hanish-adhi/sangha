import { loadCoop } from "@/lib/coop";
import { verifyChain } from "@/lib/audit";
import { PageHead } from "@/components/ui";
import { ShieldCheck, ShieldAlert, Link2 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Audit({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop } = await loadCoop(params);
  const v = verifyChain(s.audit);
  const rows = s.audit.filter((e) => e.coopId === coop.id).reverse();
  return (<>
    <PageHead eyebrow="Tamper-evident" title="Audit log" sub="SHA-256 hash chain: each entry commits to the one before it.">
      <span className="chip !text-sm !py-2 !px-3.5" style={{ background: v.ok ? "#E7F6EE" : "#FDECEC", color: v.ok ? "#1D6E49" : "#B83B40" }}>{v.ok ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}{v.ok ? `Chain verified · ${s.audit.length} entries` : `Broken at #${v.brokenAt}`}</span>
    </PageHead>
    <div className="rounded-[18px] p-2 max-h-[70vh] overflow-auto scroll-thin font-mono text-xs" style={{ background: "#0F1428", color: "#E7E5E4" }}>
      {rows.map((e, i) => (
        <div key={e.seq} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
          <div className="flex flex-col items-center"><span className="w-8 h-8 rounded-lg grid place-items-center text-[11px] font-bold" style={{ background: "#ffffff12" }}>#{e.seq}</span>{i < rows.length - 1 && <span className="w-px flex-1 mt-1" style={{ background: "#ffffff20" }} />}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><b className="px-2 py-0.5 rounded-md" style={{ background: e.action.includes("BLOCKED") ? "#E0565B33" : e.action.includes("EXECUTED") ? "#2F9E6B33" : "#F2A33A26", color: e.action.includes("BLOCKED") ? "#FCA5A5" : e.action.includes("EXECUTED") ? "#7FE0B0" : "#F8C97A" }}>{e.action}</b><span className="opacity-60">by {e.actor}</span><span className="opacity-40 ml-auto">{new Date(e.at).toLocaleString("en-IN")}</span></div>
            <div className="opacity-75 break-all mt-1.5">{JSON.stringify(e.payload)}</div>
            <div className="flex items-center gap-2 mt-1.5 opacity-60"><span>{e.prevHash.slice(0, 12)}…</span><Link2 size={11} /><span style={{ color: "#7FE0B0" }}>{e.hash.slice(0, 12)}…</span></div>
          </div>
        </div>))}
    </div>
  </>);
}
