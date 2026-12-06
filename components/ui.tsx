import Link from "next/link";
import type { BookingStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/labels";
import { Wrench, Zap, Hammer, Sparkles, ChefHat, HeartHandshake, type LucideIcon } from "lucide-react";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const CAT_ICON: Record<string, LucideIcon> = { plumbing: Wrench, electrical: Zap, carpentry: Hammer, cleaning: Sparkles, cooking: ChefHat, caregiving: HeartHandshake };
export const CAT_TONE: Record<string, { bg: string; fg: string }> = {
  plumbing: { bg: "#E6EEFB", fg: "#2B5BB8" }, electrical: { bg: "#FEF4E6", fg: "#B26A0B" }, carpentry: { bg: "#F5ECE3", fg: "#8A5A2B" },
  cleaning: { bg: "#E7F6EE", fg: "#1D6E49" }, cooking: { bg: "#FDECEC", fg: "#B83B40" }, caregiving: { bg: "#F1EAFB", fg: "#6B3FB0" },
};
export function CatIcon({ k, size = 44 }: { k: string; size?: number }) {
  const I = CAT_ICON[k] ?? Wrench, t = CAT_TONE[k] ?? { bg: "#EEF0FA", fg: "#1E2A5A" };
  return <span className="grid place-items-center rounded-xl shrink-0" style={{ width: size, height: size, background: t.bg, color: t.fg }}><I size={size * 0.48} strokeWidth={2.2} /></span>;
}

export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-display font-bold text-xl tracking-tight cursor-pointer ${className}`} style={{ color: light ? "white" : "var(--color-ink)" }} aria-label="Sangha home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill={light ? "#ffffff" : "#1E2A5A"} />
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={16 + 8 * Math.cos(((a - 90) * Math.PI) / 180)} cy={16 + 8 * Math.sin(((a - 90) * Math.PI) / 180)} r="3.1" fill="#F2A33A" />)}
        <circle cx="16" cy="16" r="3.4" fill="#2F9E6B" /></svg>
      Sangha
    </Link>
  );
}

const TONE: Record<string, [string, string]> = {
  PAID: ["#EEF0FA", "#3B4A8F"], OFFERING: ["#FEF4E6", "#A8600B"], ASSIGNED: ["#EEF0FA", "#1E2A5A"], EN_ROUTE: ["#EAF0FE", "#3451C7"], STARTED: ["#E3F5F8", "#0B7285"],
  COMPLETED: ["#E7F6EE", "#1D6E49"], SETTLED: ["#E7F6EE", "#1D6E49"], CANCELLED: ["#F1F0EE", "#6B6560"], DISPUTED: ["#FDECEC", "#B83B40"], REFUNDED: ["#F1F0EE", "#6B6560"], DRAFT: ["#F1F0EE", "#6B6560"],
  open: ["#FEF4E6", "#A8600B"], executed: ["#E7F6EE", "#1D6E49"], passed: ["#E7F6EE", "#1D6E49"], failed: ["#FDECEC", "#B83B40"],
  active: ["#E7F6EE", "#1D6E49"], pending: ["#FEF4E6", "#A8600B"], suspended: ["#FDECEC", "#B83B40"],
};
export function Status({ s }: { s: BookingStatus | string }) {
  const [bg, fg] = TONE[s] ?? ["#F1F0EE", "#555"];
  return <span className="chip" style={{ background: bg, color: fg }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: fg }} />{STATUS_LABEL[s] ?? String(s)}</span>;
}

export function Kpi({ label, value, sub, icon: Icon, tone = "indigo" }: { label: string; value: string; sub?: string; icon?: LucideIcon; tone?: "indigo" | "saffron" | "leaf" | "rose" }) {
  const t = { indigo: ["#EEF0FA", "#1E2A5A"], saffron: ["#FEF4E6", "#A8600B"], leaf: ["#E7F6EE", "#1D6E49"], rose: ["#FDECEC", "#B83B40"] }[tone];
  return (
    <div className="panel p-5 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: t[1], opacity: 0.85 }} />
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-semibold muted uppercase tracking-wider">{label}</div>
        {Icon && <span className="grid place-items-center w-9 h-9 rounded-xl" style={{ background: t[0], color: t[1] }}><Icon size={18} /></span>}
      </div>
      <div className="font-display text-[1.7rem] leading-tight font-bold mt-2 tabular-nums break-words">{value}</div>
      {sub && <div className="text-xs muted mt-1">{sub}</div>}
    </div>
  );
}

export function PageHead({ title, sub, eyebrow, children }: { title: string; sub?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-7 animate-rise">
      <div>
        {eyebrow && <div className="eyebrow mb-1.5" style={{ color: "var(--color-saffron-700)" }}>{eyebrow}</div>}
        <h1 className="font-display text-3xl md:text-4xl font-bold">{title}</h1>
        {sub && <p className="muted text-sm mt-1.5 max-w-2xl">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="flex items-center justify-between mb-4"><h2 className="font-display text-lg font-bold">{children}</h2>{action}</div>;
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const hues = ["#1E2A5A", "#2F9E6B", "#A8600B", "#6B3FB0", "#B83B40", "#0B7285"];
  const h = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return <span className="grid place-items-center rounded-full font-semibold text-white shrink-0" style={{ width: size, height: size, background: h, fontSize: size * 0.38 }} aria-hidden>{initials}</span>;
}
