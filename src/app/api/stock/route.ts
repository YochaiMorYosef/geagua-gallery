import { NextResponse } from "next/server";
import { repo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await repo().listProducts();
  return NextResponse.json(
    { stock: Object.fromEntries(products.map((p) => [p.id, p.stock])), prices: Object.fromEntries(products.map((p) => [p.id, p.price])) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
