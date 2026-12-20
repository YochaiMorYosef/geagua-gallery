import "server-only";
import { fulfillmentLabel } from "../labels";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Repo } from "./repo";
import { OutOfStockError } from "./repo";
import { defaultSettings, seedProducts } from "../seed";
import type { Lead, Order, OrderFilter, Product, Settings } from "../types";
import { generateDemoHistory } from "./demo-history";

interface DB {
  products: Product[];
  orders: Order[];
  leads: Lead[];
  settings: Settings;
  nextOrderNumber: number;
}

// Local dev: ./.data ; serverless (read-only FS) falls back to /tmp, which is ephemeral — mock mode only.
const DIR = process.env.MOCK_DATA_DIR || (process.env.VERCEL ? "/tmp/geagua" : path.join(process.cwd(), ".data"));
const FILE = path.join(DIR, "db.json");

let chain: Promise<unknown> = Promise.resolve();
/** Serialize all access so reservations are atomic within the process. */
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

async function load(): Promise<DB> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
  } catch {
    const products = seedProducts();
    const history = process.env.MOCK_DEMO_HISTORY === "0" ? { orders: [], leads: [], next: 1001 } : generateDemoHistory(products);
    const db: DB = { products, orders: history.orders, leads: history.leads, settings: defaultSettings(), nextOrderNumber: history.next };
    await save(db);
    return db;
  }
}
async function save(db: DB) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = FILE + "." + process.pid + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}
const tx = <T>(fn: (db: DB) => T | Promise<T>) =>
  locked(async () => {
    const db = await load();
    const out = await fn(db);
    await save(db);
    return out;
  });
const read = <T>(fn: (db: DB) => T) => locked(async () => fn(await load()));

const nowIso = () => new Date().toISOString();
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

function mustOrder(db: DB, id: string) {
  const o = db.orders.find((x) => x.id === id);
  if (!o) throw new Error("ORDER_NOT_FOUND");
  return o;
}

function restock(db: DB, o: Order) {
  for (const it of o.items) {
    const p = db.products.find((x) => x.id === it.productId);
    if (p) p.stock += it.quantity;
  }
}

function matches(o: Order, f: OrderFilter) {
  if (f.from && o.createdAt < f.from) return false;
  if (f.to && o.createdAt > f.to) return false;
  if (f.paymentStatus && f.paymentStatus !== "all" && o.paymentStatus !== f.paymentStatus) return false;
  if (f.fulfillmentStatus && f.fulfillmentStatus !== "all" && o.fulfillmentStatus !== f.fulfillmentStatus) return false;
  if (f.q) {
    const q = f.q.trim().toLowerCase();
    const hay = [String(o.number), o.customer.fullName, o.customer.phone, o.customer.email, o.customer.city, o.payment?.transactionId, o.payment?.asmachta]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!hay.includes(q.replace(/^gg-/, ""))) return false;
  }
  return true;
}

function expireDue(db: DB): number {
  const now = nowIso();
  let n = 0;
  for (const o of db.orders) {
    if (o.paymentStatus === "pending" && o.reservedUntil && o.reservedUntil < now) {
      restock(db, o);
      o.paymentStatus = "expired";
      o.reservedUntil = null;
      o.updatedAt = now;
      o.events.push({ at: now, type: "expired", message: "פג זמן התשלום, המלאי שוחרר", by: "system" });
      n++;
    }
  }
  return n;
}

