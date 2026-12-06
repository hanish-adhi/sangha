import { loadCoop } from "@/lib/coop";
import { verifyChain } from "@/lib/audit";
import { PageHead } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Audit({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop } = await loadCoop(params);
  const v = verifyChain(s.audit);
  const rows = s.audit.filter((e) => e.coopId === coop.id).reverse();
  return (<>
    <PageHead title="Audit log" sub="SHA-256 hash chain: each entry commits to the previous one">
      <span className="chip !text-sm" style={{ color: v.ok ? "#2F9E6B" : "#dc2626" }}>{v.ok ? `✓ chain verified (${s.audit.length} entries)` : `✗ broken at #${v.brokenAt}`}</span>
    </PageHead>
    <div className="panel p-4 font-mono text-xs space-y-3 max-h-[70vh] overflow-auto" style={{ background: "#0f1324", color: "#e7e5e4" }}>
      {rows.map((e) => <div key={e.seq} className="border-b border-white/10 pb-2">
        <div><span className="opacity-60">#{e.seq} {new Date(e.at).toLocaleString("en-IN")}</span> <b style={{ color: e.action.includes("BLOCKED") ? "#f87171" : "#F2A33A" }}>{e.action}</b> <span className="opacity-70">by {e.actor}</span></div>
        <div className="opacity-80 break-all">{JSON.stringify(e.payload)}</div>
        <div className="opacity-50">prev {e.prevHash.slice(0, 16)}… → hash <span style={{ color: "#7fe0b0" }}>{e.hash.slice(0, 16)}…</span></div></div>)}
    </div>
  </>);
}
