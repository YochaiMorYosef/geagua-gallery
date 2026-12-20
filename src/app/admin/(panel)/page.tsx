import Link from "next/link";
import { repo } from "@/lib/db";
import { money, orderNo, dateTime } from "@/lib/format";
import { byProduct, dailySeries, pctChange, resolveRange, summarize, type RangeKey } from "@/lib/stats";
import { PageHead, Panel, FulBadge } from "@/components/admin/ui";
import { RangeFilter } from "@/components/admin/range-filter";
import { RevenueChart, ProductBars } from "@/components/admin/charts";
import { leadLabel } from "@/lib/labels";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: RangeKey; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const range = resolveRange(sp.range ?? "month", sp.from, sp.to);
  const r = repo();
  const [orders, prevOrders, products, leads, allOpen] = await Promise.all([
    r.listOrders({ from: range.from, to: range.to }),
    r.listOrders({ from: range.prevFrom, to: range.prevTo }),
    r.listProducts({ includeInactive: true }),
    r.listLeads(),
    r.listOrders({ paymentStatus: "paid" }),
  ]);
  const cur = summarize(orders);
  const prev = summarize(prevOrders);
  const series = dailySeries(orders, range.startDay, range.endDay);
  const prod = byProduct(orders);
  const toHandle = allOpen.filter((o) => o.fulfillmentStatus === "new" || o.fulfillmentStatus === "in_production" || o.fulfillmentStatus === "ready");
  const pending = orders.filter((o) => o.paymentStatus === "pending");
  const lowStock = products.filter((p) => p.active && p.stock <= 5);
  const newLeads = leads.filter((l) => l.status === "new");

  const kpis = [
    { label: "הכנסות", value: money(cur.revenue), delta: pctChange(cur.revenue, prev.revenue) },
    { label: "הזמנות ששולמו", value: cur.orders.toLocaleString("he-IL"), delta: pctChange(cur.orders, prev.orders) },
    { label: "יצירות שנמכרו", value: cur.units.toLocaleString("he-IL"), delta: pctChange(cur.units, prev.units) },
    { label: "ממוצע להזמנה", value: money(cur.aov), delta: pctChange(cur.aov, prev.aov) },
  ];

  return (
    <>
      <PageHead title="דשבורד">
        <RangeFilter current={range.key} from={range.startDay} to={range.endDay} />
      </PageHead>
      <div className="px-4 md:px-8 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {kpis.map((k) => (
            <Panel key={k.label} className="p-4 md:p-5">
              <div className="text-[13px] text-soil/60">{k.label}</div>
              <div className="mt-1 text-2xl md:text-[1.9rem] font-semibold tabular-nums">{k.value}</div>
              <div className="mt-1 text-[12.5px] text-soil/55">
                {k.delta === null ? "אין נתון להשוואה" : (
                  <span>
                    <span className={k.delta >= 0 ? "text-emerald-700" : "text-red-700"}>{k.delta >= 0 ? "▲" : "▼"} {Math.abs(k.delta)}%</span><span className="hidden sm:inline"> מול התקופה הקודמת</span>
                  </span>
                )}
              </div>
            </Panel>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Panel title={`הכנסות לפי יום (${range.startDay.split("-").reverse().join("/")} – ${range.endDay.split("-").reverse().join("/")})`} className="lg:col-span-2">
            <RevenueChart data={series} />
          </Panel>
          <Panel title="מכירות לפי דגם">
            <ProductBars data={prod} />
          </Panel>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Panel title={`לטיפול (${toHandle.length})`} className="lg:col-span-2" action={<Link href="/admin/orders?ful=new" className="text-[13px] text-bronze">לכל ההזמנות</Link>}>
            {toHandle.length === 0 ? (
              <p className="px-5 pb-5 text-soil/60 text-[14px]">אין הזמנות פתוחות. כל ההזמנות ששולמו כבר נשלחו.</p>
            ) : (
              <ul className="divide-y divide-soil/8">
                {toHandle.slice(0, 8).map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-soil/[.03]">
                      <span className="font-medium tabular-nums w-16">{orderNo(o.number)}</span>
                      <span className="flex-1 truncate">{o.customer.fullName}<span className="text-soil/50 text-[13px]"> • {o.items.map((i) => `${i.name}×${i.quantity}`).join(", ")}</span></span>
                      <FulBadge s={o.fulfillmentStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <div className="space-y-4">
            <Panel title="מלאי נמוך" action={<Link href="/admin/products" className="text-[13px] text-bronze">ניהול מלאי</Link>}>
              <ul className="px-5 pb-4 space-y-2 text-[14px]">
                {lowStock.length === 0 ? <li className="text-soil/60">כל הדגמים במלאי תקין</li> : lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between"><span>{p.name}</span><span className={`tabular-nums font-medium ${p.stock === 0 ? "text-red-700" : "text-amber-700"}`}>{p.stock === 0 ? "אזל" : `${p.stock} יח׳`}</span></li>
                ))}
              </ul>
            </Panel>
            <Panel title="פניות מוסדיות חדשות" action={<Link href="/admin/leads" className="text-[13px] text-bronze">לכל הפניות</Link>}>
              <ul className="px-5 pb-4 space-y-2 text-[14px]">
                {newLeads.length === 0 ? <li className="text-soil/60">אין פניות חדשות</li> : newLeads.slice(0, 4).map((l) => (
                  <li key={l.id} className="flex justify-between gap-2"><span className="truncate">{l.organization} • {l.quantity} יח׳</span><span className="text-soil/50 text-[12px]">{leadLabel[l.status]}</span></li>
                ))}
              </ul>
            </Panel>
            {pending.length > 0 && (
              <Panel title="ממתינות לתשלום">
                <ul className="px-5 pb-4 space-y-1 text-[13.5px]">
                  {pending.map((o) => <li key={o.id}>{orderNo(o.number)} • {o.customer.fullName} • שמור עד {dateTime(o.reservedUntil!).slice(-5)}</li>)}
                </ul>
              </Panel>
            )}
          </div>
        </div>
        <p className="text-[12.5px] text-soil/50 pb-2">ההכנסות כוללות מע״מ ומשלוח, ומחושבות מהזמנות ששולמו בלבד. {cur.abandoned > 0 && `${cur.abandoned} עגלות לא הושלמו בתקופה.`}</p>
      </div>
    </>
  );
}
