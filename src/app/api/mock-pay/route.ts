import { NextResponse } from "next/server";
import { repo } from "@/lib/db";
import { env } from "@/lib/env";
import { verifyOrderSig } from "@/lib/payments/sign";

/** Simulates Grow's notify callback in mock mode. Disabled when PAYMENT_PROVIDER=grow. */
export async function POST(req: Request) {
  if (env.paymentProvider() !== "mock") return NextResponse.json({ error: "disabled" }, { status: 404 });
  const { o, s, outcome } = await req.json();
  if (!verifyOrderSig(o, s)) return NextResponse.json({ error: "bad signature" }, { status: 403 });
  const r = repo();
  if (outcome === "paid") {
    const order = await r.getOrder(o);
    if (!order) return NextResponse.json({ ok: true, note: "order not on this demo instance" });
    await r.markOrderPaid(o, {
      provider: "mock",
      transactionId: String(Math.floor(1e8 + Math.random() * 9e8)),
      asmachta: String(Math.floor(1e6 + Math.random() * 9e6)),
      cardSuffix: "4580",
      cardBrand: "Visa",
      paymentsNum: 1,
    });
    await r.setInvoice(o, String(order.number + 5000), "#mock-invoice");
  } else if (await r.getOrder(o)) {
    await r.releaseOrder(o, "cancelled", "customer");
  }
  return NextResponse.json({ ok: true });
}
