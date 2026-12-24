import { repo } from "@/lib/db";
import { getLocale } from "@/lib/i18n/server";
import { dicts } from "@/lib/i18n/dict";
import { StoreShell } from "@/components/store/shell";
import { CheckoutForm } from "@/components/store/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;
  const r = repo();
  if (cancelled) await r.releaseOrder(cancelled, "cancelled", "customer").catch(() => null);
  const [products, settings, locale] = await Promise.all([r.listProducts(), r.getSettings(), getLocale()]);
  const t = dicts[locale];
  return (
    <StoreShell products={products} settings={settings} locale={locale} minimal>
      <main className="mx-auto max-w-6xl px-5 pt-14 pb-10 md:pt-20 md:pb-14">
        <h1 className="text-[2.2rem] md:text-[2.6rem] font-semibold leading-tight">{t.checkout.title}</h1>
        {cancelled && <p className="mt-4 rounded-md bg-warn/10 text-warn px-4 py-3 text-[15px]">{t.checkout.cancelled}</p>}
        <CheckoutForm />
      </main>
    </StoreShell>
  );
}
