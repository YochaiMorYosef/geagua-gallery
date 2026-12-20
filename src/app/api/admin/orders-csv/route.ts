import { repo } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { fulfillmentLabel, paymentLabel } from "@/lib/labels";
import type { FulfillmentStatus, PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("unauthorized", { status: 401 });
  const u = new URL(req.url);
  const orders = await repo().listOrders({
    from: u.searchParams.get("from") || undefined,
    to: u.searchParams.get("to") || undefined,
    q: u.searchParams.get("q") || undefined,
    paymentStatus: (u.searchParams.get("pay") as PaymentStatus) || "all",
    fulfillmentStatus: (u.searchParams.get("ful") as FulfillmentStatus) || "all",
  });
  const head = ["מספר הזמנה", "תאריך", "שם", "טלפון", "מייל", "עיר", "כתובת", "פריטים", "סכום ביניים", "משלוח", "סה״כ", "סטטוס תשלום", "סטטוס טיפול", "אסמכתא", "מספר עסקה", "חשבונית", "מספר משלוח", "הקדשה", "הערות לקוח"];
  const rows = orders.map((o) => [
    `GG-${o.number}`,
    new Date(o.createdAt).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" }),
    o.customer.fullName, o.customer.phone, o.customer.email, o.customer.city,
    `${o.customer.street} ${o.customer.houseNumber}${o.customer.apartment ? "/" + o.customer.apartment : ""}`,
    o.items.map((i) => `${i.name}×${i.quantity}`).join(" | "),
    o.subtotal, o.shippingFee, o.total,
    paymentLabel[o.paymentStatus], fulfillmentLabel[o.fulfillmentStatus],
    o.payment?.asmachta, o.payment?.transactionId, o.payment?.invoiceNumber, o.trackingNumber, o.customer.dedication, o.customer.notes,
  ]);
  const csv = "\uFEFF" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
