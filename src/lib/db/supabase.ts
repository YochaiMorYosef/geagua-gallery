import "server-only";
import { fulfillmentLabel } from "../labels";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Repo } from "./repo";
import { OutOfStockError } from "./repo";
import { defaultSettings } from "../seed";
import type { Lead, Order, OrderFilter, Product, Settings } from "../types";

let client: SupabaseClient | null = null;
function sb() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const toProduct = (r: Row): Product => ({
  id: r.id, name: r.name, verse: r.verse, verseSource: r.verse_source, description: r.description,
  sandOrigins: r.sand_origins ?? [], dimensions: r.dimensions, depth: r.depth, frame: r.frame, backing: r.backing,
  price: r.price, stock: r.stock, active: r.active, sortOrder: r.sort_order, imageUrl: r.image_url, updatedAt: r.updated_at,
});
const fromProduct = (p: Partial<Product>): Row => {
  const m: Row = {};
  const map: Record<string, string> = { name: "name", verse: "verse", verseSource: "verse_source", description: "description", sandOrigins: "sand_origins", dimensions: "dimensions", depth: "depth", frame: "frame", backing: "backing", price: "price", stock: "stock", active: "active", sortOrder: "sort_order", imageUrl: "image_url" };
  for (const [k, v] of Object.entries(p)) if (k in map) m[map[k]] = v;
  m.updated_at = new Date().toISOString();
  return m;
};
const toOrder = (r: Row): Order => ({
  id: r.id, number: r.number, createdAt: r.created_at, updatedAt: r.updated_at, customer: r.customer, items: r.items,
  shippingMethod: r.shipping_method, subtotal: r.subtotal, shippingFee: r.shipping_fee, total: r.total,
  paymentStatus: r.payment_status, fulfillmentStatus: r.fulfillment_status, reservedUntil: r.reserved_until,
  payment: r.payment, trackingNumber: r.tracking_number, internalNotes: r.internal_notes, events: r.events ?? [],
});
const toLead = (r: Row): Lead => ({
  id: r.id, createdAt: r.created_at, contactName: r.contact_name, organization: r.organization, phone: r.phone,
  email: r.email, quantity: r.quantity, model: r.model, notes: r.notes, status: r.status, internalNotes: r.internal_notes,
});

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) {
    const m = res.error.message.match(/OUT_OF_STOCK:([^:]+):(\d+)/);
    if (m) throw new OutOfStockError(m[1], Number(m[2]));
    throw new Error(res.error.message);
  }
  return res.data as T;
}

async function getOrderRow(id: string) {
  return check(await sb().from("orders").select("*").eq("id", id).single()) as Row;
}
async function pushEvent(id: string, ev: { type: string; message: string; by: string }, extra: Row = {}) {
  const o = await getOrderRow(id);
  const events = [...(o.events ?? []), { at: new Date().toISOString(), ...ev }];
  return toOrder(check(await sb().from("orders").update({ ...extra, events, updated_at: new Date().toISOString() }).eq("id", id).select("*").single()));
}

