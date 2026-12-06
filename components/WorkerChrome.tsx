import Link from "next/link";
import { Home, Wallet, Vote, HeartPulse } from "lucide-react";
import { t } from "@/lib/i18n";
import type { Lang, Member } from "@/lib/types";
export function WorkerTop({ m, lang, path }: { m: Member; lang: Lang; path: string }) {
  return (
    <div className="px-5 pt-5 pb-4 text-white" style={{ background: "#1E2A5A" }}>
      <div className="flex justify-between items-center">
        <div><div className="text-xs opacity-70">ನಮಸ್ಕಾರ · नमस्ते</div><div className="text-lg font-semibold">{m.name}</div></div>
        <div className="flex gap-1 text-xs">{(["kn", "hi", "en"] as Lang[]).map((l) => <Link key={l} href={`${path}?m=${m.id}&lang=${l}`} className="px-2 py-1 rounded-md" style={{ background: l === lang ? "#F2A33A" : "#ffffff18", color: l === lang ? "#1E2A5A" : "white" }}>{l === "kn" ? "ಕ" : l === "hi" ? "हि" : "En"}</Link>)}</div>
      </div>
    </div>
  );
}
export function WorkerNav({ q, lang, active }: { q: string; lang: Lang; active: string }) {
  const items = [["/w", Home, t(lang, "home")], ["/w/earnings", Wallet, t(lang, "earnings")], ["/w/welfare", HeartPulse, t(lang, "welfare")], ["/w/vote", Vote, t(lang, "vote")]] as const;
  return (
    <nav className="fixed bottom-0 w-full max-w-[430px] grid grid-cols-4 border-t hair" style={{ background: "var(--panel)" }}>
      {items.map(([href, Icon, label]) => <Link key={href} href={href + q} className="flex flex-col items-center py-3 text-xs gap-1 min-h-[56px]" style={{ color: active === href ? "#1E2A5A" : "var(--muted)", fontWeight: active === href ? 700 : 400 }}><Icon size={22} />{label}</Link>)}
    </nav>
  );
}
