"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkCredentials, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/db";
import type { FulfillmentStatus, LeadStatus } from "@/lib/types";

// naive in-memory throttle against password guessing (per server instance)
const attempts = new Map<string, { n: number; until: number }>();

export async function loginAction(_: unknown, fd: FormData) {
  const user = String(fd.get("username") || "");
  const pass = String(fd.get("password") || "");
  const a = attempts.get(user) ?? { n: 0, until: 0 };
  if (a.until > Date.now()) return { error: "יותר מדי ניסיונות. נסו שוב בעוד כמה דקות." };
  if (!checkCredentials(user, pass)) {
    a.n++;
    if (a.n >= 5) { a.until = Date.now() + 5 * 60_000; a.n = 0; }
    attempts.set(user, a);
    return { error: "שם משתמש או סיסמה שגויים" };
  }
  attempts.delete(user);
  await createSession(user);
  const next = String(fd.get("next") || "/admin");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function updateOrderAction(fd: FormData) {
  const who = await requireAdmin();
  const id = String(fd.get("id"));
  const patch: Record<string, unknown> = {};
  if (fd.has("fulfillmentStatus")) patch.fulfillmentStatus = fd.get("fulfillmentStatus") as FulfillmentStatus;
  if (fd.has("trackingNumber")) patch.trackingNumber = String(fd.get("trackingNumber") || "").trim() || null;
  if (fd.has("internalNotes")) patch.internalNotes = String(fd.get("internalNotes") || "").trim() || null;
  await repo().updateOrder(id, patch, who);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}

export async function addNoteAction(fd: FormData) {
  const who = await requireAdmin();
  const id = String(fd.get("id"));
  const msg = String(fd.get("message") || "").trim();
  if (msg) await repo().addOrderNote(id, msg, who);
  revalidatePath(`/admin/orders/${id}`);
}

export async function cancelOrderAction(fd: FormData) {
  const who = await requireAdmin();
  const id = String(fd.get("id"));
  const restock = fd.get("restock") === "on";
  const r = repo();
  const o = await r.getOrder(id);
  if (!o) return;
  await r.releaseOrder(id, "cancelled", who);
  if (o.paymentStatus === "paid" && restock) for (const it of o.items) await r.adjustStock(it.productId, it.quantity, `cancel GG-${o.number}`);
  await r.addOrderNote(id, o.paymentStatus === "paid" ? "שימו לב: זיכוי הכסף מתבצע בממשק מורנינג" : "ההזמנה בוטלה לפני תשלום", "system");
  revalidatePath(`/admin/orders/${id}`);
}

const productSchema = z.object({
  id: z.string(),
  price: z.coerce.number().int().min(0).max(100000),
  stock: z.coerce.number().int().min(0).max(100000),
  active: z.boolean(),
  name: z.string().trim().min(1),
  verse: z.string().trim(),
  verseSource: z.string().trim(),
  description: z.string().trim(),
  imageUrl: z.string().trim().url().or(z.literal("")),
});

export async function updateProductAction(_: unknown, fd: FormData) {
  await requireAdmin();
  const parsed = productSchema.safeParse({ ...Object.fromEntries(fd), active: fd.get("active") === "on" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ערך לא תקין", ok: false };
  const { id, imageUrl, ...rest } = parsed.data;
  await repo().updateProduct(id, { ...rest, imageUrl: imageUrl || null });
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true, error: null };
}

export async function adjustStockAction(fd: FormData) {
  const who = await requireAdmin();
  const id = String(fd.get("id"));
  const delta = Number(fd.get("delta"));
  if (Number.isInteger(delta) && delta !== 0) await repo().adjustStock(id, delta, `manual by ${who}`);
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

export async function updateLeadAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  await repo().updateLead(id, {
    status: fd.get("status") as LeadStatus,
    internalNotes: String(fd.get("internalNotes") || "") || null,
  });
  revalidatePath("/admin/leads");
}

const settingsSchema = z.object({
  shippingFee: z.coerce.number().int().min(0),
  freeShippingMinUnits: z.coerce.number().int().min(1),
  pickupEnabled: z.boolean(),
  pickupLabel: z.string().trim(),
  leadTimeDays: z.coerce.number().int().min(1),
  reservationMinutes: z.coerce.number().int().min(5).max(240),
  whatsappNumber: z.string().trim().regex(/^\d{9,15}$/, "מספר וואטסאפ בפורמט בינלאומי, ספרות בלבד (9725…)"),
  contactEmail: z.string().trim().email(),
  announcement: z.string().trim().max(140),
});

export async function updateSettingsAction(_: unknown, fd: FormData) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse({ ...Object.fromEntries(fd), pickupEnabled: fd.get("pickupEnabled") === "on" });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "ערך לא תקין" };
  await repo().updateSettings(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true, error: null };
}
