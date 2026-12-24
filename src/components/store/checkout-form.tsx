"use client";
import Link from "next/link";
import { useState } from "react";
import { Lock, Expand, Plus, Minus } from "lucide-react";
import { money } from "@/lib/format";
import { shippingFor } from "@/lib/pricing";
import type { ShippingMethod } from "@/lib/types";
import { useCartTotals } from "./cart-drawer";
import { useCart } from "./cart-store";
import { useCatalog } from "./catalog-context";
import { Artwork } from "./artwork";
import { Lightbox } from "./lightbox";
import { useT } from "@/lib/i18n/client";

export function CheckoutForm() {
  const { t, locale } = useT();
  const m = (n: number) => money(n, locale);
  const { rows, units, subtotal, settings, stock } = useCartTotals();
  const [method, setMethod] = useState<ShippingMethod>("courier");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);
  const { products } = useCatalog();
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const setQty = useCart((s) => s.setQty);
  const addHere = (id: string) => { add(id); setOpen(false); };
  const others = products.filter((p) => p.active !== false && !rows.some((r) => r.productId === p.id));
  const [zoom, setZoom] = useState<{ src?: string | null; alt: string } | null>(null);

  const shipping = shippingFor(units, method, settings);
  const total = subtotal + shipping;
  const overStock = rows.find((r) => r.quantity > (stock[r.productId] ?? 0));

  if (rows.length === 0)
    return (
      <div className="mt-16 text-center">
        <p className="text-[1.6rem] font-semibold">{t.checkout.empty}</p>
        <Link href="/#collection" className="mt-6 inline-flex h-11 items-center px-6 rounded-md bg-soil text-stone">{t.cart.toCollection}</Link>
      </div>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTopError(null);
    if (!agree) return setTopError(t.checkout.mustAgree);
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
    setErrors({});
    if (j.fieldErrors) {
      const fe: Record<string, string> = {};
      for (const [k, v] of Object.entries(j.fieldErrors)) { const f = k.replace("customer.", ""); fe[f] = t.checkout.errors[f] ?? (v as string); }
      setErrors(fe);
      setTopError(t.checkout.fix);
    } else if (j.error === "OUT_OF_STOCK") {
      const name = rows.find((r) => r.productId === j.productId)?.product.name ?? "";
      setTopError(t.checkout.outOfStock(name, j.available));
    } else setTopError(locale === "he" ? j.message ?? t.checkout.generic : t.checkout.generic);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-start">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="text-[1.6rem] font-semibold leading-tight mb-4">{t.checkout.details}</legend>
          <Field err={errors} name="fullName" label={t.checkout.fullName} autoComplete="name" required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field err={errors} name="phone" label={t.checkout.phone} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required />
            <Field err={errors} name="email" label={t.checkout.email} type="email" autoComplete="email" dir="ltr" required />
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-[1.6rem] font-semibold leading-tight mb-4">{t.checkout.delivery}</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {(["courier", ...(settings.pickupEnabled ? ["pickup"] : [])] as ShippingMethod[]).map((opt) => (
              <label key={opt} className={`cursor-pointer rounded-md border p-4 ${method === opt ? "border-soil bg-white/50" : "border-soil/20"}`}>
                <input type="radio" name="ship" className="sr-only" checked={method === opt} onChange={() => setMethod(opt)} />
                <div className="font-medium">{opt === "courier" ? t.checkout.courier : t.checkout.pickup}</div>
                <div className="text-[14px] text-furrow/80 mt-1">
                  {opt === "courier" ? (units >= settings.freeShippingMinUnits ? t.checkout.free : t.checkout.freeFrom(m(settings.shippingFee), settings.freeShippingMinUnits)) : settings.pickupLabel}
                </div>
              </label>
            ))}
          </div>
          {method === "courier" && (
            <div className="mt-5 grid grid-cols-6 gap-4">
              <Field err={errors} name="city" label={t.checkout.city} autoComplete="address-level2" className="col-span-6 sm:col-span-3" />
              <Field err={errors} name="street" label={t.checkout.street} autoComplete="address-line1" className="col-span-6 sm:col-span-3" />
              <Field err={errors} name="houseNumber" label={t.checkout.house} inputMode="numeric" className="col-span-2" />
              <Field err={errors} name="apartment" label={t.checkout.apt} className="col-span-2" />
              <Field err={errors} name="zip" label={t.checkout.zip} inputMode="numeric" className="col-span-2" />
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-[1.6rem] font-semibold leading-tight mb-4">{t.checkout.more}</legend>
          <label className="block">
            <span className="block text-[14px] mb-1.5">{t.checkout.dedication}</span>
            <textarea name="dedication" rows={2} maxLength={200} className="field-input" />
          </label>
          <label className="block">
            <span className="block text-[14px] mb-1.5">{t.checkout.notes}</span>
            <textarea name="notes" rows={2} maxLength={500} className="field-input" />
          </label>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-28 space-y-4">
      <div className="rounded-md bg-stone-2 p-6 ring-1 ring-soil/10">
        <h2 className="text-[1.6rem] font-semibold leading-tight">{t.checkout.summary}</h2>
        <ul className="mt-4 divide-y divide-soil/10">
          {rows.map((r) => (
            <li key={r.productId} className="py-3 flex items-center gap-3">
              <button type="button" onClick={() => setZoom({ src: r.product.imageUrl, alt: r.product.name })} aria-label={locale === "en" ? `View ${r.product.name}` : `הצגת ${r.product.name} בגדול`} className="group relative w-16 shrink-0 cursor-zoom-in rounded-sm focus-visible:outline-2 focus-visible:outline-gold">
                <Artwork product={r.product} className="w-full" />
                <span className="absolute inset-0 grid place-items-center bg-soil/0 group-hover:bg-soil/35 transition-colors"><Expand className="w-4 h-4 text-stone opacity-0 group-hover:opacity-100 transition-opacity" /></span>
              </button>
              <div className="flex-1">
                <div>{t.cart.model(r.product.name)}</div>
                <div className="mt-1 inline-flex items-center rounded-sm ring-1 ring-soil/20">
                  <button type="button" onClick={() => setQty(r.productId, r.quantity - 1)} aria-label={locale === "en" ? "Decrease" : "הפחתה"} className="w-8 h-8 grid place-items-center hover:bg-soil/5"><Minus className="w-3.5 h-3.5" /></button>
                  <span className="w-7 text-center tabular-nums text-[15px]">{r.quantity}</span>
                  <button type="button" disabled={r.quantity >= (stock[r.productId] ?? 0)} onClick={() => setQty(r.productId, r.quantity + 1)} aria-label={locale === "en" ? "Increase" : "הוספה"} className="w-8 h-8 grid place-items-center hover:bg-soil/5 disabled:opacity-30"><Plus className="w-3.5 h-3.5" /></button>
                </div>
                {r.quantity > (stock[r.productId] ?? 0) && <div className="text-[13px] text-warn">{t.checkout.left(stock[r.productId] ?? 0)}</div>}
              </div>
              <div className="tabular-nums">{m(r.quantity * r.product.price)}</div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 text-[15px]">
          <div className="flex justify-between"><dt>{t.checkout.items}</dt><dd className="tabular-nums">{m(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t.checkout.shipping}</dt><dd className="tabular-nums">{shipping === 0 ? t.checkout.free : m(shipping)}</dd></div>
          <div className="flex justify-between pt-3 border-t border-soil/15 text-xl font-semibold"><dt>{t.checkout.total}</dt><dd className="tabular-nums">{m(total)}</dd></div>
        </dl>
        <p className="mt-2 text-[12.5px] text-furrow/70">{t.checkout.vatNote(settings.leadTimeDays)}</p>

        <label className="mt-5 flex items-start gap-2 text-[14px]">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-[#2b1f17]" />
          <span>{t.checkout.agree1}<a href="/terms" target="_blank" className="underline">{t.checkout.agree2}</a></span>
        </label>

        {topError && <p className="mt-4 text-[14px] text-warn" role="alert">{topError}</p>}
        <button disabled={busy || !!overStock} className="mt-5 w-full h-13 rounded-md bg-soil text-stone text-[17px] font-medium inline-flex items-center justify-center gap-2 hover:bg-furrow disabled:opacity-50">
          <Lock size={17} />
          {busy ? t.checkout.opening : t.checkout.pay(m(total))}
        </button>
        <p className="mt-3 text-center text-[12.5px] text-furrow/70">{t.checkout.payNote}</p>
      </div>
        {others.length > 0 && (
          <div className="rounded-md border border-dashed border-soil/25 p-5">
            <div className="text-lg font-semibold">{locale === "en" ? "Want to add another piece?" : "רוצים להוסיף עוד יצירה?"}</div>
            <p className="text-[13.5px] text-soil/60">{locale === "en" ? "Not in your order yet. Free delivery from 3 pieces." : "עדיין לא בהזמנה. משלוח חינם מ-3 יצירות."}</p>
            <ul className="mt-3 space-y-2">
              {others.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <button type="button" onClick={() => setZoom({ src: p.imageUrl, alt: p.name })} aria-label={locale === "en" ? `View ${p.name}` : `הצגת ${p.name} בגדול`} className="w-11 shrink-0 cursor-zoom-in rounded-sm"><Artwork product={p} className="w-full" /></button>
                  <div className="flex-1 text-[15px]">{t.cart.model(p.name)} <span className="text-soil/60 tabular-nums">· {m(p.price)}</span></div>
                  {(stock[p.id] ?? 0) > 0
                    ? <button type="button" onClick={() => addHere(p.id)} className="h-8 px-3 rounded-sm ring-1 ring-soil/25 text-[14px] inline-flex items-center gap-1 hover:bg-soil hover:text-stone transition-colors"><Plus className="w-3.5 h-3.5" />{locale === "en" ? "Add" : "הוספה"}</button>
                    : <span className="text-[13px] text-soil/50">{locale === "en" ? "Sold out" : "אזל"}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
      <Lightbox src={zoom?.src} alt={zoom?.alt ?? ""} open={!!zoom} onClose={() => setZoom(null)} />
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
