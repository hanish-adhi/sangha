import Link from "next/link";
import { notFound } from "next/navigation";
import { coopBySlug, db } from "@/lib/store";
import { Logo } from "@/components/ui";
import { LayoutDashboard, Users, KanbanSquare, IndianRupee, Vote, Scale, ScrollText, Globe2 } from "lucide-react";

export default async function CoopLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const coop = coopBySlug(slug); if (!coop) notFound();
  const nav = [["overview", LayoutDashboard, "Overview"], ["members", Users, "Members"], ["dispatch", KanbanSquare, "Dispatch"], ["rate-card", IndianRupee, "Rate card"], ["proposals", Vote, "Proposals"], ["fairness", Scale, "Fairness"], ["audit", ScrollText, "Audit log"]] as const;
  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 border-r hair p-4 flex flex-col gap-1 sticky top-0 h-screen" style={{ background: "var(--panel)" }}>
        <Logo className="mb-4" />
        <div className="text-xs muted uppercase tracking-wider px-2">Cooperative</div>
        <div className="flex flex-col gap-1 mb-3">{db().coops.map((c) => <Link key={c.slug} href={`/coop/${c.slug}/overview`} className="px-2 py-1 text-sm rounded-md truncate" style={{ background: c.slug === slug ? "#F2A33A22" : undefined, fontWeight: c.slug === slug ? 600 : 400 }}>{c.name}</Link>)}</div>
        {nav.map(([p, Icon, label]) => <Link key={p} href={`/coop/${slug}/${p}`} className="flex items-center gap-2 px-2 py-2 text-sm rounded-md hover:bg-black/5"><Icon size={16} />{label}</Link>)}
        <div className="mt-auto"><Link href="/fed/overview" className="flex items-center gap-2 px-2 py-2 text-sm muted"><Globe2 size={16} />Federation view</Link></div>
      </aside>
      <main className="flex-1 p-8 max-w-[1200px]">{children}</main>
    </div>
  );
}
