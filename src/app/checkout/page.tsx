import { repo } from "@/lib/db";
import { StoreShell } from "@/components/store/shell";
import { CheckoutForm } from "@/components/store/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;
  const r = repo();
  if (cancelled) await r.releaseOrder(cancelled, "cancelled", "customer").catch(() => null);
  const [products, settings] = await Promise.all([r.listProducts(), r.getSettings()]);
  return (
    <StoreShell products={products} settings={settings} minimal>
      <main className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <h1 className="font-serif text-4xl font-bold">השלמת ההזמנה</h1>
        {cancelled && <p className="mt-4 rounded-md bg-warn/10 text-warn px-4 py-3 text-[15px]">התשלום לא הושלם. הסל שמור, ואפשר לנסות שוב.</p>}
        <CheckoutForm />
      </main>
    </StoreShell>
  );
}
