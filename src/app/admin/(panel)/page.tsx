import Link from "next/link";
import { AlertTriangle, ArrowUpLeft, Banknote, Boxes, Clock, Download, Package, PackageCheck, Receipt, ShoppingBag, Truck, Users, Wallet } from "lucide-react";
import { repo } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { dateTime, money, orderNo } from "@/lib/format";
import { leadLabel } from "@/lib/labels";
import { byProduct, dailySeries, pctChange, resolveRange, summarize, type RangeKey } from "@/lib/stats";
import { FulBadge, Kpi, PageHead, Panel, Tile, type TileColor } from "@/components/admin/ui";
import { RangeFilter } from "@/components/admin/range-filter";
import { ProductBars, RevenueChart } from "@/components/admin/charts";

function Delta({ d }: { d: number | null }) {
  if (d === null) return <>אין נתון להשוואה</>;
  return (
    <span>
      <span className={`font-semibold ${d >= 0 ? "text-[#22703c]" : "text-[#b42a3e]"}`}>{d >= 0 ? "▲" : "▼"} {Math.abs(d)}%</span><span className="hidden sm:inline"> מול התקופה הקודמת</span>
    </span>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: RangeKey; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const range = resolveRange(sp.range ?? "month", sp.from, sp.to);
  const r = repo();
  const [orders, prevOrders, products, leads, allPaid, user] = await Promise.all([
    r.listOrders({ from: range.from, to: range.to }),
    r.listOrders({ from: range.prevFrom, to: range.prevTo }),
    r.listProducts({ includeInactive: true }),
    r.listLeads(),
    r.listOrders({ paymentStatus: "paid" }),
    getAdmin(),
  ]);
  const cur = summarize(orders);
  const prev = summarize(prevOrders);
  const series = dailySeries(orders, range.startDay, range.endDay);
  const prod = byProduct(orders);
  const toHandle = allPaid.filter((o) => ["new", "in_production", "ready"].includes(o.fulfillmentStatus));
  const toShip = allPaid.filter((o) => o.fulfillmentStatus === "ready").length;
  const pending = orders.filter((o) => o.paymentStatus === "pending");
  const lowStock = products.filter((p) => p.active && p.stock <= 5);
  const newLeads = leads.filter((l) => l.status === "new");

  const quick: { href: string; label: string; icon: typeof Receipt; color: TileColor; badge?: number }[] = [
    { href: "/admin/orders?ful=new", label: "הזמנות חדשות", icon: ShoppingBag, color: "orange", badge: allPaid.filter((o) => o.fulfillmentStatus === "new").length },
    { href: "/admin/orders?ful=ready", label: "מוכנות למשלוח", icon: Truck, color: "blue", badge: toShip },
    { href: "/admin/products", label: "עדכון מלאי", icon: Boxes, color: "green" },
    { href: "/admin/leads", label: "פניות מוסדיות", icon: Users, color: "purple", badge: newLeads.length },
    { href: "/admin/orders?pay=all", label: "כל העסקאות", icon: Receipt, color: "yellow" },
    { href: "/api/admin/orders-csv?pay=paid", label: "ייצוא לאקסל", icon: Download, color: "red" },
  ];

  return (
    <>
      <PageHead title={`שלום${user ? `, ${user === "admin" ? "אבישי" : user}` : ""}`}>
        <RangeFilter current={range.key} from={range.startDay} to={range.endDay} />
      </PageHead>

      <div className="px-4 md:px-8 space-y-5">
        {/* quick actions */}
        <Panel title="מה עושים היום?">
          <div className="px-5 pb-5 grid grid-cols-3 lg:grid-cols-6 gap-3">
            {quick.map((q) => (
              <Link key={q.label} href={q.href} className="relative rounded-2xl bg-[#f3f5f7] hover:bg-[#eceff3] transition-colors p-4 flex flex-col items-center gap-2.5 text-center">
                <Tile icon={q.icon} color={q.color} size={42} />
                <span className="text-[13.5px] text-[#2a3442] leading-tight">{q.label}</span>
                {!!q.badge && <span className="absolute top-2 end-2 min-w-5 h-5 px-1.5 rounded-full bg-[#e0782f] text-white text-[11px] font-semibold grid place-items-center">{q.badge}</span>}
              </Link>
            ))}
          </div>
        </Panel>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <Kpi label="הכנסות" value={money(cur.revenue)} icon={Wallet} color="green" sub={<Delta d={pctChange(cur.revenue, prev.revenue)} />} />
          <Kpi label="עסקאות ששולמו" value={cur.orders.toLocaleString("he-IL")} icon={Receipt} color="blue" sub={<Delta d={pctChange(cur.orders, prev.orders)} />} />
          <Kpi label="יצירות שנמכרו" value={cur.units.toLocaleString("he-IL")} icon={Package} color="orange" sub={<Delta d={pctChange(cur.units, prev.units)} />} />
          <Kpi label="ממוצע לעסקה" value={money(cur.aov)} icon={Banknote} color="purple" sub={<Delta d={pctChange(cur.aov, prev.aov)} />} />
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Panel title={`הכנסות לפי יום · ${range.startDay.split("-").reverse().join("/")} – ${range.endDay.split("-").reverse().join("/")}`} icon={Wallet} color="green" className="lg:col-span-2">
            <RevenueChart data={series} />
          </Panel>
          <Panel title="מכירות לפי דגם" icon={PackageCheck} color="orange">
            <ProductBars data={prod} />
          </Panel>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 pb-2">
          <Panel title={`ממתין לטיפול (${toHandle.length})`} icon={Clock} color="blue" className="lg:col-span-2" action={<Link href="/admin/orders?ful=new" className="text-[13px] text-[#e0782f] font-medium inline-flex items-center gap-1">לכל ההזמנות <ArrowUpLeft size={14} /></Link>}>
            {toHandle.length === 0 ? (
              <p className="px-5 pb-6 text-[#6b7685] text-[14px]">אין הזמנות פתוחות. כל ההזמנות ששולמו כבר נשלחו.</p>
            ) : (
              <ul className="px-3 pb-3">
                {toHandle.slice(0, 8).map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-[#f3f5f7]">
                      <span className="font-semibold tabular-nums w-16 text-[14px]">{orderNo(o.number)}</span>
                      <span className="flex-1 truncate text-[14px]">{o.customer.fullName}<span className="text-[#6b7685] text-[13px]"> · {o.items.map((i) => `${i.name}×${i.quantity}`).join(", ")}</span></span>
                      <span className="hidden sm:inline text-[13px] tabular-nums text-[#4a5565]">{money(o.total)}</span>
                      <FulBadge s={o.fulfillmentStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <div className="space-y-4">
            <Panel title="מלאי נמוך" icon={AlertTriangle} color="red" action={<Link href="/admin/products" className="text-[13px] text-[#e0782f] font-medium">ניהול מלאי</Link>}>
              <ul className="px-5 pb-5 space-y-2.5 text-[14px]">
                {lowStock.length === 0 ? <li className="text-[#6b7685]">כל הדגמים במלאי תקין</li> : lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between"><span>{p.name}</span><span className={`tabular-nums font-semibold ${p.stock === 0 ? "text-[#b42a3e]" : "text-[#8a6205]"}`}>{p.stock === 0 ? "אזל" : `${p.stock} יח׳`}</span></li>
                ))}
              </ul>
            </Panel>
            <Panel title="פניות מוסדיות חדשות" icon={Users} color="purple" action={<Link href="/admin/leads" className="text-[13px] text-[#e0782f] font-medium">לכל הפניות</Link>}>
              <ul className="px-5 pb-5 space-y-2.5 text-[14px]">
                {newLeads.length === 0 ? <li className="text-[#6b7685]">אין פניות חדשות</li> : newLeads.slice(0, 4).map((l) => (
                  <li key={l.id} className="flex justify-between gap-2"><span className="truncate">{l.organization} · {l.quantity} יח׳</span><span className="text-[#6b7685] text-[12px]">{leadLabel[l.status]}</span></li>
                ))}
              </ul>
            </Panel>
            {pending.length > 0 && (
              <Panel title="ממתינות לתשלום" icon={Clock} color="yellow">
                <ul className="px-5 pb-5 space-y-1.5 text-[13.5px]">
                  {pending.map((o) => <li key={o.id}>{orderNo(o.number)} · {o.customer.fullName} · שמור עד {dateTime(o.reservedUntil!).slice(-5)}</li>)}
                </ul>
              </Panel>
            )}
          </div>
        </div>
        <p className="text-[12.5px] text-[#8a94a3] pb-4">ההכנסות כוללות מע״מ ומשלוח, ומחושבות מעסקאות ששולמו בלבד.{cur.abandoned > 0 && ` ${cur.abandoned} עגלות לא הושלמו בתקופה.`}</p>
      </div>
    </>
  );
}
