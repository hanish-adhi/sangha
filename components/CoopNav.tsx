"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, KanbanSquare, IndianRupee, Vote, Scale, ScrollText } from "lucide-react";
const NAV = [["overview", LayoutDashboard, "Home"], ["dispatch", KanbanSquare, "Live jobs"], ["members", Users, "Workers"], ["rate-card", IndianRupee, "Prices"], ["proposals", Vote, "Votes"], ["fairness", Scale, "Fair share of work"], ["audit", ScrollText, "Change history"]] as const;
export default function CoopNav({ slug, openProposals }: { slug: string; openProposals: number }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Cooperative dashboard">
      {NAV.map(([p, Icon, label]) => { const href = `/coop/${slug}/${p}`, on = path === href; return (
        <Link key={p} href={href} aria-current={on ? "page" : undefined} className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors cursor-pointer" style={{ background: on ? "#ffffff" : undefined, color: on ? "#141B3D" : "#ffffffcc", fontWeight: on ? 700 : 500 }}>
          <Icon size={18} />{label}{p === "proposals" && openProposals > 0 && <span className="ml-auto chip !px-2" style={{ background: "#F2A33A", color: "#141B3D" }}>{openProposals}</span>}
        </Link>); })}
    </nav>
  );
}
