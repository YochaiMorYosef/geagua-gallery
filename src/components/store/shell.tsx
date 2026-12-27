import type { Product, Settings } from "@/lib/types";
import type { Locale } from "@/lib/i18n/dict";
import { localizeProduct } from "@/lib/i18n/products";
import { LocaleProvider } from "@/lib/i18n/client";
import { CatalogProvider } from "./catalog-context";
import { Header } from "./header";
import { ReviewDock } from "./review-dock";
import type { B2BLayout, BodyFontId, Concept, FontId, VerseFontId, Version } from "@/lib/theme";
import { CartDrawer, MobileCartBar } from "./cart-drawer";

export type ShellView = { version: Version; savedConcept: Concept; b2b: B2BLayout; fonts: { display: FontId; body: BodyFontId; verse: VerseFontId } };

export function StoreShell({ products, settings, locale, view, children, minimal = false, dock = true }: { products: Product[]; settings: Settings; locale: Locale; view?: ShellView; children: React.ReactNode; minimal?: boolean; dock?: boolean }) {
  const settingsL = locale === "en" ? { ...settings, announcement: "First numbered edition • Launch prices on pre-order", pickupLabel: "Self pickup from Moshav Shuva (by appointment)" } : settings;
  const after = view?.version === "after";
  return (
    <LocaleProvider locale={locale}>
      <CatalogProvider products={products.map((p) => localizeProduct(p, locale))} settings={settingsL}>
        <Header announcement={settingsL.announcement} solid={minimal || after} after={after} />
        {children}
        <CartDrawer />
        {!minimal && <MobileCartBar />}
        {!minimal && view && dock && <ReviewDock version={view.version} b2b={view.b2b} concept={view.savedConcept} font={view.fonts.display} verse={view.fonts.verse} />}
      </CatalogProvider>
    </LocaleProvider>
  );
}
