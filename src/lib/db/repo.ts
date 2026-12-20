import type { Lead, NewOrderInput, Order, OrderFilter, PaymentInfo, Product, Settings } from "../types";

export class OutOfStockError extends Error {
  constructor(public productId: string, public available: number) {
    super(`OUT_OF_STOCK:${productId}:${available}`);
  }
}

export interface Repo {
  listProducts(opts?: { includeInactive?: boolean }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  updateProduct(id: string, patch: Partial<Omit<Product, "id">>): Promise<Product>;
  /** Adds (or subtracts) units of stock and logs it. */
  adjustStock(id: string, delta: number, reason: string): Promise<Product>;

  /** Atomically checks + reserves stock and creates a pending order. Prices come from the DB, never the client. */
  createPendingOrder(input: NewOrderInput, pricing: { shippingFee: number; reservationMinutes: number }): Promise<Order>;
  attachPayment(orderId: string, payment: PaymentInfo): Promise<void>;
  /** Idempotent: marks paid only once; if the reservation had already expired it re-takes stock. */
  markOrderPaid(orderId: string, payment: PaymentInfo): Promise<Order>;
  /** Returns reserved stock for a pending order and sets the given final status. */
  releaseOrder(orderId: string, status: "expired" | "cancelled" | "failed", by: string): Promise<Order>;
  releaseExpired(): Promise<number>;

  getOrder(id: string): Promise<Order | null>;
  listOrders(filter?: OrderFilter): Promise<Order[]>;
  updateOrder(id: string, patch: Partial<Pick<Order, "fulfillmentStatus" | "trackingNumber" | "internalNotes" | "paymentStatus">>, by: string): Promise<Order>;
  addOrderNote(id: string, message: string, by: string): Promise<Order>;
  setInvoice(orderId: string, invoiceNumber: string, invoiceUrl: string): Promise<void>;
  findOrderByProcessId(processId: string): Promise<Order | null>;

  createLead(lead: Omit<Lead, "id" | "createdAt" | "status" | "internalNotes">): Promise<Lead>;
  listLeads(): Promise<Lead[]>;
  updateLead(id: string, patch: Partial<Pick<Lead, "status" | "internalNotes">>): Promise<Lead>;

  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<Settings>;
}
