import "server-only";
import type { Order } from "../types";

/**
 * Morning (Green Invoice) hosted payment page.
 * Flow: our server asks Morning for a payment page for this order (POST /payments/form) → the customer
 * pays on Morning's page → Morning issues the tax invoice/receipt by itself and calls our notifyUrl →
 * we mark the order paid. Card details never touch our site.
 *
 * Auth (since Oct 2026): OAuth client-credentials on api.morning.co with the API key id + secret,
 * then Bearer token on api.greeninvoice.co.il. Keys: Morning → הגדרות → כלים למפתחים → מפתחות API.
 */
const sandbox = () => process.env.MORNING_ENV === "sandbox";
const API = () => (sandbox() ? "https://sandbox.d.greeninvoice.co.il/api/v1" : "https://api.greeninvoice.co.il/api/v1");
const OAUTH = () => (sandbox() ? "https://api.sandbox.morning.dev/idp/v1/oauth/token" : "https://api.morning.co/idp/v1/oauth/token");

let cached: { token: string; until: number } | null = null;

async function token(): Promise<string> {
  if (cached && Date.now() < cached.until) return cached.token;
  const id = process.env.MORNING_API_KEY_ID;
  const secret = process.env.MORNING_API_SECRET;
  if (!id || !secret) throw new Error("MORNING_NOT_CONFIGURED");
  const res = await fetch(OAUTH(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
    cache: "no-store",
  });
  const j = (await res.json().catch(() => ({}))) as { accessToken?: string; access_token?: string };
  const t = j.accessToken || j.access_token;
  if (!res.ok || !t) throw new Error(`MORNING_AUTH_FAILED_${res.status}`);
  cached = { token: t, until: Date.now() + 25 * 60 * 1000 }; // tokens live 60 min; refresh early
  return t;
}

export async function morningCall<T = unknown>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await token()}` },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`MORNING_${path}_${res.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j as T;
}

/** Ask Morning for a payment page for this order. Returns the page URL to send the customer to. */
export async function morningCreatePayment(order: Order, urls: { success: string; failure: string; notify: string }) {
  const income = order.items.map((it) => ({
    description: it.name,
    quantity: it.quantity,
    price: it.unitPrice,
    currency: "ILS",
    vatType: 1, // prices on the site include VAT
  }));
  if (order.shippingFee > 0) income.push({ description: "משלוח", quantity: 1, price: order.shippingFee, currency: "ILS", vatType: 1 });

  const body: Record<string, unknown> = {
    description: `הזמנה ${order.number} – גלריית געגוע`,
    type: Number(process.env.MORNING_DOC_TYPE || 320), // 320 = חשבונית מס/קבלה (400 = קבלה, for an exempt business)
    lang: "he",
    currency: "ILS",
    vatType: 1,
    amount: order.total,
    maxPayments: Number(process.env.MORNING_MAX_PAYMENTS || 3),
    client: {
      name: order.customer.fullName,
      emails: order.customer.email ? [order.customer.email] : [],
      phone: order.customer.phone,
      address: order.customer.street,
      city: order.customer.city,
      add: true,
    },
    income,
    remarks: `הזמנה מהאתר מס׳ ${order.number}`,
    successUrl: urls.success,
    failureUrl: urls.failure,
    notifyUrl: urls.notify,
    custom: order.id,
  };
  if (process.env.MORNING_PLUGIN_ID) body.pluginId = process.env.MORNING_PLUGIN_ID;

  const j = await morningCall<{ url?: string; id?: string; errorMessage?: string }>("/payments/form", body);
  if (!j.url) throw new Error(`MORNING_NO_URL: ${j.errorMessage ?? ""}`);
  return { url: j.url, formId: j.id };
}
