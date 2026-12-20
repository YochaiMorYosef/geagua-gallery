import type { Product, Settings } from "@/lib/types";
import type { Locale } from "@/lib/i18n/dict";
import { localizeProduct } from "@/lib/i18n/products";
import { LocaleProvider } from "@/lib/i18n/client";
import { CatalogProvider } from "./catalog-context";
import { Header } from "./header";
import { ConceptSwitch } from "./concept-switch";
import type { Concept } from "@/lib/theme";
import { CartDrawer, MobileCartBar } from "./cart-drawer";

export function StoreShell({ products, settings, locale, concept = "gallery", children, minimal = false }: { products: Product[]; settings: Settings; locale: Locale; concept?: Concept; children: React.ReactNode; minimal?: boolean }) {
  const settingsL = locale === "en" ? { ...settings, announcement: "First numbered edition • Pre-order now", pickupLabel: "Self pickup from Moshav Shuva (by appointment)" } : settings;
  return (
    <LocaleProvider locale={locale}>
      <CatalogProvider products={products.map((p) => localizeProduct(p, locale))} settings={settingsL}>
        <Header announcement={settingsL.announcement} solid={minimal} />
        {children}
        <CartDrawer />
        {!minimal && <MobileCartBar />}
        {!minimal && <ConceptSwitch current={concept} />}
      </CatalogProvider>
    </LocaleProvider>
  );
}
