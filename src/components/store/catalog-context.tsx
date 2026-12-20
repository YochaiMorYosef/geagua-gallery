"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import type { LocalizedProduct } from "@/lib/i18n/products";

interface Catalog { products: LocalizedProduct[]; settings: Settings; stock: Record<string, number> }
const Ctx = createContext<Catalog | null>(null);

/** Holds the product list and refreshes live stock every 30s (and when the tab regains focus). */
export function CatalogProvider({ products, settings, children }: { products: LocalizedProduct[]; settings: Settings; children: React.ReactNode }) {
  const [stock, setStock] = useState<Record<string, number>>(() => Object.fromEntries(products.map((p) => [p.id, p.stock])));
  useEffect(() => {
    let alive = true;
    const refresh = () =>
      fetch("/api/stock", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => alive && setStock(d.stock))
        .catch(() => {});
    const t = setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      clearInterval(t);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return <Ctx.Provider value={{ products, settings, stock }}>{children}</Ctx.Provider>;
}

export const useCatalog = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("CatalogProvider missing");
  return c;
};
