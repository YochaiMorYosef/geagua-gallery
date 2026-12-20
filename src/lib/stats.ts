import type { Order } from "./types";

const TZ = "Asia/Jerusalem";

/** "YYYY-MM-DD" of an instant in Israel time. */
export const ilDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

/** UTC instant of 00:00 Israel time for a given YYYY-MM-DD. */
export function ilMidnight(day: string): Date {
  const guess = new Date(`${day}T00:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour12: false, hour: "2-digit", minute: "2-digit" }).formatToParts(guess);
  const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  return new Date(guess.getTime() - (h * 60 + m) * 60_000);
}
const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export type RangeKey = "today" | "7d" | "month" | "3m" | "custom";
export const RANGE_LABEL: Record<RangeKey, string> = { today: "היום", "7d": "7 ימים", month: "החודש", "3m": "3 חודשים", custom: "טווח תאריכים" };

export function resolveRange(key: RangeKey, from?: string, to?: string) {
  const today = ilDay(new Date());
  let start: string, end: string;
  switch (key) {
    case "today": start = end = today; break;
    case "7d": start = addDays(today, -6); end = today; break;
    case "month": start = today.slice(0, 8) + "01"; end = today; break;
    case "3m": start = addDays(today, -89); end = today; break;
    default: start = from || addDays(today, -29); end = to || today;
  }
  if (start > end) [start, end] = [end, start];
  const days = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1;
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -(days - 1));
  return {
    key, startDay: start, endDay: end, days,
    from: ilMidnight(start).toISOString(), to: new Date(ilMidnight(addDays(end, 1)).getTime() - 1).toISOString(),
    prevFrom: ilMidnight(prevStart).toISOString(), prevTo: new Date(ilMidnight(start).getTime() - 1).toISOString(),
  };
}

export function summarize(orders: Order[]) {
  const paid = orders.filter((o) => o.paymentStatus === "paid");
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const units = paid.reduce((s, o) => s + o.items.reduce((a, i) => a + i.quantity, 0), 0);
  return { revenue, orders: paid.length, units, aov: paid.length ? Math.round(revenue / paid.length) : 0, abandoned: orders.filter((o) => o.paymentStatus === "expired" || o.paymentStatus === "cancelled").length };
}

export function dailySeries(orders: Order[], startDay: string, endDay: string) {
  const map = new Map<string, { revenue: number; orders: number }>();
  for (let d = startDay; d <= endDay; d = addDays(d, 1)) map.set(d, { revenue: 0, orders: 0 });
  for (const o of orders) {
    if (o.paymentStatus !== "paid") continue;
    const k = ilDay(new Date(o.createdAt));
    const m = map.get(k);
    if (m) { m.revenue += o.total; m.orders++; }
  }
  return [...map].map(([day, v]) => ({ day, label: `${day.slice(8, 10)}/${day.slice(5, 7)}`, ...v }));
}

export function byProduct(orders: Order[]) {
  const m = new Map<string, { name: string; units: number; revenue: number }>();
  for (const o of orders) {
    if (o.paymentStatus !== "paid") continue;
    for (const i of o.items) {
      const e = m.get(i.productId) ?? { name: i.name, units: 0, revenue: 0 };
      e.units += i.quantity;
      e.revenue += i.quantity * i.unitPrice;
      m.set(i.productId, e);
    }
  }
  return [...m.values()].sort((a, b) => b.revenue - a.revenue);
}

export const pctChange = (cur: number, prev: number) => (prev === 0 ? (cur > 0 ? null : 0) : Math.round(((cur - prev) / prev) * 100));
