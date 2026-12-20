import "server-only";
import type { Order } from "../types";

/**
 * Grow (Meshulam) Light API.
 * Docs: https://developers.grow.business  — credentials (userId, pageCode, apiKey) are issued by Grow support.
 * All calls are server-to-server only.
 */
const base = () =>
  process.env.GROW_ENV === "production"
    ? "https://secure.meshulam.co.il/api/light/server/1.0"
    : "https://sandbox.meshulam.co.il/api/light/server/1.0";

async function call(method: string, fields: Record<string, string | number | undefined>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined && v !== "") fd.append(k, String(v));
  const res = await fetch(`${base()}/${method}`, { method: "POST", body: fd, cache: "no-store" });
  const json = await res.json().catch(() => null);
  if (!json || String(json.status) !== "1") {
    const msg = json?.err?.message || json?.err || `HTTP ${res.status}`;
    throw new Error(`Grow ${method} failed: ${msg}`);
  }
  return json.data;
}

export async function growCreatePayment(order: Order, urls: { success: string; cancel: string; notify: string; invoiceNotify: string }) {
  const fields: Record<string, string | number | undefined> = {
    pageCode: process.env.GROW_PAGE_CODE,
    userId: process.env.GROW_USER_ID,
    apiKey: process.env.GROW_API_KEY,
    sum: order.total,
    description: `גלריית געגוע – הזמנה GG-${order.number}`,
    successUrl: urls.success,
    cancelUrl: urls.cancel,
    notifyUrl: urls.notify,
    invoiceNotifyUrl: urls.invoiceNotify,
    "pageField[fullName]": order.customer.fullName,
    "pageField[phone]": order.customer.phone.replace(/\D/g, ""),
    "pageField[email]": order.customer.email,
    cField1: order.id,
    cField2: String(order.number),
    maxPaymentNum: process.env.GROW_MAX_PAYMENTS || 3,
  };
  order.items.forEach((it, i) => {
    fields[`productData[${i}][catalogNumber]`] = it.productId;
    fields[`productData[${i}][itemDescription]`] = `דגם ${it.name}`;
    fields[`productData[${i}][price]`] = it.unitPrice;
    fields[`productData[${i}][quantity]`] = it.quantity;
  });
  if (order.shippingFee > 0) {
    const i = order.items.length;
    fields[`productData[${i}][catalogNumber]`] = "shipping";
    fields[`productData[${i}][itemDescription]`] = "משלוח עם שליח";
    fields[`productData[${i}][price]`] = order.shippingFee;
    fields[`productData[${i}][quantity]`] = 1;
  }
  const data = await call("createPaymentProcess", fields);
  return { url: data.url as string, processId: String(data.processId), processToken: String(data.processToken) };
}

/** Grow requires approveTransaction after each successful notify callback. Failure here does not cancel the charge. */
export async function growApprove(d: Record<string, string>) {
  return call("approveTransaction", {
    pageCode: process.env.GROW_PAGE_CODE,
    userId: process.env.GROW_USER_ID,
    apiKey: process.env.GROW_API_KEY,
    transactionId: d.transactionId,
    transactionToken: d.transactionToken,
    transactionTypeId: d.transactionTypeId,
    paymentType: d.paymentType,
    sum: d.sum,
    firstPaymentSum: d.firstPaymentSum,
    periodicalPaymentSum: d.periodicalPaymentSum,
    paymentsNum: d.paymentsNum,
    allPaymentsNum: d.allPaymentsNum,
    paymentDate: d.paymentDate,
    asmachta: d.asmachta,
    description: d.description,
    fullName: d.fullName,
    payerPhone: d.payerPhone,
    payerEmail: d.payerEmail,
    cardSuffix: d.cardSuffix,
    cardType: d.cardType,
    cardTypeCode: d.cardTypeCode,
    cardBrand: d.cardBrand,
    cardBrandCode: d.cardBrandCode,
    cardExp: d.cardExp,
    processId: d.processId,
    processToken: d.processToken,
  });
}

/** Grow posts form fields like data[processId] / data[customFields][cField1]; flatten to a simple map. */
export function flattenGrowForm(form: FormData | Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  const put = (k: string, v: unknown) => {
    const key = k.replace(/^data\[/, "").replace(/\]$/, "").split("][").pop()!.replace(/^data\./, "");
    out[key] = String(v ?? "");
  };
  if (form instanceof FormData) form.forEach((v, k) => put(k, v));
  else {
    const walk = (obj: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(obj)) {
        if (v && typeof v === "object" && !Array.isArray(v)) walk(v as Record<string, unknown>);
        else put(k, v);
      }
    };
    walk(form);
  }
  return out;
}
