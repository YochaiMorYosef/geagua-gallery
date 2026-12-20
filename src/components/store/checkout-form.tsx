"use client";
import Link from "next/link";
import { useState } from "react";
import { Lock } from "lucide-react";
import { money } from "@/lib/format";
import { shippingFor } from "@/lib/pricing";
import type { ShippingMethod } from "@/lib/types";
import { useCartTotals } from "./cart-drawer";
import { Artwork } from "./artwork";

export function CheckoutForm() {
  const { rows, units, subtotal, settings, stock } = useCartTotals();
  const [method, setMethod] = useState<ShippingMethod>("courier");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);

  const shipping = shippingFor(units, method, settings);
  const total = subtotal + shipping;
  const overStock = rows.find((r) => r.quantity > (stock[r.productId] ?? 0));

  if (rows.length === 0)
    return (
      <div className="mt-16 text-center">
        <p className="font-serif text-2xl">הסל ריק</p>
        <Link href="/#collection" className="mt-6 inline-flex h-11 items-center px-6 rounded-md bg-soil text-stone">לקולקציה</Link>
      </div>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTopError(null);
    if (!agree) return setTopError("יש לאשר את התקנון לפני המעבר לתשלום");
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: rows.map((r) => ({ productId: r.productId, quantity: r.quantity })),
        shippingMethod: method,
        customer: {
          fullName: f.fullName, phone: f.phone, email: f.email, city: f.city ?? "", street: f.street ?? "", houseNumber: f.houseNumber ?? "",
          apartment: f.apartment || undefined, zip: f.zip || undefined, notes: f.notes || undefined, dedication: f.dedication || undefined,
        },
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.paymentUrl) {
      window.location.href = j.paymentUrl;
      return;
    }
    setBusy(false);
    if (j.fieldErrors) {
      const fe: Record<string, string> = {};
      for (const [k, v] of Object.entries(j.fieldErrors)) fe[k.replace("customer.", "")] = v as string;
      setErrors(fe);
      setTopError("נא לתקן את השדות המסומנים");
    } else setTopError(j.message ?? "משהו השתבש. נסו שוב.");
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-start">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="font-serif text-2xl font-medium mb-4">פרטי המזמין</legend>
          <Field err={errors} name="fullName" label="שם מלא" autoComplete="name" required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field err={errors} name="phone" label="טלפון נייד" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required />
            <Field err={errors} name="email" label="אימייל (לשליחת החשבונית)" type="email" autoComplete="email" dir="ltr" required />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-serif text-2xl font-medium mb-4">אספקה</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {(["courier", ...(settings.pickupEnabled ? ["pickup"] : [])] as ShippingMethod[]).map((m) => (
              <label key={m} className={`cursor-pointer rounded-md border p-4 ${method === m ? "border-soil bg-white/50" : "border-soil/20"}`}>
                <input type="radio" name="ship" className="sr-only" checked={method === m} onChange={() => setMethod(m)} />
                <div className="font-medium">{m === "courier" ? "שליח עד הבית" : "איסוף עצמי"}</div>
                <div className="text-[14px] text-furrow/80 mt-1">
                  {m === "courier" ? (units >= settings.freeShippingMinUnits ? "ללא עלות" : `${money(settings.shippingFee)} • חינם מ-${settings.freeShippingMinUnits} יצירות`) : settings.pickupLabel}
                </div>
              </label>
            ))}
          </div>
          {method === "courier" && (
            <div className="mt-5 grid grid-cols-6 gap-4">
              <Field err={errors} name="city" label="עיר / יישוב" autoComplete="address-level2" className="col-span-6 sm:col-span-3" />
              <Field err={errors} name="street" label="רחוב" autoComplete="address-line1" className="col-span-6 sm:col-span-3" />
              <Field err={errors} name="houseNumber" label="מספר בית" inputMode="numeric" className="col-span-2" />
              <Field err={errors} name="apartment" label="דירה" className="col-span-2" />
              <Field err={errors} name="zip" label="מיקוד" inputMode="numeric" className="col-span-2" />
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-serif text-2xl font-medium mb-4">עוד משהו?</legend>
          <label className="block">
            <span className="block text-[14px] mb-1.5">הקדשה (לא חובה). נצרף כרטיס בכתב יד</span>
            <textarea name="dedication" rows={2} maxLength={200} className="field-input" />
          </label>
          <label className="block">
            <span className="block text-[14px] mb-1.5">הערות להזמנה</span>
            <textarea name="notes" rows={2} maxLength={500} className="field-input" />
          </label>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-28 rounded-md bg-stone-2 p-6 ring-1 ring-soil/10">
        <h2 className="font-serif text-2xl font-medium">ההזמנה שלך</h2>
        <ul className="mt-4 divide-y divide-soil/10">
          {rows.map((r) => (
            <li key={r.productId} className="py-3 flex items-center gap-3">
              <div className="w-12 shrink-0"><Artwork product={r.product} className="w-full" /></div>
              <div className="flex-1">
                <div>דגם {r.product.name} × {r.quantity}</div>
                {r.quantity > (stock[r.productId] ?? 0) && <div className="text-[13px] text-warn">נותרו {stock[r.productId] ?? 0} יחידות בלבד</div>}
              </div>
              <div className="tabular-nums">{money(r.quantity * r.product.price)}</div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 text-[15px]">
          <div className="flex justify-between"><dt>יצירות</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>משלוח</dt><dd className="tabular-nums">{shipping === 0 ? "ללא עלות" : money(shipping)}</dd></div>
          <div className="flex justify-between pt-3 border-t border-soil/15 text-xl font-semibold"><dt>סה״כ לתשלום</dt><dd className="tabular-nums">{money(total)}</dd></div>
        </dl>
        <p className="mt-2 text-[12.5px] text-furrow/70">המחירים כוללים מע״מ • אספקה עד {settings.leadTimeDays} ימי עסקים</p>

        <label className="mt-5 flex items-start gap-2 text-[14px]">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-[#2b1f17]" />
          <span>קראתי ואני מסכים/ה ל<a href="/terms" target="_blank" className="underline">תקנון ומדיניות הביטולים</a></span>
        </label>

        {topError && <p className="mt-4 text-[14px] text-warn" role="alert">{topError}</p>}
        <button disabled={busy || !!overStock} className="mt-5 w-full h-13 rounded-md bg-soil text-stone text-[17px] font-medium inline-flex items-center justify-center gap-2 hover:bg-furrow disabled:opacity-50">
          <Lock size={17} />
          {busy ? "פותח דף תשלום מאובטח…" : `מעבר לתשלום ${money(total)}`}
        </button>
        <p className="mt-3 text-center text-[12.5px] text-furrow/70">התשלום מתבצע בדף המאובטח של Grow. ניתן לשלם באשראי, Bit, Apple Pay ו-Google Pay.</p>
      </aside>
    </form>
  );
}

function Field({ name, label, className = "", err, ...p }: { name: string; label: string; className?: string; err: Record<string, string> } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[14px] mb-1.5">{label}</span>
      <input name={name} className="field-input" aria-invalid={!!err[name]} {...p} />
      {err[name] && <span className="block mt-1 text-[13px] text-warn">{err[name]}</span>}
    </label>
  );
}
