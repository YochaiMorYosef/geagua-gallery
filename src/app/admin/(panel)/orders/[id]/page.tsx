import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MessageCircle, Phone, Mail } from "lucide-react";
import { repo } from "@/lib/db";
import { dateTime, money, orderNo } from "@/lib/format";
import { fulfillmentLabel } from "@/lib/labels";
import { FulBadge, Panel, PayBadge } from "@/components/admin/ui";
import { addNoteAction, cancelOrderAction, updateOrderAction } from "../../../actions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await repo().getOrder(id);
  if (!o) notFound();
  const c = o.customer;
  const intl = c.phone.replace(/\D/g, "").replace(/^0/, "972");
  const addr = o.shippingMethod === "pickup" ? "איסוף עצמי" : `${c.street} ${c.houseNumber}${c.apartment ? `, דירה ${c.apartment}` : ""}, ${c.city}${c.zip ? ` ${c.zip}` : ""}`;
  const units = o.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-5xl">
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-[13.5px] text-[#6b7685] hover:text-[#141c27]"><ChevronRight size={16} /> כל ההזמנות</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-[2rem] font-bold tracking-tight tabular-nums">{orderNo(o.number)}</h1>
        <PayBadge s={o.paymentStatus} />
        <FulBadge s={o.fulfillmentStatus} />
        <span className="text-[13.5px] text-[#6b7685] tabular-nums">{dateTime(o.createdAt)}</span>
      </div>

      <div className="mt-6 grid lg:grid-cols-[1.4fr_1fr] gap-4 items-start">
        <div className="space-y-4">
          <Panel title="פריטים">
            <ul className="px-5 divide-y divide-[#f0f2f5]">
              {o.items.map((i) => (
                <li key={i.productId} className="py-2.5 flex justify-between text-[14.5px]"><span>דגם {i.name} <span className="text-[#6b7685]">× {i.quantity} • {money(i.unitPrice)} ליח׳</span></span><span className="tabular-nums">{money(i.unitPrice * i.quantity)}</span></li>
              ))}
            </ul>
            <dl className="px-5 pb-4 pt-2 space-y-1 text-[14px] border-t border-[#f0f2f5]">
              <div className="flex justify-between"><dt className="text-[#6b7685]">סה״כ יצירות ({units})</dt><dd className="tabular-nums">{money(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6b7685]">משלוח</dt><dd className="tabular-nums">{o.shippingFee ? money(o.shippingFee) : "ללא עלות"}</dd></div>
              <div className="flex justify-between font-semibold text-[16px]"><dt>סה״כ</dt><dd className="tabular-nums">{money(o.total)}</dd></div>
            </dl>
          </Panel>

          {(c.dedication || c.notes) && (
            <Panel title="מהלקוח">
              <div className="px-5 pb-4 space-y-2 text-[14.5px]">
                {c.dedication && <p><span className="text-[#6b7685]">הקדשה: </span>{c.dedication}</p>}
                {c.notes && <p><span className="text-[#6b7685]">הערות: </span>{c.notes}</p>}
              </div>
            </Panel>
          )}

          <Panel title="טיפול ומשלוח">
            <form action={updateOrderAction} className="px-5 pb-5 grid sm:grid-cols-2 gap-3">
              <input type="hidden" name="id" value={o.id} />
              <label className="block text-[13.5px]">סטטוס טיפול
                <select name="fulfillmentStatus" defaultValue={o.fulfillmentStatus} className="adm-input mt-1">
                  {Object.entries(fulfillmentLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label className="block text-[13.5px]">מספר משלוח
                <input name="trackingNumber" defaultValue={o.trackingNumber ?? ""} className="adm-input mt-1" dir="ltr" />
              </label>
              <label className="block text-[13.5px] sm:col-span-2">הערות פנימיות (לא נראות ללקוח)
                <textarea name="internalNotes" defaultValue={o.internalNotes ?? ""} rows={2} className="adm-input mt-1" />
              </label>
              <button className="sm:col-span-2 h-10 adm-btn text-[14px]">שמירת שינויים</button>
            </form>
          </Panel>

          <Panel title="היסטוריה">
            <ol className="px-5 pb-3 space-y-2.5 text-[13.5px]">
              {[...o.events].reverse().map((e, i) => (
                <li key={i} className="flex gap-3">
                  <span className="tabular-nums text-[#8a94a3] shrink-0 w-28">{dateTime(e.at)}</span>
                  <span>{e.message}{e.by && <span className="text-[#98a2b0]"> • {BY[e.by] ?? e.by}</span>}</span>
                </li>
              ))}
            </ol>
            <form action={addNoteAction} className="px-5 pb-5 flex gap-2">
              <input type="hidden" name="id" value={o.id} />
              <input name="message" placeholder="הוספת הערה (למשל: הלקוח ביקש לתאם הגעה)" className="adm-input flex-1 !py-2" />
              <button className="h-10 px-4 rounded-full ring-1 ring-[#e3e7ec] text-[14px]">הוספה</button>
            </form>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="לקוח">
            <div className="px-5 pb-5 text-[14.5px] space-y-1.5">
              <div className="font-semibold text-[16px]">{c.fullName}</div>
              <div dir="ltr" className="text-right tabular-nums">{c.phone}</div>
              <div dir="ltr" className="text-right break-all">{c.email}</div>
              <div className="text-[#4a5565]">{addr}</div>
              <div className="pt-3 flex flex-wrap gap-2">
                <a href={`https://wa.me/${intl}?text=${encodeURIComponent(`שלום ${c.fullName.split(" ")[0]}, כאן אבישי מגלריית געגוע לגבי הזמנה ${orderNo(o.number)}`)}`} target="_blank" className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-[#25d366] text-white text-[13.5px]"><MessageCircle size={15} /> וואטסאפ</a>
                <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full ring-1 ring-[#e3e7ec] text-[13.5px]"><Phone size={15} /> חיוג</a>
                <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full ring-1 ring-[#e3e7ec] text-[13.5px]"><Mail size={15} /> מייל</a>
              </div>
            </div>
          </Panel>

          <Panel title="תשלום">
            <dl className="px-5 pb-5 text-[14px] space-y-1.5">
              <Row k="ספק" v={o.payment?.provider === "grow" ? "Grow" : o.payment?.provider === "morning" ? "מורנינג" : o.payment?.provider === "mock" ? "מדומה (בדיקות)" : "—"} />
              <Row k="אסמכתא" v={o.payment?.asmachta} />
              <Row k="מס׳ עסקה" v={o.payment?.transactionId} />
              <Row k="כרטיס" v={o.payment?.cardSuffix ? `${o.payment.cardBrand ?? ""} •••• ${o.payment.cardSuffix}` : undefined} />
              <Row k="תשלומים" v={o.payment?.paymentsNum ? String(o.payment.paymentsNum) : undefined} />
              <Row k="שולם ב" v={o.payment?.paidAt ? dateTime(o.payment.paidAt) : undefined} />
              <Row k="חשבונית" v={o.payment?.invoiceNumber} href={o.payment?.invoiceUrl && o.payment.invoiceUrl !== "#mock-invoice" ? o.payment.invoiceUrl : undefined} />
              <Row k="מזהה תהליך" v={o.payment?.processId} />
            </dl>
          </Panel>

          {o.fulfillmentStatus !== "cancelled" && (
            <Panel title="ביטול הזמנה">
              <form action={cancelOrderAction} className="px-5 pb-5 space-y-3 text-[13.5px]">
                <input type="hidden" name="id" value={o.id} />
                {o.paymentStatus === "paid" && (
                  <>
                    <p className="text-[#4a5565]">הביטול כאן מסמן את ההזמנה בלבד. את החזר הכסף מבצעים בממשק מורנינג.</p>
                    <label className="flex items-center gap-2"><input type="checkbox" name="restock" defaultChecked /> להחזיר את היצירות למלאי</label>
                  </>
                )}
                <button className="h-9 px-4 rounded-md ring-1 ring-red-300 text-red-700 hover:bg-red-50">ביטול ההזמנה</button>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, href }: { k: string; v?: string; href?: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-[#6b7685]">{k}</dt>
      <dd className="tabular-nums text-left break-all">{v ? href ? <a href={href} target="_blank" className="text-[#e0782f] underline">{v}</a> : v : "—"}</dd>
    </div>
  );
}

const BY: Record<string, string> = { system: "מערכת", grow: "Grow", morning: "מורנינג", mock: "סימולציה", customer: "לקוח" };
