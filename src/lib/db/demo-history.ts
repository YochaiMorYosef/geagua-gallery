import { randomUUID } from "crypto";
import type { FulfillmentStatus, Lead, Order, Product } from "../types";

/** Deterministic fake history so the admin dashboard has something to show in mock mode. */
export function generateDemoHistory(products: Product[]) {
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const first = ["יוסי", "מיכל", "אורי", "נועה", "דוד", "שירה", "אברהם", "רחל", "איתי", "תמר", "משה", "הדס", "עמית", "יעל"];
  const last = ["לוי", "כהן", "מזרחי", "פרץ", "ביטון", "אזולאי", "פרידמן", "שפירא", "דהן", "אברהמי"];
  const cities = ["ירושלים", "נתיבות", "שדרות", "אופקים", "בני ברק", "מודיעין", "אשקלון", "חיפה", "תל אביב", "קרית ארבע"];
  const orders: Order[] = [];
  let num = 1001;
  const now = Date.now();
  for (let dayAgo = 95; dayAgo >= 0; dayAgo--) {
    const perDay = rnd() < 0.35 ? 0 : Math.floor(rnd() * (dayAgo < 20 ? 4 : 3));
    for (let k = 0; k < perDay; k++) {
      const created = new Date(now - dayAgo * 86400000 - Math.floor(rnd() * 12) * 3600000);
      const lines = rnd() < 0.25 ? 2 : 1;
      const items = Array.from({ length: lines }, () => {
        const p = pick(products);
        return { productId: p.id, name: p.name, unitPrice: p.price, quantity: rnd() < 0.15 ? 3 : rnd() < 0.3 ? 2 : 1 };
      });
      const units = items.reduce((s, i) => s + i.quantity, 0);
      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const shippingFee = units >= 3 ? 0 : 35;
      const failed = rnd() < 0.08;
      const fs: FulfillmentStatus = dayAgo > 25 ? "delivered" : dayAgo > 12 ? "shipped" : dayAgo > 4 ? "in_production" : "new";
      const name = `${pick(first)} ${pick(last)}`;
      const at = created.toISOString();
      orders.push({
        id: randomUUID(),
        number: num++,
        createdAt: at,
        updatedAt: at,
        customer: {
          fullName: name,
          phone: `05${Math.floor(rnd() * 9)}-${String(Math.floor(1000000 + rnd() * 8999999))}`,
          email: `customer${num}@example.com`,
          city: pick(cities),
          street: pick(["הרצל", "הגפן", "הזית", "בן גוריון", "הנביאים"]),
          houseNumber: String(1 + Math.floor(rnd() * 60)),
        },
        items,
        shippingMethod: "courier",
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        paymentStatus: failed ? "expired" : "paid",
        fulfillmentStatus: failed ? "new" : fs,
        reservedUntil: null,
        payment: failed
          ? null
          : { provider: "mock", transactionId: String(140000000 + num), asmachta: String(Math.floor(rnd() * 9e6)), cardSuffix: String(1000 + Math.floor(rnd() * 8999)), paymentsNum: 1, paidAt: at },
        trackingNumber: fs === "shipped" || fs === "delivered" ? `IL${Math.floor(rnd() * 1e9)}` : null,
        internalNotes: null,
        events: [{ at, type: "created", message: "הזמנת דמו", by: "system" }],
      });
    }
  }
  const leads: Lead[] = [
    { id: randomUUID(), createdAt: new Date(now - 3 * 86400000).toISOString(), contactName: "סרן נועם ברק", organization: "חטיבת הנגב", phone: "052-0000000", quantity: 40, model: "רחמים", notes: "הקדשה לכל לוחם, סמל החטיבה על המסגרת", status: "new", internalNotes: null },
    { id: randomUUID(), createdAt: new Date(now - 9 * 86400000).toISOString(), contactName: "רונית אלון", organization: "מועצה אזורית", phone: "054-0000000", quantity: 15, model: "משולב", notes: "מתנה למשלחת מחו״ל", status: "quoted", internalNotes: "נשלחה הצעה 230₪ ליח׳" },
  ];
  return { orders, leads, next: num };
}
