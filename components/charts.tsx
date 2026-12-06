"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const C = { a: "#9CA3AF", b: "#2F9E6B", ind: "#2B3B86", saf: "#F2A33A" };
const tip = { contentStyle: { borderRadius: 12, border: "1px solid #E9E2D6", boxShadow: "0 8px 24px -12px #1E2A5A40", fontSize: 12 } };
const axis = { tick: { fontSize: 11, fill: "#5B6178" }, axisLine: false, tickLine: false };
export function LorenzChart({ series }: { series: { label: string; lorenz: { pop: number; share: number }[] }[] }) {
  const data = series[0].lorenz.map((p, i) => ({ pop: Math.round(p.pop * 100), equal: Math.round(p.pop * 100), a: +(series[0].lorenz[i].share * 100).toFixed(1), b: series[1] ? +(series[1].lorenz[i].share * 100).toFixed(1) : undefined }));
  const single = series.length === 1;
  return (
    <ResponsiveContainer width="100%" height={290}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 18, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E9E2D6" vertical={false} />
        <XAxis dataKey="pop" unit="%" {...axis} label={{ value: "% of workers (fewest jobs → most)", position: "insideBottom", offset: -12, fontSize: 11, fill: "#5B6178" }} />
        <YAxis unit="%" {...axis} />
        <Tooltip {...tip} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 16 }} iconType="circle" />
        <Line dataKey="equal" name="Perfect equality" stroke="#141B3D55" strokeDasharray="5 5" dot={false} />
        <Line dataKey="a" name={series[0].label} stroke={single ? C.b : C.a} strokeWidth={single ? 3 : 2.5} dot={false} />
        {!single && <Line dataKey="b" name={series[1].label} stroke={C.b} strokeWidth={3} dot={false} />}
      </LineChart>
    </ResponsiveContainer>
  );
}
export function Histogram({ data, color = C.ind }: { data: { bucket: string; n: number }[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data} margin={{ left: -20 }}><CartesianGrid strokeDasharray="3 3" stroke="#E9E2D6" vertical={false} />
        <XAxis dataKey="bucket" {...axis} /><YAxis {...axis} allowDecimals={false} /><Tooltip {...tip} cursor={{ fill: "#1E2A5A0d" }} />
        <Bar dataKey="n" name="workers" fill={color} radius={[6, 6, 0, 0]} /></BarChart>
    </ResponsiveContainer>
  );
}
export function ForecastChart({ data }: { data: { label: string; mean: number; lo: number; hi: number }[] }) {
  const d = data.map((x) => ({ ...x, band: [x.lo, x.hi] }));
  return (
    <ResponsiveContainer width="100%" height={270}>
      <ComposedChart data={d} margin={{ left: -15, right: 8 }}><CartesianGrid strokeDasharray="3 3" stroke="#E9E2D6" vertical={false} />
        <XAxis dataKey="label" {...axis} /><YAxis {...axis} /><Tooltip {...tip} />
        <Area dataKey="band" name="90% band" fill={C.saf} fillOpacity={0.22} stroke="none" />
        <Line dataKey="mean" name="Expected bookings" stroke={C.ind} strokeWidth={3} dot={{ r: 4, fill: "white", strokeWidth: 2 }} /></ComposedChart>
    </ResponsiveContainer>
  );
}
export function Spark({ data }: { data: { d: string; v: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={70}>
      <AreaChart data={data} margin={{ top: 5, bottom: 0, left: 0, right: 0 }}>
        <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.b} stopOpacity={0.35} /><stop offset="100%" stopColor={C.b} stopOpacity={0} /></linearGradient></defs>
        <Area dataKey="v" stroke={C.b} fill="url(#sg)" strokeWidth={2.5} type="monotone" /></AreaChart>
    </ResponsiveContainer>
  );
}
