"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const C = { a: "#94a3b8", b: "#2F9E6B", ind: "#1E2A5A", saf: "#F2A33A" };
export function LorenzChart({ series }: { series: { label: string; lorenz: { pop: number; share: number }[] }[] }) {
  const data = series[0].lorenz.map((p, i) => ({ pop: Math.round(p.pop * 100), equal: Math.round(p.pop * 100), a: +(series[0].lorenz[i].share * 100).toFixed(1), b: +(series[1]?.lorenz[i].share * 100).toFixed(1) }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#8882" />
        <XAxis dataKey="pop" unit="%" tick={{ fontSize: 11 }} label={{ value: "% of workers (poorest → richest)", position: "insideBottom", offset: -4, fontSize: 11 }} />
        <YAxis unit="%" tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line dataKey="equal" name="Perfect equality" stroke="#8886" strokeDasharray="4 4" dot={false} />
        <Line dataKey="a" name={series[0].label} stroke={C.a} strokeWidth={2} dot={false} />
        {series[1] && <Line dataKey="b" name={series[1].label} stroke={C.b} strokeWidth={2.5} dot={false} />}
      </LineChart>
    </ResponsiveContainer>
  );
}
export function Histogram({ data, color = C.ind }: { data: { bucket: string; n: number }[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#8882" vertical={false} />
        <XAxis dataKey="bucket" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} allowDecimals={false} /><Tooltip />
        <Bar dataKey="n" name="workers" fill={color} radius={[4, 4, 0, 0]} /></BarChart>
    </ResponsiveContainer>
  );
}
export function ForecastChart({ data }: { data: { label: string; mean: number; lo: number; hi: number }[] }) {
  const d = data.map((x) => ({ ...x, band: [x.lo, x.hi] }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={d}><CartesianGrid strokeDasharray="3 3" stroke="#8882" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip />
        <Area dataKey="band" name="90% band" fill={C.saf} fillOpacity={0.2} stroke="none" />
        <Line dataKey="mean" name="Expected bookings" stroke={C.ind} strokeWidth={2.5} /></ComposedChart>
    </ResponsiveContainer>
  );
}
export function Spark({ data }: { data: { d: string; v: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={data}><Area dataKey="v" stroke={C.b} fill={C.b} fillOpacity={0.15} strokeWidth={2} /></AreaChart>
    </ResponsiveContainer>
  );
}
