import { loadCoop } from "@/lib/coop";
import { verifyChain } from "@/lib/audit";
import { AUDIT_TEXT, PROPOSAL_KIND } from "@/lib/labels";
import { PageHead } from "@/components/ui";
import { ShieldCheck, ShieldAlert, Vote, Ban, CheckCircle2, XCircle, Building2, UserCog } from "lucide-react";
export const dynamic = "force-dynamic";
const ICON: Record<string, [typeof Vote, string, string]> = {
  PROPOSAL_OPENED: [Vote, "#FEF4E6", "#A8600B"], VOTE_CAST: [Vote, "#EEF0FA", "#1E2A5A"], PROPOSAL_EXECUTED: [CheckCircle2, "#E7F6EE", "#1D6E49"], PROPOSAL_FAILED: [XCircle, "#FDECEC", "#B83B40"],
  DIRECT_EDIT_BLOCKED: [Ban, "#FDECEC", "#B83B40"], COOP_CREATED: [Building2, "#EEF0FA", "#1E2A5A"], MEMBER_ACTIVE: [UserCog, "#E7F6EE", "#1D6E49"], MEMBER_SUSPENDED: [UserCog, "#FDECEC", "#B83B40"],
};
export default async function Audit({ params }: { params: Promise<{ slug: string }> }) {
  const { s, coop } = await loadCoop(params);
  const v = verifyChain(s.audit);
  const rows = s.audit.filter((e) => e.coopId === coop.id).reverse();
  const title = (id: unknown) => s.proposals.find((p) => p.id === id)?.title;
  const detail = (e: (typeof rows)[number]) => {
    const p = e.payload as Record<string, unknown>;
    if (p?.proposalId) { const t = title(p.proposalId); return t ? `"${t}"` : ""; }
    if (p?.memberId) return s.members.find((m) => m.id === p.memberId)?.name ?? "";
    if (p?.name) return String(p.name);
    return "";
  };
  return (<>
    <PageHead title="Change history" sub="Votes, price changes and other important actions are recorded here. If anyone alters the record, you'll see a warning.">
      <span className="chip !text-sm !py-2 !px-3.5" style={{ background: v.ok ? "#E7F6EE" : "#FDECEC", color: v.ok ? "#1D6E49" : "#B83B40" }}>{v.ok ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}{v.ok ? "Record checked: nothing has been changed" : "Warning: this record was tampered with"}</span>
    </PageHead>
    <div className="panel divide-y divide-[#E9E2D6]">
      {rows.map((e) => { const [I, bg, fg] = ICON[e.action] ?? [Vote, "#EEF0FA", "#1E2A5A"]; const p = e.payload as Record<string, unknown>; return (
        <div key={e.seq} className="flex items-start gap-4 p-5">
          <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: bg, color: fg }}><I size={18} /></span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold">{AUDIT_TEXT[e.action] ?? e.action}{typeof p?.type === "string" && <span className="muted font-normal"> · {PROPOSAL_KIND[p.type]}</span>}</div>
            {detail(e) && <div className="text-sm muted mt-0.5">{detail(e)}</div>}
            {typeof p?.yes === "number" && <div className="text-xs muted mt-1">{String(p.yes)} yes · {String(p.no)} no</div>}
          </div>
          <div className="text-xs muted whitespace-nowrap">{new Date(e.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
        </div>); })}
    </div>
  </>);
}
