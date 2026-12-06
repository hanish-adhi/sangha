import Link from "next/link";
import { Home, Wallet, Vote, HeartPulse } from "lucide-react";
import { t } from "@/lib/i18n";
import { Avatar, inr } from "@/components/ui";
import type { Lang, Member } from "@/lib/types";

export function WorkerTop({ m, lang, path, stats = false }: { m: Member; lang: Lang; path: string; stats?: boolean }) {
  return (
    <div className="ink-block px-5 pt-6 pb-6 rounded-b-[28px] relative overflow-hidden">
      <div className="absolute -right-10 -top-16 w-48 h-48 rounded-full blur-3xl opacity-30" style={{ background: "#F2A33A" }} aria-hidden />
      <div className="relative flex justify-between items-center">
        <div className="flex items-center gap-3"><span className="ring-2 ring-white/30 rounded-full"><Avatar name={m.name} size={44} /></span>
          <div><div className="text-xs opacity-70">ನಮಸ್ಕಾರ · नमस्ते</div><div className="font-display text-lg font-bold leading-tight">{m.name}</div></div></div>
        <div className="flex p-1 rounded-xl text-xs font-semibold" style={{ background: "#ffffff14" }} role="group" aria-label="Language">
          {(["kn", "hi", "en"] as Lang[]).map((l) => <Link key={l} href={`${path}?m=${m.id}&lang=${l}`} aria-current={l === lang} className="px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer min-w-9 text-center" style={{ background: l === lang ? "#F2A33A" : "transparent", color: l === lang ? "#141B3D" : "white" }}>{l === "kn" ? "ಕ" : l === "hi" ? "हि" : "En"}</Link>)}
        </div>
      </div>
      {stats && <div className="relative grid grid-cols-3 gap-2 mt-5">
        <div className="rounded-2xl p-3" style={{ background: "#ffffff14" }}><div className="text-[11px] opacity-70">{t(lang, "thisWeek")}</div><div className="font-display text-xl font-bold">{inr(m.stats.earningsWeek)}</div></div>
        <div className="rounded-2xl p-3" style={{ background: "#ffffff14" }}><div className="text-[11px] opacity-70">{t(lang, "jobs")}</div><div className="font-display text-xl font-bold">{m.stats.jobsWeek}</div></div>
        <div className="rounded-2xl p-3" style={{ background: "#ffffff14" }}><div className="text-[11px] opacity-70">★</div><div className="font-display text-xl font-bold">{m.stats.rating.toFixed(1)}</div></div>
      </div>}
    </div>
  );
}
export function WorkerNav({ q, lang, active }: { q: string; lang: Lang; active: string }) {
  const items = [["/w", Home, t(lang, "home")], ["/w/earnings", Wallet, t(lang, "earnings")], ["/w/welfare", HeartPulse, t(lang, "welfare")], ["/w/vote", Vote, t(lang, "vote")]] as const;
  return (
    <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[416px] grid grid-cols-4 rounded-2xl border hair z-30 p-1.5" style={{ background: "#ffffffef", backdropFilter: "blur(10px)", boxShadow: "0 12px 30px -12px #1E2A5A55" }} aria-label="Worker">
      {items.map(([href, Icon, label]) => { const on = active === href; return (
        <Link key={href} href={href + q} aria-current={on ? "page" : undefined} className="flex flex-col items-center justify-center py-2 text-[11px] gap-1 min-h-[54px] rounded-xl transition-colors cursor-pointer" style={{ background: on ? "#1E2A5A" : undefined, color: on ? "white" : "#5B6178", fontWeight: on ? 700 : 500 }}><Icon size={21} />{label}</Link>); })}
    </nav>
  );
}
