import { NextResponse } from "next/server";
import { repo } from "@/lib/db";
import { verifyOrderSig } from "@/lib/payments/sign";

/**
 * Morning notifyUrl callback (server-to-server) after the customer pays on Morning's page.
 * Security: the URL carries our HMAC of the order id (only Morning got this URL from us), and the
 * order must still be ours and unpaid. The full payload is kept on the order for the admin.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("o") ?? "";
  if (!verifyOrderSig(orderId, url.searchParams.get("s"))) return NextResponse.json({ error: "bad signature" }, { status: 403 });

  const ct = req.headers.get("content-type") || "";
  const raw: Record<string, unknown> = ct.includes("application/json")
    ? await req.json().catch(() => ({}))
    : Object.fromEntries((await req.formData().catch(() => new FormData())).entries());
  console.log("morning notify", orderId, JSON.stringify(raw).slice(0, 2000));

  const r = repo();
  const order = await r.getOrder(orderId);
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (order.paymentStatus === "paid") return NextResponse.json({ ok: true, already: true });

  // Morning reports failures with an error code/message; anything else on this signed URL is a successful payment
  const failed = Boolean(raw.errorCode || raw.errorMessage || raw.success === false || raw.status === "failed");
  if (failed) {
    await r.addOrderNote(orderId, `התקבל עדכון כישלון ממורנינג: ${String(raw.errorMessage ?? raw.errorCode ?? raw.status ?? "")}`, "system");
    return NextResponse.json({ ok: true });
  }

  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = k.split(".").reduce<unknown>((o, p) => (o && typeof o === "object" ? (o as Record<string, unknown>)[p] : undefined), raw);
      if (v !== undefined && v !== null && v !== "") return String(v);
    }
    return undefined;
  };
  const sum = Number(pick("amount", "total", "payment.price", "sum"));
  if (sum && sum !== order.total) {
    await r.addOrderNote(orderId, `אזהרה: סכום ששולם (${sum}) שונה מסכום ההזמנה (${order.total})`, "system");
  }

  await r.markOrderPaid(orderId, {
    provider: "morning",
    processId: order.payment?.processId,
    transactionId: pick("transactionId", "payment.transactionId", "id"),
    asmachta: pick("approvalNumber", "payment.approvalNumber", "asmachta"),
    cardSuffix: pick("cardNum", "payment.cardNum", "cardSuffix"),
    cardBrand: pick("cardType", "payment.cardType"),
    paymentsNum: Number(pick("numPayments", "payment.numPayments", "payments") || 1),
    invoiceNumber: pick("documentNumber", "number", "document.number"),
    invoiceUrl: pick("url.he", "documentUrl", "url", "document.url.he"),
    raw,
  });
  return NextResponse.json({ ok: true });
}
