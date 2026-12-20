import type { Settings, ShippingMethod } from "./types";

export function shippingFor(units: number, method: ShippingMethod, s: Settings): number {
  if (method === "pickup") return 0;
  if (units >= s.freeShippingMinUnits) return 0;
  return s.shippingFee;
}
