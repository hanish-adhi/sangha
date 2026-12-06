import Link from "next/link";
import { notFound } from "next/navigation";
import { coopBySlug, db } from "@/lib/store";
import { Logo } from "@/components/ui";
import CoopNav from "@/components/CoopNav";
import { Globe2, Search, ShieldCheck } from "lucide-react";

export default async function CoopLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const coop = coopBySlug(slug); if (!coop) notFound();
  const s = db();
  const open = s.proposals.filter((p) => p.coopId === coop.id && p.status === "open").length;
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 ink-block p-4 flex flex-col gap-4 sticky top-0 h-screen">
        <Logo light className="px-2 pt-1" />
        <div className="rounded-2xl p-3" style={{ background: "#ffffff12" }}>
          <div className="text-[10px] uppercase tracking-widest opacity-60 mb-1.5">Cooperative</div>
          <div className="flex flex-col gap-1">{s.coops.map((c) => <Link key={c.slug} href={`/coop/${c.slug}/overview`} className="flex items-center gap-2 px-2 py-1.5 text-[13px] rounded-lg transition-colors cursor-pointer hover:bg-white/10" style={{ background: c.slug === slug ? "#F2A33A" : undefined, color: c.slug === slug ? "#141B3D" : "#ffffffcc", fontWeight: c.slug === slug ? 700 : 400 }}>
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.slug === slug ? "#141B3D" : "#ffffff66" }} /><span className="truncate">{c.name}</span></Link>)}</div>
        </div>
        <CoopNav slug={slug} openProposals={open} />
        <div className="mt-auto space-y-2">
          <div className="rounded-xl p-3 text-xs flex items-start gap-2" style={{ background: "#2F9E6B26" }}><ShieldCheck size={16} className="shrink-0" color="#7FE0B0" /><span className="opacity-90">Price, fee and weight changes need a passed member vote.</span></div>
          <Link href="/fed/overview" className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl hover:bg-white/10 transition-colors cursor-pointer opacity-80"><Globe2 size={18} />Federation view</Link>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 border-b hair backdrop-blur-md" style={{ background: "#FBF7F0e6" }}>
          <div className="px-8 py-3 flex items-center justify-between gap-4">
            <div className="text-sm muted truncate">Coop admin <span className="mx-1.5">/</span><b style={{ color: "var(--fg)" }}>{coop.name}</b></div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 input !w-64 !py-2 text-sm muted"><Search size={15} />Search members, jobs…<kbd className="ml-auto text-[10px] font-mono border hair rounded px-1.5">⌘K</kbd></div>
              <span className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold" style={{ background: "#2F9E6B" }} title="Coop secretary">CS</span>
            </div>
          </div>
        </header>
        <main className="p-8 max-w-[1280px]">{children}</main>
      </div>
    </div>
  );
}
