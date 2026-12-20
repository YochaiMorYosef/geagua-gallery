import Link from "next/link";
import { Download, Search } from "lucide-react";
import { repo } from "@/lib/db";
import { dateTime, money, orderNo } from "@/lib/format";
import { fulfillmentLabel, paymentLabel } from "@/lib/labels";
import { resolveRange, type RangeKey } from "@/lib/stats";
import type { FulfillmentStatus, PaymentStatus } from "@/lib/types";
import { FulBadge, PageHead, Panel, PayBadge } from "@/components/admin/ui";
import { RangeFilter } from "@/components/admin/range-filter";

type SP = { q?: string; pay?: PaymentStatus | "all"; ful?: FulfillmentStatus | "all"; range?: RangeKey | "all"; from?: string; to?: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const rangeKey = sp.range ?? "all";
  const range = rangeKey === "all" ? null : resolveRange(rangeKey, sp.from, sp.to);
  const pay = sp.pay ?? "paid";
  const ful = sp.ful ?? "all";
  const orders = await repo().listOrders({ q: sp.q, paymentStatus: pay, fulfillmentStatus: ful, from: range?.from, to: range?.to });
  const total = orders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0);
  const csv = new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), pay, ful, ...(range ? { from: range.from, to: range.to } : {}) });

  return (
    <>
      <PageHead title="הזמנות">
        <a href={`/api/admin/orders-csv?${csv}`} className="inline-flex items-center gap-2 h-9 px-3 rounded-md bg-white ring-1 ring-soil/10 text-[13.5px] hover:ring-soil/30">
          <Download size={15} /> ייצוא לאקסל (CSV)
        </a>
      </PageHead>
      <div className="px-4 md:px-8 space-y-4">
        <form className="flex flex-wrap gap-2 items-center">
          <label className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-soil/40" />
            <input name="q" defaultValue={sp.q} placeholder="חיפוש: שם, טלפון, מייל, מס׳ הזמנה, אסמכתא" className="w-full h-10 rounded-md bg-white ring-1 ring-soil/10 pr-9 pl-3 text-[14px] focus:outline-none focus:ring-bronze" />
          </label>
          <select name="pay" defaultValue={pay} className="h-10 rounded-md bg-white ring-1 ring-soil/10 px-2 text-[14px]" aria-label="סטטוס תשלום">
            <option value="all">כל סטטוסי התשלום</option>
            {Object.entries(paymentLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="ful" defaultValue={ful} className="h-10 rounded-md bg-white ring-1 ring-soil/10 px-2 text-[14px]" aria-label="סטטוס טיפול">
            <option value="all">כל סטטוסי הטיפול</option>
            {Object.entries(fulfillmentLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {sp.range && <input type="hidden" name="range" value={sp.range} />}
          <button className="h-10 px-4 rounded-md bg-soil text-stone text-[14px]">סינון</button>
        </form>
        <RangeFilter current={rangeKey === "all" ? "3m" : rangeKey} from={range?.startDay ?? ""} to={range?.endDay ?? ""} />

        <div className="text-[13.5px] text-soil/60">{orders.length} הזמנות{pay === "paid" || pay === "all" ? ` • ${money(total)} שולמו` : ""}{rangeKey === "all" ? " • כל התקופות" : ""}</div>

        {/* desktop table */}
        <Panel className="hidden md:block overflow-hidden">
          <table className="w-full text-[14px]">
            <thead className="text-soil/55 text-[12.5px] bg-[#faf8f4]">
              <tr className="text-right">
                <th className="font-normal px-4 py-2.5">הזמנה</th><th className="font-normal">תאריך</th><th className="font-normal">לקוח</th><th className="font-normal">פריטים</th>
                <th className="font-normal">סכום</th><th className="font-normal">תשלום</th><th className="font-normal px-4">טיפול</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-soil/6 hover:bg-soil/[.025]">
                  <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-medium text-bronze hover:underline tabular-nums">{orderNo(o.number)}</Link></td>
                  <td className="tabular-nums text-soil/70">{dateTime(o.createdAt)}</td>
                  <td><div>{o.customer.fullName}</div><div className="text-[12.5px] text-soil/55" dir="ltr" style={{ textAlign: "right" }}>{o.customer.phone}</div></td>
                  <td className="text-soil/80">{o.items.map((i) => `${i.name}×${i.quantity}`).join(", ")}</td>
                  <td className="tabular-nums font-medium">{money(o.total)}</td>
                  <td><PayBadge s={o.paymentStatus} /></td>
                  <td className="px-4"><FulBadge s={o.fulfillmentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="p-6 text-soil/60">אין הזמנות שמתאימות לסינון. נסו לנקות את החיפוש או לבחור &quot;כל סטטוסי התשלום&quot;.</p>}
        </Panel>

        {/* mobile cards */}
        <ul className="md:hidden space-y-2">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className="block bg-white rounded-lg ring-1 ring-soil/8 p-4">
                <div className="flex justify-between"><span className="font-semibold tabular-nums">{orderNo(o.number)}</span><span className="font-semibold tabular-nums">{money(o.total)}</span></div>
                <div className="mt-1 text-[14px]">{o.customer.fullName} • {o.items.map((i) => `${i.name}×${i.quantity}`).join(", ")}</div>
                <div className="mt-2 flex items-center gap-2"><PayBadge s={o.paymentStatus} /><FulBadge s={o.fulfillmentStatus} /><span className="mr-auto text-[12px] text-soil/50 tabular-nums">{dateTime(o.createdAt)}</span></div>
              </Link>
            </li>
          ))}
          {orders.length === 0 && <li className="p-6 text-soil/60">אין הזמנות שמתאימות לסינון.</li>}
        </ul>
      </div>
    </>
  );
}
