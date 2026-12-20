import type { Product, Settings } from "@/lib/types";
import { CatalogProvider } from "./catalog-context";
import { Header } from "./header";
import { CartDrawer, MobileCartBar } from "./cart-drawer";

export function StoreShell({ products, settings, children, minimal = false }: { products: Product[]; settings: Settings; children: React.ReactNode; minimal?: boolean }) {
  return (
    <CatalogProvider products={products} settings={settings}>
      <Header announcement={settings.announcement} solid={minimal} />
      {children}
      <CartDrawer />
      {!minimal && <MobileCartBar />}
    </CatalogProvider>
  );
}