export const supabaseRepo: Repo = {
  async listProducts(opts) {
    await sb().rpc("release_expired_orders");
    let q = sb().from("products").select("*").order("sort_order");
    if (!opts?.includeInactive) q = q.eq("active", true);
    return check(await q).map(toProduct);
  },
  async getProduct(id) {
    const r = check(await sb().from("products").select("*").eq("id", id).maybeSingle());
    return r ? toProduct(r) : null;
  },
  async updateProduct(id, patch) {
    return toProduct(check(await sb().from("products").update(fromProduct(patch)).eq("id", id).select("*").single()));
  },
  async adjustStock(id, delta, reason) {
    return toProduct(check(await sb().rpc("adjust_stock", { p_product: id, p_delta: delta, p_reason: reason })));
  },
  async createPendingOrder(input, pricing) {
    return toOrder(check(await sb().rpc("create_pending_order", {
      p_customer: input.customer, p_items: input.items, p_shipping_method: input.shippingMethod,
      p_shipping_fee: pricing.shippingFee, p_reservation_minutes: pricing.reservationMinutes,
    })));
  },
  async attachPayment(orderId, payment) {
    const o = await getOrderRow(orderId);
    check(await sb().from("orders").update({ payment: { ...(o.payment ?? {}), ...payment }, updated_at: new Date().toISOString() }).eq("id", orderId));
  },
  async markOrderPaid(orderId, payment) {
    return toOrder(check(await sb().rpc("mark_order_paid", { p_order: orderId, p_payment: payment })));
  },
  async releaseOrder(orderId, status, by) {
    return toOrder(check(await sb().rpc("release_order", { p_order: orderId, p_status: status, p_by: by })));
  },
  async releaseExpired() {
    return check(await sb().rpc("release_expired_orders")) as number;
  },
  async getOrder(id) {
    const r = check(await sb().from("orders").select("*").eq("id", id).maybeSingle());
    return r ? toOrder(r) : null;
  },
  async listOrders(f: OrderFilter = {}) {
    await sb().rpc("release_expired_orders");
    let q = sb().from("orders").select("*").order("created_at", { ascending: false }).limit(5000);
    if (f.from) q = q.gte("created_at", f.from);
    if (f.to) q = q.lte("created_at", f.to);
    if (f.paymentStatus && f.paymentStatus !== "all") q = q.eq("payment_status", f.paymentStatus);
    if (f.fulfillmentStatus && f.fulfillmentStatus !== "all") q = q.eq("fulfillment_status", f.fulfillmentStatus);
    let rows = check(await q).map(toOrder);
    if (f.q) {
      const s = f.q.trim().toLowerCase().replace(/^gg-/, "");
      rows = rows.filter((o) =>
        [String(o.number), o.customer.fullName, o.customer.phone, o.customer.email, o.customer.city, o.payment?.transactionId, o.payment?.asmachta]
          .filter(Boolean).join(" ").toLowerCase().includes(s));
    }
    return rows;
  },
  async updateOrder(id, patch, by) {
    const extra: Row = {};
    if (patch.fulfillmentStatus) extra.fulfillment_status = patch.fulfillmentStatus;
    if (patch.paymentStatus) extra.payment_status = patch.paymentStatus;
    if (patch.trackingNumber !== undefined) extra.tracking_number = patch.trackingNumber;
    if (patch.internalNotes !== undefined) extra.internal_notes = patch.internalNotes;
    const msg = patch.fulfillmentStatus ? `סטטוס טיפול: ${fulfillmentLabel[patch.fulfillmentStatus]}` : patch.trackingNumber !== undefined ? `מספר משלוח עודכן: ${patch.trackingNumber || "—"}` : "עודכנו פרטים";
    return pushEvent(id, { type: "status", message: msg, by }, extra);
  },
  async addOrderNote(id, message, by) {
    return pushEvent(id, { type: "note", message, by });
  },
  async setInvoice(orderId, invoiceNumber, invoiceUrl) {
    const o = await getOrderRow(orderId);
    await pushEvent(orderId, { type: "invoice", message: `הופקה חשבונית ${invoiceNumber}`, by: "grow" }, { payment: { ...(o.payment ?? {}), invoiceNumber, invoiceUrl } });
  },
  async findOrderByProcessId(processId) {
    const r = check(await sb().from("orders").select("*").eq("payment->>processId", processId).maybeSingle());
    return r ? toOrder(r) : null;
  },
  async createLead(l) {
    return toLead(check(await sb().from("leads").insert({
      contact_name: l.contactName, organization: l.organization, phone: l.phone, email: l.email, quantity: l.quantity, model: l.model, notes: l.notes,
    }).select("*").single()));
  },
  async listLeads() {
    return check(await sb().from("leads").select("*").order("created_at", { ascending: false })).map(toLead);
  },
  async updateLead(id, patch) {
    const u: Row = {};
    if (patch.status) u.status = patch.status;
    if (patch.internalNotes !== undefined) u.internal_notes = patch.internalNotes;
    return toLead(check(await sb().from("leads").update(u).eq("id", id).select("*").single()));
  },
  async getSettings() {
    const r = check(await sb().from("settings").select("data").eq("id", true).maybeSingle()) as Row | null;
    return { ...defaultSettings(), ...(r?.data ?? {}) } as Settings;
  },
  async updateSettings(patch) {
    const cur = await this.getSettings();
    const data = { ...cur, ...patch };
    check(await sb().from("settings").upsert({ id: true, data }));
    return data;
  },
};
