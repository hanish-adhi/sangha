"use client";
import { useState, useTransition } from "react";
import { adminDirectPriceEdit } from "@/lib/actions";
import { Pencil, Ban } from "lucide-react";
export default function BlockedEdit({ coopId }: { coopId: string }) {
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <span className="relative">
      <button disabled={pending} onClick={() => start(async () => setMsg((await adminDirectPriceEdit(coopId)).error))} className="text-xs font-semibold flex items-center gap-1 px-2.5 py-1.5 rounded-lg border hair cursor-pointer transition-colors hover:bg-[#FBF7F0]"><Pencil size={12} />Edit directly</button>
      {msg && <span role="alert" className="absolute right-0 top-full mt-2 z-10 w-64 rounded-xl p-3 text-xs font-medium flex gap-2 shadow-lg animate-rise" style={{ background: "#FDECEC", color: "#8F2A2E", border: "1px solid #F4C4C6" }}><Ban size={14} className="shrink-0" />{msg}</span>}
    </span>
  );
}
