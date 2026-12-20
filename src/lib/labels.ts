import type { FulfillmentStatus, LeadStatus, PaymentStatus } from "./types";

export const paymentLabel: Record<PaymentStatus, string> = {
  pending: "ממתין לתשלום",
  paid: "שולם",
  failed: "נכשל",
  expired: "פג תוקף",
  refunded: "זוכה",
  cancelled: "בוטל",
};

export const fulfillmentLabel: Record<FulfillmentStatus, string> = {
  new: "חדשה",
  in_production: "בהכנה",
  ready: "מוכנה למשלוח",
  shipped: "נשלחה",
  delivered: "נמסרה",
  cancelled: "בוטלה",
};

export const leadLabel: Record<LeadStatus, string> = {
  new: "חדש",
  contacted: "נוצר קשר",
  quoted: "נשלחה הצעה",
  won: "נסגר",
  lost: "לא רלוונטי",
};
