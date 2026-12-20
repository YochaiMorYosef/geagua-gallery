import { repo } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import { ProductEditor } from "@/components/admin/product-editor";

export default async function ProductsPage() {
  const r = repo();
  const [products, pending] = await Promise.all([r.listProducts({ includeInactive: true }), r.listOrders({ paymentStatus: "pending" })]);
  const reserved: Record<string, number> = {};
  for (const o of pending) for (const i of o.items) reserved[i.productId] = (reserved[i.productId] ?? 0) + i.quantity;
  return (
    <>
      <PageHead title="מוצרים ומלאי" />
      <p className="px-4 md:px-8 -mt-2 mb-4 text-[13.5px] text-[#6b7685] max-w-3xl">
        ״זמין למכירה״ הוא מה שהלקוחות רואים באתר. כשלקוח עובר לתשלום, היחידות נשמרות לו לזמן קצוב ומשתחררות אוטומטית אם התשלום לא הושלם.
      </p>
      <div className="px-4 md:px-8 grid xl:grid-cols-2 gap-4">
        {products.map((p) => <ProductEditor key={p.id} product={p} reserved={reserved[p.id] ?? 0} />)}
      </div>
    </>
  );
}
