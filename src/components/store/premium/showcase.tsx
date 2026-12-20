"use client";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Expand, Minus, Plus } from "lucide-react";
import { Lightbox } from "../lightbox";
import { useState } from "react";
import { money } from "@/lib/format";
import type { LocalizedProduct } from "@/lib/i18n/products";
import { useT } from "@/lib/i18n/client";
import { Artwork } from "../artwork";
import { useCart } from "../cart-store";
import { useCatalog } from "../catalog-context";

/** One artwork per "wall": spotlight, gentle 3D tilt that follows the pointer, details beside it. */
export function Showcase({ product: p, index }: { product: LocalizedProduct; index: number }) {
  const { t, locale } = useT();
  const { stock } = useCatalog();
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(false);
  const reduce = useReducedMotion();
  const available = stock[p.id] ?? p.stock;
  const inCart = lines.find((l) => l.productId === p.id)?.quantity ?? 0;
  const canAdd = available - inCart;
  const soldOut = available <= 0;
  const flip = index % 2 === 1;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 14 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);
  const glare = useTransform(glareX, (x) => `radial-gradient(circle at ${x} 20%, rgba(255,255,255,.45), transparent 45%)`);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <article id={`p-${p.id}`} className="relative scroll-mt-24 py-14 md:py-32 overflow-x-clip border-t border-gold/10 md:border-t-0 first-of-type:border-t-0">
      <div className={`mx-auto max-w-7xl px-6 grid md:grid-cols-2 gap-12 md:gap-20 items-center`}>
        <motion.div
          className={`relative hidden md:flex justify-center ${flip ? "md:order-2" : ""}`}
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.01 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="absolute -inset-10 spotlight" aria-hidden />
          <div
            className="relative w-full max-w-[460px] [perspective:1200px]"
            onPointerMove={onMove}
            onPointerLeave={() => { mx.set(0); my.set(0); }}
          >
            <motion.div style={reduce ? undefined : { rotateX: rx, rotateY: ry }} className="relative [transform-style:preserve-3d] cursor-zoom-in" onClick={() => p.imageUrl && setZoom(true)}>
              <Artwork product={p} className="w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.75)]" />
              {!reduce && (
                <motion.div
                  aria-hidden
                  className="absolute inset-0 pointer-events-none mix-blend-soft-light"
                  style={{ background: glare }}
                />
              )}
            </motion.div>
            <div className="mx-auto mt-6 h-5 w-3/4 rounded-[50%] bg-black/70 blur-xl" aria-hidden />
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.01 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="md:hidden relative shrink-0 w-28 group"
              aria-label={locale === "en" ? `Enlarge photo of ${p.name}` : `הגדלת התמונה של ${p.name}`}
            >
              <Artwork product={p} className="w-full drop-shadow-[0_14px_20px_rgba(0,0,0,.7)]" />
              <span className="absolute -bottom-2 -end-2 w-8 h-8 rounded-full bg-night/90 ring-1 ring-gold/50 grid place-items-center text-gold-2">
                <Expand size={14} />
              </span>
            </button>
            <div className="min-w-0">
              <p className="text-gold-2/70 text-[14px]">{t.product.model}</p>
              <h3 className={`font-display leading-none text-parchment ${locale === "en" ? "text-[2.3rem] md:text-[3.8rem]" : "text-[3rem] md:text-[5rem]"}`}>{p.name}</h3>
              <div className="md:hidden mt-3 text-[1.6rem] font-light tabular-nums text-parchment/90 leading-none">{money(p.price, locale)}</div>
            </div>
          </div>
          <div className="hairline w-32 my-7 md:my-8" />
          <blockquote dir="rtl" lang="he" className="font-serif text-[1.7rem] md:text-[2.1rem] leading-[1.55] text-gold-2 max-w-[24ch] ltr:text-left ltr:ml-0">״{p.verse}״</blockquote>
          {p.verseTranslation && <p className="mt-3 font-serif italic text-lg text-parchment/75 max-w-[36ch]">{p.verseTranslation}</p>}
          <cite className="block mt-3 not-italic text-[14px] text-parchment/50">{p.verseSource}</cite>

          <p className="mt-8 text-[16px] leading-8 text-parchment/70 font-light max-w-[50ch]">{p.description}</p>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-parchment/10 py-5 text-[14px] max-w-md">
            <div><dt className="text-parchment/45">{t.product.size}</dt><dd className="mt-1 text-parchment/90 tabular-nums">{p.dimensions}</dd></div>
            <div><dt className="text-parchment/45">{t.product.depth}</dt><dd className="mt-1 text-parchment/90 tabular-nums">{p.depth}</dd></div>
            <div><dt className="text-parchment/45">{t.product.sandFrom}</dt><dd className="mt-1 text-parchment/90">{p.sandOrigins.join(", ")}</dd></div>
          </dl>

          <div className="mt-8 flex items-end gap-6">
            <div>
              <div className="text-[2.4rem] font-light tabular-nums text-parchment leading-none">{money(p.price, locale)}</div>
              <div className="mt-1.5 text-[12.5px] text-parchment/45">{t.product.vat}</div>
            </div>
            <Stock available={available} />
          </div>

          <div className="mt-8 flex items-center gap-3 max-w-md">
            <div className="inline-flex items-center h-13 rounded-sm border border-parchment/20 text-parchment">
              <button aria-label={t.product.inc} className="w-11 h-full grid place-items-center disabled:opacity-25" disabled={soldOut || qty >= canAdd} onClick={() => setQty((q) => q + 1)}><Plus size={16} /></button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
              <button aria-label={t.product.dec} className="w-11 h-full grid place-items-center disabled:opacity-25" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}><Minus size={16} /></button>
            </div>
            <button
              disabled={soldOut || canAdd <= 0}
              onClick={() => {
                add(p.id, Math.min(qty, canAdd));
                setQty(1);
                setAdded(true);
                setTimeout(() => setAdded(false), 1800);
              }}
              className="btn-gold h-13 flex-1 rounded-sm font-medium text-[16px]"
            >
              {soldOut ? t.product.soldOut : canAdd <= 0 ? t.product.allInCart : added ? t.product.added : t.product.add}
            </button>
          </div>
        </motion.div>
      </div>
      <Lightbox src={p.imageUrl} alt={p.name} open={zoom} onClose={() => setZoom(false)} />
    </article>
  );
}

function Stock({ available }: { available: number }) {
  const { t } = useT();
  if (available <= 0) return <span className="text-[14px] text-[#e39a6d] pb-1">{t.product.stockOut}</span>;
  if (available <= 5)
    return (
      <span className="inline-flex items-center gap-2 text-[14px] text-[#e9b37f] pb-1">
        <span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-[#e9b37f] animate-ping opacity-60" /><span className="relative w-2 h-2 rounded-full bg-[#e9b37f]" /></span>
        {available === 1 ? t.product.stockOne : t.product.stockFew(available)}
      </span>
    );
  return <span className="inline-flex items-center gap-2 text-[14px] text-parchment/55 pb-1"><span className="w-1.5 h-1.5 rounded-full bg-gold" />{t.product.stockOk}</span>;
}
