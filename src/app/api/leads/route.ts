import { NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/db";

const schema = z.object({
  contactName: z.string().trim().min(2, "נא למלא שם איש קשר").max(80),
  organization: z.string().trim().min(2, "נא למלא שם היחידה / הגוף").max(120),
  phone: z.string().trim().regex(/^0\d{1,2}-?\d{3}-?\d{4}$/, "מספר טלפון לא תקין"),
  email: z.string().trim().email().optional().or(z.literal("")),
  quantity: z.coerce.number().int().min(1, "נא למלא כמות").max(10000),
  model: z.enum(["געגוע", "רחמים", "מקדש", "הלב", "התקווה", "משולב"]),
  notes: z.string().trim().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return NextResponse.json({ error: "VALIDATION", fieldErrors }, { status: 400 });
  }
  const { website: _hp, ...lead } = parsed.data; // eslint-disable-line @typescript-eslint/no-unused-vars
  await repo().createLead({ ...lead, email: lead.email || undefined });
  return NextResponse.json({ ok: true });
}
