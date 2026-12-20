import { NextResponse } from "next/server";
import { checkoutSchema, startCheckout } from "@/lib/checkout";
import { OutOfStockError, repo } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return NextResponse.json({ error: "VALIDATION", fieldErrors }, { status: 400 });
  }
  try {
    const res = await startCheckout(parsed.data);
    return NextResponse.json(res);
  } catch (e) {
    if (e instanceof OutOfStockError) {
      const p = await repo().getProduct(e.productId);
      return NextResponse.json(
        { error: "OUT_OF_STOCK", productId: e.productId, available: e.available, message: e.available === 0 ? `דגם ${p?.name ?? ""} אזל מהמלאי` : e.available === 1 ? `נותרה יחידה אחת בלבד מדגם ${p?.name ?? ""}` : `נותרו ${e.available} יחידות בלבד מדגם ${p?.name ?? ""}` },
        { status: 409 },
      );
    }
    console.error("checkout failed", e);
    return NextResponse.json({ error: "PAYMENT_INIT", message: "לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע או כתבו לנו בוואטסאפ." }, { status: 502 });
  }
}
