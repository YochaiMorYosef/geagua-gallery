"use client";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Artwork } from "./artwork";
import { useCart } from "./cart-store";
import { useCatalog } from "./catalog-context";

export function ProductRow({ product, index }: { product: Product; index: number }) {
  const { stock } = useCatalog();
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const available = stock[product.id] ?? product.stock;
  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const canAdd = available - inCart;
  const soldOut = available <= 0;
  const flip = index % 2 === 1;

  return (
    <article id={`p-${product.id}`} className="grid md:grid-cols-2 gap-8 md:gap-16 items-center py-14 md:py-20 border-t border-soil/10 first:border-t-0">
      <div className={`flex justify-center ${flip ? "md:order-2" : ""}`}>
        <div className="relative w-full max-w-[340px] p-6 md:p-8 bg-stone-2 rounded-sm">
          <Artwork product={product} className="w-full drop-shadow-[0_24px_30px_rgba(43,31,23,.35)]" />
        </div>
      </div>

      <div>
        <h3 className="font-serif text-4xl md:text-5xl font-bold">{product.name}</h3>
        <blockquote className="mt-5 verse text-2xl md:text-[1.75rem] text-furrow max-w-[26ch]">״{product.verse}״</blockquote>
        <cite className="block mt-2 not-italic text-[14px] text-furrow/75">{product.verseSource}</cite>

        <p className="mt-6 text-[15.5px] leading-7 text-soil/85 max-w-[52ch]">{product.description}</p>

        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-[14px]">
          <div><dt className="text-furrow/70 inline">מידות כולל מסגרת: </dt><dd className="inline tabular-nums">{product.dimensions}</dd></div>
          <div><dt className="text-furrow/70 inline">עומק: </dt><dd className="inline tabular-nums">{product.depth}</dd></div>
          <div><dt className="text-furrow/70 inline">חול מ: </dt><dd className="inline">{product.sandOrigins.join(", ")}</dd></div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div>
            <div className="text-3xl font-semibold tabular-nums">{money(product.price)}</div>
            <div className="text-[12.5px] text-furrow/70">כולל מע״מ</div>
          </div>
          <StockNote available={available} />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <div className="inline-flex items-center h-12 rounded-md border border-soil/25 bg-white/40">
            <button aria-label="הוספת יחידה" className="w-11 h-full grid place-items-center disabled:opacity-30" disabled={soldOut || qty >= canAdd} onClick={() => setQty((q) => q + 1)}>
              <Plus size={16} />
            </button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
            <button aria-label="הפחתת יחידה" className="w-11 h-full grid place-items-center disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
              <Minus size={16} />
            </button>
          </div>
          <button
            disabled={soldOut || canAdd <= 0}
            onClick={() => {
              add(product.id, Math.min(qty, canAdd));
              setQty(1);
            }}
            className="h-12 flex-1 sm:flex-none sm:px-10 rounded-md bg-soil text-stone font-medium hover:bg-furrow disabled:bg-soil/30 disabled:cursor-not-allowed"
          >
            {soldOut ? "אזל במלאי" : canAdd <= 0 ? "כל המלאי כבר בסל" : "הוספה לסל"}
          </button>
        </div>
      </div>
    </article>
  );
}

function StockNote({ available }: { available: number }) {
  if (available <= 0) return <span className="text-[14px] text-warn">אזל מהמהדורה הנוכחית</span>;
  if (available <= 5)
    return (
      <span className="inline-flex items-center gap-2 text-[14px] text-warn">
        <span className="w-2 h-2 rounded-full bg-warn" />
        {available === 1 ? "נותרה יחידה אחרונה במהדורה" : `נותרו ${available} יחידות במהדורה`}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-2 text-[14px] text-ok">
      <span className="w-2 h-2 rounded-full bg-ok" />
      במלאי להזמנה מוקדמת
    </span>
  );
}
