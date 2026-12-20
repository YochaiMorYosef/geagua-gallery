"use client";
import { useHydrated } from "./use-hydrated";
import { Minus, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { money } from "@/lib/format";
import { useCart } from "./cart-store";
import { useCatalog } from "./catalog-context";
import { Artwork } from "./artwork";
import { useT } from "@/lib/i18n/client";

export function useCartTotals() {
  const { products, settings, stock } = useCatalog();
  const lines = useCart((s) => s.lines);
  const mounted = useHydrated();
  const rows = (mounted ? lines : [])
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.productId)! }))
    .filter((r) => r.product);
  const units = rows.reduce((s, r) => s + r.quantity, 0);
  const subtotal = rows.reduce((s, r) => s + r.quantity * r.product.price, 0);
  const freeShip = units >= settings.freeShippingMinUnits;
  return { rows, units, subtotal, freeShip, settings, stock };
}

export function CartDrawer() {
  const { t, locale } = useT();
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const { rows, units, subtotal, freeShip, settings, stock } = useCartTotals();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!open) return null;
  const missing = settings.freeShippingMinUnits - units;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.cart.title}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-[fade-in_.2s_ease-out]" onClick={() => setOpen(false)} />
      <aside className="absolute left-0 top-0 h-full w-full sm:w-[440px] bg-night-2 text-parchment shadow-2xl border-r border-gold/20 flex flex-col animate-[drawer-in_.28s_cubic-bezier(.2,.8,.2,1)]">
        <div className="flex items-center justify-between px-5 h-16 border-b border-parchment/10">
          <h2 className="font-display text-3xl gold-text">{t.cart.title}</h2>
          <button onClick={() => setOpen(false)} aria-label={t.cart.close} className="w-10 h-10 grid place-items-center rounded-full hover:bg-parchment/5">
            <X size={20} />
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="flex-1 grid place-items-center text-center px-8">
            <div>
              <p className="font-display text-3xl">{t.cart.empty}</p>
              <p className="mt-2 text-parchment/60 text-[15px]">{t.cart.emptySub}</p>
              <button onClick={() => setOpen(false)} className="btn-gold mt-6 h-11 px-6 rounded-sm">{t.cart.toCollection}</button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto divide-y divide-parchment/10 px-5">
              {rows.map((r) => {
                const max = stock[r.productId] ?? r.product.stock;
                return (
                  <li key={r.productId} className="py-4 flex gap-4">
                    <div className="w-20 shrink-0"><Artwork product={r.product} className="w-full" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <div className="font-serif text-lg font-medium">{t.cart.model(r.product.name)}</div>
                        <button onClick={() => remove(r.productId)} aria-label={t.cart.remove(r.product.name)} className="text-parchment/45 hover:text-warn"><Trash2 size={17} /></button>
                      </div>
                      <div className="text-[13px] text-parchment/50">{r.product.dimensions}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center h-9 rounded border border-parchment/20">
                          <button aria-label={t.product.inc} className="w-9 h-full grid place-items-center disabled:opacity-30" disabled={r.quantity >= max} onClick={() => setQty(r.productId, r.quantity + 1)}><Plus size={14} /></button>
                          <span className="w-7 text-center tabular-nums text-[15px]">{r.quantity}</span>
                          <button aria-label={t.product.dec} className="w-9 h-full grid place-items-center" onClick={() => setQty(r.productId, r.quantity - 1)}><Minus size={14} /></button>
                        </div>
                        <div className="tabular-nums font-medium">{money(r.quantity * r.product.price, locale)}</div>
                      </div>
                      {r.quantity > max && <p className="mt-1 text-[13px] text-warn">{t.cart.onlyLeft(max)}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-gold/15 p-5 space-y-3 bg-night">
              <div className="text-[14px]">
                {freeShip ? (
                  <span className="text-gold-2">{t.cart.freeShip}</span>
                ) : (
                  <span className="text-parchment/70">{t.cart.more(missing)}</span>
                )}
                <div className="mt-2 h-1.5 rounded-full bg-parchment/10 overflow-hidden">
                  <div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${Math.min(100, (units / settings.freeShippingMinUnits) * 100)}%` }} />
                </div>
              </div>
              <div className="flex justify-between text-lg">
                <span>{t.cart.subtotal}</span>
                <span className="font-semibold tabular-nums">{money(subtotal, locale)}</span>
              </div>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="btn-gold flex h-13 items-center justify-center rounded-sm text-[17px] font-medium"
              >
                {t.cart.checkout}
              </Link>
              <p className="text-center text-[12.5px] text-parchment/50">{t.cart.lead(settings.leadTimeDays)}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/** Mobile-only bar that keeps the cart one tap away. */
export function MobileCartBar() {
  const { t, locale } = useT();
  const setOpen = useCart((s) => s.setOpen);
  const { units, subtotal } = useCartTotals();
  if (units === 0) return null;
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] bg-night/95 backdrop-blur border-t border-gold/20">
      <button onClick={() => setOpen(true)} className="btn-gold w-full h-12 rounded-sm flex items-center justify-between px-5">
        <span>{t.cart.bar(units)}</span>
        <span className="tabular-nums font-semibold">{money(subtotal, locale)}</span>
      </button>
    </div>
  );
}
