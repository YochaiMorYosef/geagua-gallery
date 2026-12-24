import "server-only";
import { z } from "zod";
import { repo } from "./db";
import { env } from "./env";
import { shippingFor } from "./pricing";
import { growCreatePayment } from "./payments/grow";
import { morningCreatePayment } from "./payments/morning";
import { signOrder } from "./payments/sign";

/** Accepts 050-1234567, 050 123 4567, +972501234567, 972-50-1234567; stores the local 0-prefixed form. */
const normalizePhone = (v: string) => {
  let d = v.replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("972")) d = "0" + d.slice(3).replace(/^0/, "");
  return d;
};
const phone = z.string().trim().transform(normalizePhone).pipe(z.string().regex(/^0\d{8,9}$/, "מספר טלפון לא תקין"));

export const checkoutSchema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(50) })).min(1).max(10),
  shippingMethod: z.enum(["courier", "pickup"]),
  customer: z.object({
    fullName: z.string().trim().min(2, "נא למלא שם מלא").max(80),
    phone,
    email: z.string().trim().email("כתובת מייל לא תקינה"),
    city: z.string().trim().max(60).default(""),
    street: z.string().trim().max(80).default(""),
    houseNumber: z.string().trim().max(10).default(""),
    apartment: z.string().trim().max(10).optional(),
    zip: z.string().trim().max(10).optional(),
    notes: z.string().trim().max(500).optional(),
    dedication: z.string().trim().max(200).optional(),
  }),
}).superRefine((v, ctx) => {
  if (v.shippingMethod === "courier") {
    if (!v.customer.city) ctx.addIssue({ code: "custom", path: ["customer", "city"], message: "נא למלא עיר" });
    if (!v.customer.street) ctx.addIssue({ code: "custom", path: ["customer", "street"], message: "נא למלא רחוב" });
    if (!v.customer.houseNumber) ctx.addIssue({ code: "custom", path: ["customer", "houseNumber"], message: "נא למלא מספר בית" });
  }
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export async function startCheckout(input: CheckoutInput) {
  const r = repo();
  const settings = await r.getSettings();
  // merge duplicate lines
  const merged = new Map<string, number>();
  for (const it of input.items) merged.set(it.productId, (merged.get(it.productId) ?? 0) + it.quantity);
  const items = [...merged].map(([productId, quantity]) => ({ productId, quantity }));
  const units = items.reduce((s, i) => s + i.quantity, 0);
  if (input.shippingMethod === "pickup" && !settings.pickupEnabled) throw new Error("PICKUP_DISABLED");

  const order = await r.createPendingOrder(
    { customer: input.customer, items, shippingMethod: input.shippingMethod },
    { shippingFee: shippingFor(units, input.shippingMethod, settings), reservationMinutes: settings.reservationMinutes },
  );

  const site = env.siteUrl();
  const sig = signOrder(order.id);
  if (env.paymentProvider() === "grow") {
    try {
      const p = await growCreatePayment(order, {
        success: `${site}/order/${order.id}?s=${sig}`,
        cancel: `${site}/checkout?cancelled=${order.id}`,
        notify: `${site}/api/webhooks/grow?o=${order.id}&s=${sig}`,
        invoiceNotify: `${site}/api/webhooks/grow-invoice?o=${order.id}&s=${sig}`,
      });
      await r.attachPayment(order.id, { provider: "grow", processId: p.processId, processToken: p.processToken });
      return { orderId: order.id, paymentUrl: p.url };
    } catch (e) {
      await r.releaseOrder(order.id, "failed", "system");
      throw e;
    }
  }
  if (env.paymentProvider() === "morning") {
    try {
      const p = await morningCreatePayment(order, {
        success: `${site}/order/${order.id}?s=${sig}`,
        failure: `${site}/checkout?cancelled=${order.id}`,
        notify: `${site}/api/webhooks/morning?o=${order.id}&s=${sig}`,
      });
      await r.attachPayment(order.id, { provider: "morning", processId: p.formId });
      return { orderId: order.id, paymentUrl: p.url };
    } catch (e) {
      await r.releaseOrder(order.id, "failed", "system");
      throw e;
    }
  }
  await r.attachPayment(order.id, { provider: "mock", processId: `mock-${order.number}` });
  return { orderId: order.id, paymentUrl: `/pay/mock?o=${order.id}&s=${sig}&t=${order.total}&n=${order.number}` };
}
