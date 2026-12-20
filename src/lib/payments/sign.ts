import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { env } from "../env";

export const signOrder = (orderId: string) => createHmac("sha256", env.webhookSecret()).update(orderId).digest("hex").slice(0, 32);
export const verifyOrderSig = (orderId: string, sig: string | null) => {
  if (!sig) return false;
  const a = Buffer.from(signOrder(orderId));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
};
