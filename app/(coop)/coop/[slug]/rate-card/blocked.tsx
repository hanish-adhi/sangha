"use client";
import { useState } from "react";
import { adminDirectPriceEdit } from "@/lib/actions";
export default function BlockedEdit({ coopId }: { coopId: string }) {
  const [msg, setMsg] = useState<string>();
  return <span className="text-xs"><button className="underline" onClick={async () => setMsg((await adminDirectPriceEdit(coopId)).error)}>Edit directly</button>{msg && <span className="ml-2" style={{ color: "#dc2626" }}>⛔ {msg}</span>}</span>;
}
