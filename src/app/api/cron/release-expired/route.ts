import { NextResponse } from "next/server";
import { repo } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Vercel Cron (see vercel.json). Reservations are also released lazily on every read. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const released = await repo().releaseExpired();
  return NextResponse.json({ released });
}
