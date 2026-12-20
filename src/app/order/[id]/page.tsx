import Link from "next/link";
import { notFound } from "next/navigation";
import { dataMode, repo } from "@/lib/db";
import { verifyOrderSig } from "@/lib/payments/sign";
import { StoreShell } from "@/components/store/shell";
import { money, orderNo } from "@/lib/format";
import { ClearCart, RefreshWhilePending } from "./client";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string }> }) {
  const { id } = await params;
  const { s = "" } = await searchParams;
  if (!verifyOrderSig(id, s)) notFound();
  const r = repo();
  const [order, products, settings] = await Promise.all([r.getOrder(id), r.listProducts(), r.getSettings()]);
  if (!order) {
    if (dataMode() !== "mock") notFound();
    // Demo hosting: the order may live on another server instance. Show a generic confirmation.
    return (
      <StoreShell products={products} settings={settings} minimal>
        <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
          <ClearCart />
          <h1 className="font-serif text-4xl md:text-5xl font-bold">תודה, ההזמנה התקבלה</h1>
          <p className="mt-4 text-lg text-soil/80">התשלום אושר וחשבונית נשלחת למייל. נעדכן בוואטסאפ כשההזמנה יוצאת, תוך {settings.leadTimeDays} ימי עסקים לכל היותר.</p>
          <Link href="/" className="mt-8 inline-block underline">חזרה לגלריה</Link>
        </main>
      </StoreShell>
    );
  }
  const paid = order.paymentStatus === "paid";

  return (
    <StoreShell products={products} settings={settings} minimal>
      <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
        {paid ? (
          <>
            <ClearCart />
            <h1 className="font-serif text-4xl md:text-5xl font-bold">תודה, {order.customer.fullName.split(" ")[0]}</h1>
            <p className="mt-4 text-lg text-soil/80">
              ההזמנה {orderNo(order.number)} התקבלה והתשלום אושר. חשבונית נשלחת אל {order.customer.email}.
            </p>
            <p className="mt-3 text-soil/80">
              כל יצירה מורכבת וממוסגרת בעבודת יד במיוחד עבורכם. נעדכן בוואטסאפ כשההזמנה יוצאת, תוך {settings.leadTimeDays} ימי עסקים לכל היותר.
            </p>
          </>
        ) : order.paymentStatus === "pending" ? (
          <>
            <RefreshWhilePending />
            <h1 className="font-serif text-4xl font-bold">מאשרים את התשלום…</h1>
            <p className="mt-4 text-soil/80">זה לוקח בדרך כלל כמה שניות. הדף יתעדכן לבד.</p>
          </>
        ) : (
          <>
            <h1 className="font-serif text-4xl font-bold">התשלום לא הושלם</h1>
            <p className="mt-4 text-soil/80">לא חויבתם. אפשר לחזור לסל ולנסות שוב.</p>
            <a href="/checkout" className="mt-6 inline-flex h-11 items-center px-6 rounded-md bg-soil text-stone">חזרה להזמנה</a>
          </>
        )}

        <div className="mt-10 rounded-md bg-stone-2 p-6">
          <ul className="space-y-2">
            {order.items.map((i) => (
              <li key={i.productId} className="flex justify-between"><span>דגם {i.name} × {i.quantity}</span><span className="tabular-nums">{money(i.unitPrice * i.quantity)}</span></li>
            ))}
            <li className="flex justify-between text-soil/70"><span>משלוח</span><span className="tabular-nums">{order.shippingFee ? money(order.shippingFee) : "ללא עלות"}</span></li>
            <li className="flex justify-between pt-2 border-t border-soil/15 font-semibold"><span>סה״כ</span><span className="tabular-nums">{money(order.total)}</span></li>
          </ul>
        </div>
        <Link href="/" className="mt-8 inline-block underline">חזרה לגלריה</Link>
      </main>
    </StoreShell>
  );
}
