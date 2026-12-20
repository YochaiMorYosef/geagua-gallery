import { NextResponse } from "next/server";
import { repo } from "@/lib/db";
import { flattenGrowForm } from "@/lib/payments/grow";
import { verifyOrderSig } from "@/lib/payments/sign";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("o") ?? "";
  if (!verifyOrderSig(orderId, url.searchParams.get("s"))) return NextResponse.json({ error: "bad signature" }, { status: 403 });
  const ct = req.headers.get("content-type") || "";
  const raw = ct.includes("application/json") ? await req.json() : await req.formData();
  const first = Array.isArray(raw) ? raw[0] : raw;
  const d = flattenGrowForm(first);
  if (d.invoiceNumber) await repo().setInvoice(orderId, d.invoiceNumber, d.invoiceUrl || "");
  return NextResponse.json({ ok: true });
}
