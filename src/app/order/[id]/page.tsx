import Link from "next/link";
import { notFound } from "next/navigation";
import { dataMode, repo } from "@/lib/db";
import { verifyOrderSig } from "@/lib/payments/sign";
import { StoreShell } from "@/components/store/shell";
import { money, orderNo } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { dicts } from "@/lib/i18n/dict";
import { localizeProduct } from "@/lib/i18n/products";
import { ClearCart, RefreshWhilePending } from "./client";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string }> }) {
  const { id } = await params;
  const { s = "" } = await searchParams;
  if (!verifyOrderSig(id, s)) notFound();
  const r = repo();
  const [order, products, settings, locale] = await Promise.all([r.getOrder(id), r.listProducts(), r.getSettings(), getLocale()]);
  const t = dicts[locale].order;
  const m = (n: number) => money(n, locale);

  if (!order) {
    if (dataMode() !== "mock") notFound();
    // Demo hosting: the order may live on another server instance. Show a generic confirmation.
    return (
      <StoreShell products={products} settings={settings} locale={locale} minimal>
        <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
          <ClearCart />
          <h1 className="text-[2.2rem] md:text-[2.6rem] font-semibold leading-tight">{t.thanksGeneric}</h1>
          <p className="mt-4 text-lg text-soil/80">{t.genericLine(settings.leadTimeDays)}</p>
          <Link href="/" className="mt-8 inline-block underline">{t.home}</Link>
        </main>
      </StoreShell>
    );
  }
  const paid = order.paymentStatus === "paid";
  const nameOf = (pid: string, fallback: string) => {
    const p = products.find((x) => x.id === pid);
    return p ? localizeProduct(p, locale).name : fallback;
  };

  return (
    <StoreShell products={products} settings={settings} locale={locale} minimal>
      <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
        {paid ? (
          <>
            <ClearCart />
            <h1 className="text-[2.2rem] md:text-[2.6rem] font-semibold leading-tight">{t.thanks(order.customer.fullName.split(" ")[0])}</h1>
            <p className="mt-4 text-lg text-soil/80">{t.paidLine(orderNo(order.number), order.customer.email)}</p>
            <p className="mt-3 text-soil/80">{t.craftLine(settings.leadTimeDays)}</p>
          </>
        ) : order.paymentStatus === "pending" ? (
          <>
            <RefreshWhilePending />
            <h1 className="text-[2.2rem] md:text-[2.6rem] font-semibold leading-tight">{t.confirming}</h1>
            <p className="mt-4 text-soil/80">{t.confirmingSub}</p>
          </>
        ) : (
          <>
            <h1 className="text-[2.2rem] md:text-[2.6rem] font-semibold leading-tight">{t.failed}</h1>
            <p className="mt-4 text-soil/80">{t.failedSub}</p>
            <Link href="/checkout" className="mt-6 inline-flex h-11 items-center px-6 rounded-md bg-soil text-stone">{t.back}</Link>
          </>
        )}

        <div className="mt-10 rounded-md bg-stone-2 p-6">
          <ul className="space-y-2">
            {order.items.map((i) => (
              <li key={i.productId} className="flex justify-between"><span>{t.model(nameOf(i.productId, i.name))} × {i.quantity}</span><span className="tabular-nums">{m(i.unitPrice * i.quantity)}</span></li>
            ))}
            <li className="flex justify-between text-soil/70"><span>{t.shipping}</span><span className="tabular-nums">{order.shippingFee ? m(order.shippingFee) : t.free}</span></li>
            <li className="flex justify-between pt-2 border-t border-soil/15 font-semibold"><span>{t.total}</span><span className="tabular-nums">{m(order.total)}</span></li>
          </ul>
        </div>
        <Link href="/" className="mt-8 inline-block underline">{t.home}</Link>
      </main>
    </StoreShell>
  );
}
