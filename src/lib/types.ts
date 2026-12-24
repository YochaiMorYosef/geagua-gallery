export type FrameTone = "bronze" | "silver";
export type BackingTone = "gold" | "tekhelet";

export interface Product {
  id: string; // slug, e.g. "rachamim"
  name: string; // "רחמים"
  verse: string;
  verseSource: string;
  description: string;
  sandOrigins: string[]; // e.g. ["ירושלים", "גוש קטיף", "כפר עזה"]
  dimensions: string; // "26×26 ס״מ"
  depth: string; // "3 ס״מ"
  frame: FrameTone;
  backing: BackingTone;
  price: number; // ILS incl. VAT, whole shekels
  stock: number; // units available to sell right now (reserved units already subtracted)
  active: boolean;
  sortOrder: number;
  imageUrl?: string | null; // real product photo; falls back to illustration
  updatedAt: string;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded" | "cancelled";
export type FulfillmentStatus = "new" | "in_production" | "ready" | "shipped" | "delivered" | "cancelled";
export type ShippingMethod = "courier" | "pickup";

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Customer {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  zip?: string;
  notes?: string;
  dedication?: string;
}

export interface PaymentInfo {
  provider: "mock" | "grow" | "morning";
  processId?: string;
  processToken?: string;
  transactionId?: string;
  transactionCode?: string;
  asmachta?: string;
  cardSuffix?: string;
  cardBrand?: string;
  paymentsNum?: number;
  paidAt?: string;
  invoiceNumber?: string;
  invoiceUrl?: string;
  raw?: unknown;
}

export interface OrderEvent {
  at: string;
  type: string; // "created" | "paid" | "status" | "note" | "expired" ...
  message: string;
  by?: string; // "system" | "admin" | "grow"
}

export interface Order {
  id: string; // uuid
  number: number; // human readable, e.g. 1001
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  items: OrderItem[];
  shippingMethod: ShippingMethod;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  reservedUntil: string | null; // stock held until this time while pending
  payment: PaymentInfo | null;
  trackingNumber?: string | null;
  internalNotes?: string | null;
  events: OrderEvent[];
}

export type LeadStatus = "new" | "contacted" | "quoted" | "won" | "lost";

export interface Lead {
  id: string;
  createdAt: string;
  contactName: string;
  organization: string;
  phone: string;
  email?: string;
  quantity: number;
  model: string;
  notes?: string;
  status: LeadStatus;
  internalNotes?: string | null;
}

export interface Settings {
  shippingFee: number; // courier fee under threshold
  freeShippingMinUnits: number; // 3
  pickupEnabled: boolean;
  pickupLabel: string;
  leadTimeDays: number; // business days
  reservationMinutes: number;
  whatsappNumber: string; // 9725XXXXXXXX
  contactEmail: string;
  announcement: string;
}

export interface OrderFilter {
  from?: string;
  to?: string;
  q?: string;
  paymentStatus?: PaymentStatus | "all";
  fulfillmentStatus?: FulfillmentStatus | "all";
}

export interface NewOrderInput {
  customer: Customer;
  items: { productId: string; quantity: number }[];
  shippingMethod: ShippingMethod;
}