export const mockRepo: Repo = {
  listProducts: (opts) =>
    tx((db) => {
      expireDue(db);
      return clone(db.products.filter((p) => opts?.includeInactive || p.active).sort((a, b) => a.sortOrder - b.sortOrder));
    }),
  getProduct: (id) => read((db) => clone(db.products.find((p) => p.id === id) ?? null)),
  updateProduct: (id, patch) =>
    tx((db) => {
      const p = db.products.find((x) => x.id === id);
      if (!p) throw new Error("PRODUCT_NOT_FOUND");
      Object.assign(p, patch, { updatedAt: nowIso() });
      if (p.stock < 0) p.stock = 0;
      return clone(p);
    }),
  adjustStock: (id, delta) =>
    tx((db) => {
      const p = db.products.find((x) => x.id === id);
      if (!p) throw new Error("PRODUCT_NOT_FOUND");
      p.stock = Math.max(0, p.stock + delta);
      p.updatedAt = nowIso();
      return clone(p);
    }),

  createPendingOrder: (input, pricing) =>
    tx((db) => {
      expireDue(db);
      const items = input.items.map((it) => {
        const p = db.products.find((x) => x.id === it.productId && x.active);
        if (!p) throw new OutOfStockError(it.productId, 0);
        if (p.stock < it.quantity) throw new OutOfStockError(p.id, p.stock);
        return { p, qty: it.quantity };
      });
      for (const { p, qty } of items) p.stock -= qty;
      const subtotal = items.reduce((s, { p, qty }) => s + p.price * qty, 0);
      const now = nowIso();
      const order: Order = {
        id: randomUUID(),
        number: db.nextOrderNumber++,
        createdAt: now,
        updatedAt: now,
        customer: input.customer,
        items: items.map(({ p, qty }) => ({ productId: p.id, name: p.name, unitPrice: p.price, quantity: qty })),
        shippingMethod: input.shippingMethod,
        subtotal,
        shippingFee: pricing.shippingFee,
        total: subtotal + pricing.shippingFee,
        paymentStatus: "pending",
        fulfillmentStatus: "new",
        reservedUntil: new Date(Date.now() + pricing.reservationMinutes * 60_000).toISOString(),
        payment: null,
        trackingNumber: null,
        internalNotes: null,
        events: [{ at: now, type: "created", message: "הזמנה נוצרה, המלאי שוריין עד לתשלום", by: "system" }],
      };
      db.orders.push(order);
      return clone(order);
    }),
  attachPayment: (orderId, payment) =>
    tx((db) => {
      const o = mustOrder(db, orderId);
      o.payment = { ...o.payment, ...payment };
      o.updatedAt = nowIso();
    }),
  markOrderPaid: (orderId, payment) =>
    tx((db) => {
      const o = mustOrder(db, orderId);
      if (o.paymentStatus === "paid") return clone(o);
      const now = nowIso();
      if (o.paymentStatus !== "pending") {
        // Paid after the hold expired: take the stock again (may go to 0, never below — admin is alerted).
        for (const it of o.items) {
          const p = db.products.find((x) => x.id === it.productId);
          if (p) p.stock = Math.max(0, p.stock - it.quantity);
        }
        o.events.push({ at: now, type: "note", message: "התשלום התקבל אחרי שפג השריון. המלאי נלקח מחדש, יש לוודא זמינות", by: "system" });
      }
      o.paymentStatus = "paid";
      o.reservedUntil = null;
      o.payment = { ...o.payment, ...payment, paidAt: now };
      o.updatedAt = now;
      o.events.push({ at: now, type: "paid", message: `התשלום אושר${payment.asmachta ? ` (אסמכתא ${payment.asmachta})` : ""}`, by: payment.provider });
      return clone(o);
    }),
  releaseOrder: (orderId, status, by) =>
    tx((db) => {
      const o = mustOrder(db, orderId);
      if (o.paymentStatus === "pending") restock(db, o);
      if (o.paymentStatus === "pending" || status === "cancelled") {
        const now = nowIso();
        o.paymentStatus = o.paymentStatus === "paid" ? "paid" : status;
        if (status === "cancelled") o.fulfillmentStatus = "cancelled";
        o.reservedUntil = null;
        o.updatedAt = now;
        o.events.push({ at: now, type: status, message: status === "cancelled" ? "ההזמנה בוטלה" : "התשלום לא הושלם, המלאי שוחרר", by });
      }
      return clone(o);
    }),
  releaseExpired: () => tx((db) => expireDue(db)),

  getOrder: (id) => read((db) => clone(db.orders.find((o) => o.id === id) ?? null)),
  listOrders: (filter = {}) =>
    tx((db) => {
      expireDue(db);
      return clone(db.orders.filter((o) => matches(o, filter)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    }),
  updateOrder: (id, patch, by) =>
    tx((db) => {
      const o = mustOrder(db, id);
      const now = nowIso();
      if (patch.fulfillmentStatus && patch.fulfillmentStatus !== o.fulfillmentStatus)
        o.events.push({ at: now, type: "status", message: `סטטוס טיפול: ${fulfillmentLabel[patch.fulfillmentStatus]}`, by });
      if (patch.trackingNumber !== undefined && patch.trackingNumber !== o.trackingNumber)
        o.events.push({ at: now, type: "status", message: `מספר משלוח עודכן: ${patch.trackingNumber || "—"}`, by });
      Object.assign(o, patch, { updatedAt: now });
      return clone(o);
    }),
  addOrderNote: (id, message, by) =>
    tx((db) => {
      const o = mustOrder(db, id);
      o.events.push({ at: nowIso(), type: "note", message, by });
      return clone(o);
    }),
  setInvoice: (orderId, invoiceNumber, invoiceUrl) =>
    tx((db) => {
      const o = mustOrder(db, orderId);
      o.payment = { ...(o.payment ?? { provider: "grow" }), invoiceNumber, invoiceUrl };
      o.events.push({ at: nowIso(), type: "invoice", message: `הופקה חשבונית ${invoiceNumber}`, by: "grow" });
    }),
  findOrderByProcessId: (processId) => read((db) => clone(db.orders.find((o) => o.payment?.processId === processId) ?? null)),

  createLead: (lead) =>
    tx((db) => {
      const l: Lead = { ...lead, id: randomUUID(), createdAt: nowIso(), status: "new", internalNotes: null };
      db.leads.push(l);
      return clone(l);
    }),
  listLeads: () => read((db) => clone([...db.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))),
  updateLead: (id, patch) =>
    tx((db) => {
      const l = db.leads.find((x) => x.id === id);
      if (!l) throw new Error("LEAD_NOT_FOUND");
      Object.assign(l, patch);
      return clone(l);
    }),

  getSettings: () => read((db) => clone(db.settings)),
  updateSettings: (patch) =>
    tx((db) => {
      db.settings = { ...db.settings, ...patch };
      return clone(db.settings);
    }),
};
