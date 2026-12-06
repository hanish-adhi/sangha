import Link from "next/link";
import type { BookingStatus } from "@/lib/types";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-bold tracking-tight ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden><circle cx="16" cy="16" r="15" fill="#1E2A5A" />
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={16 + 8 * Math.cos((a * Math.PI) / 180)} cy={16 + 8 * Math.sin((a * Math.PI) / 180)} r="3.2" fill="#F2A33A" />)}
        <circle cx="16" cy="16" r="3.2" fill="#2F9E6B" /></svg>
      Sangha
    </Link>
  );
}
const tone: Record<string, string> = {
  PAID: "#64748b", OFFERING: "#F2A33A", ASSIGNED: "#1E2A5A", EN_ROUTE: "#4f46e5", STARTED: "#0891b2", COMPLETED: "#2F9E6B", SETTLED: "#2F9E6B",
  CANCELLED: "#9ca3af", DISPUTED: "#dc2626", REFUNDED: "#9ca3af", DRAFT: "#9ca3af",
  open: "#F2A33A", executed: "#2F9E6B", passed: "#2F9E6B", failed: "#dc2626", active: "#2F9E6B", pending: "#F2A33A", suspended: "#dc2626",
};
export function Status({ s }: { s: BookingStatus | string }) {
  return <span className="chip" style={{ color: tone[s] ?? "inherit", borderColor: (tone[s] ?? "#999") + "55" }}>● {String(s).replace("_", " ").toLowerCase()}</span>;
}
export function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="px-5 py-4 border-r hair last:border-r-0">
      <div className="text-xs uppercase tracking-wider muted">{label}</div>
      <div className="text-2xl font-semibold mt-1 tabular-nums">{value}</div>
      {sub && <div className="text-xs muted mt-0.5">{sub}</div>}
    </div>
  );
}
export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{sub && <p className="muted text-sm mt-1">{sub}</p>}</div>
      {children}
    </div>
  );
}
