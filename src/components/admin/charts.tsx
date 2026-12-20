"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/format";

// single-series charts → one hue, validated for chroma & contrast on white.
const SERIES = "#e0782f";
const GRID = "#edf0f3";
const AXIS = "#7b8594";

function TipBox({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className="rounded-md bg-white px-3 py-2 shadow-lg ring-1 ring-[#e3e7ec] text-[13px]">
      <div className="font-semibold text-[15px] tabular-nums">{value}</div>
      <div className="text-[#6b7685]">{title}{sub ? ` • ${sub}` : ""}</div>
    </div>
  );
}

type Day = { day: string; label: string; revenue: number; orders: number };

export function RevenueChart({ data }: { data: Day[] }) {
  const total = data.reduce((s, d) => s + d.revenue, 0);
  if (total === 0) return <p className="px-5 pb-6 pt-2 text-[#6b7685] text-[14px]">אין מכירות בטווח הזה. נסו טווח רחב יותר.</p>;
  const dense = data.length > 31;
  return (
    <div className="px-2 pb-3">
      <div className="h-64 md:h-72" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }} barCategoryGap={dense ? 1 : "18%"}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: GRID }} tick={{ fill: AXIS, fontSize: 11 }} interval="preserveStartEnd" minTickGap={18} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: AXIS, fontSize: 11 }} width={52} tickFormatter={(v) => `₪${v >= 1000 ? `${Math.round(v / 100) / 10}K` : v}`} />
            <Tooltip
              cursor={{ fill: "rgba(43,31,23,.05)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as Day;
                return <TipBox title={d.day.split("-").reverse().join("/")} value={money(d.revenue)} sub={`${d.orders} הזמנות`} />;
              }}
            />
            <Bar dataKey="revenue" fill={SERIES} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="px-3 mt-1 text-[13px]">
        <summary className="cursor-pointer text-[#6b7685]">הצגה כטבלה</summary>
        <div className="max-h-56 overflow-y-auto mt-2">
          <table className="w-full text-right">
            <thead className="text-[#6b7685]"><tr><th className="py-1 font-normal">יום</th><th className="font-normal">הזמנות</th><th className="font-normal">הכנסות</th></tr></thead>
            <tbody className="tabular-nums">
              {data.filter((d) => d.orders > 0).map((d) => <tr key={d.day} className="border-t border-[#f0f2f5]"><td className="py-1">{d.label}</td><td>{d.orders}</td><td>{money(d.revenue)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

type Prod = { name: string; units: number; revenue: number };

/** Horizontal magnitude bars built in HTML (labels are Hebrew → native RTL text, no SVG bidi issues). */
export function ProductBars({ data }: { data: Prod[] }) {
  if (data.length === 0) return <p className="px-5 pb-6 pt-2 text-[#6b7685] text-[14px]">עדיין אין מכירות בטווח הזה.</p>;
  const max = Math.max(...data.map((d) => d.revenue));
  return (
    <ul className="px-5 pb-5 pt-2 space-y-4">
      {data.map((d) => (
        <li key={d.name} title={`${d.name}: ${money(d.revenue)}, ${d.units} יח׳`}>
          <div className="flex justify-between text-[14px]">
            <span className="font-medium">{d.name}</span>
            <span className="tabular-nums"><span className="font-semibold">{money(d.revenue)}</span><span className="text-[#6b7685]"> • {d.units} יח׳</span></span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-[#f0f2f5]">
            <div className="h-full rounded-full" style={{ width: `${Math.max(3, (d.revenue / max) * 100)}%`, background: SERIES }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
