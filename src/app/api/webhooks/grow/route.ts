import { NextResponse } from "next/server";
import { repo } from "@/lib/db";
import { flattenGrowForm, growApprove } from "@/lib/payments/grow";
import { verifyOrderSig } from "@/lib/payments/sign";

/**
 * Grow notifyUrl callback (server-to-server, form POST).
 * Security: the URL carries our HMAC of the order id, and we cross-check processId + sum against the stored order.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("o") ?? "";
  if (!verifyOrderSig(orderId, url.searchParams.get("s"))) return NextResponse.json({ error: "bad signature" }, { status: 403 });

  const ct = req.headers.get("content-type") || "";
  const d = ct.includes("application/json") ? flattenGrowForm(await req.json()) : flattenGrowForm(await req.formData());

  const r = repo();
  const order = await r.getOrder(orderId);
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (order.payment?.processId && d.processId && order.payment.processId !== d.processId) {
    console.error("grow webhook processId mismatch", orderId, d.processId);
    return NextResponse.json({ error: "process mismatch" }, { status: 400 });
  }

  const paid = d.statusCode === "2";
  if (!paid) {
    await r.addOrderNote(orderId, `התקבל עדכון מ-Grow בסטטוס ${d.status || d.statusCode || "לא ידוע"}`, "grow");
    return NextResponse.json({ ok: true });
  }
  if (Number(d.sum) !== order.total) {
    await r.addOrderNote(orderId, `אזהרה: סכום ששולם (${d.sum}) שונה מסכום ההזמנה (${order.total})`, "system");
  }

  await r.markOrderPaid(orderId, {
    provider: "grow",
    transactionId: d.transactionId,
    transactionCode: d.transactionCode,
    asmachta: d.asmachta,
    cardSuffix: d.cardSuffix,
    cardBrand: d.cardBrand,
    paymentsNum: Number(d.paymentsNum || 1),
    raw: d,
  });

  try {
    await growApprove(d);
  } catch (e) {
    // The charge stands even if approve fails; log it so it can be retried manually.
    console.error("grow approveTransaction failed", e);
    await r.addOrderNote(orderId, "אישור העסקה מול Grow (approveTransaction) נכשל. יש לבדוק בממשק Grow", "system");
  }
  return NextResponse.json({ ok: true });
}
