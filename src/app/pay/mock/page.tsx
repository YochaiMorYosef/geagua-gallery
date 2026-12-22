import { notFound } from "next/navigation";
import { repo } from "@/lib/db";
import { env } from "@/lib/env";
import { money, orderNo } from "@/lib/format";
import { verifyOrderSig } from "@/lib/payments/sign";
import { MockPayButtons } from "./buttons";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

/** Stand-in for Grow's hosted payment page while PAYMENT_PROVIDER=mock. */
export default async function MockPay({ searchParams }: { searchParams: Promise<{ o?: string; s?: string; t?: string; n?: string }> }) {
  const { o = "", s = "", t, n } = await searchParams;
  if (env.paymentProvider() !== "mock" || !verifyOrderSig(o, s)) notFound();
  // Demo hosting may run this page on a different server instance than checkout; fall back to the signed URL values.
  const en = (await getLocale()) === "en";
  const found = await repo().getOrder(o);
  const order = found ?? (t && n ? { total: Number(t), number: Number(n) } : null);
  if (!order) notFound();
  return (
    <main className="min-h-dvh grid place-items-center bg-[#f4f6f8] px-4 font-sans">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl p-7">
        <div className="text-xs rounded bg-amber-100 text-amber-900 px-3 py-2">{en ? "Test mode: a simulated payment page instead of Grow. No charge is made." : "מצב בדיקה: דף תשלום מדומה במקום Grow. לא מתבצע חיוב."}</div>
        <div className="mt-5 text-sm text-slate-500">{en ? "Esev Bar • Gaagua Gallery" : "עשב בר • גלריית געגוע"}</div>
        <div className="mt-1 text-2xl font-bold text-slate-900">{money(order.total, en ? "en" : "he")}</div>
        <div className="text-sm text-slate-500">{en ? "Order" : "הזמנה"} {orderNo(order.number)}</div>
        <div className="mt-6 space-y-3 opacity-60 pointer-events-none" aria-hidden>
          <div className="h-11 rounded border border-slate-200 px-3 flex items-center text-slate-400" dir="ltr">4580 •••• •••• ••••</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-11 rounded border border-slate-200 px-3 flex items-center text-slate-400">MM/YY</div>
            <div className="h-11 rounded border border-slate-200 px-3 flex items-center text-slate-400">CVV</div>
          </div>
        </div>
        <MockPayButtons o={o} s={s} en={en} />
      </div>
    </main>
  );
}
