import type { Metadata } from "next";
import { repo } from "@/lib/db";
import { getLocale, getView } from "@/lib/i18n/server";
import { localizeProduct } from "@/lib/i18n/products";
import { StoreShell } from "@/components/store/shell";
import { Footer, WhatsAppFab } from "@/components/store/sections";
import { VideoFeature } from "@/components/store/premium/sections";
import { B2BBlock, CollectionHead, ContactBlock, FaqBlock, OpeningText, ProductStack, SandStage, StoryFull } from "@/components/store/after/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Jerusalem (opening), Gush Katif (collection + story), Kfar Aza (corporate, Q&A, contact). */
const SANDS = ["/textures/dust.webp", "/textures/shore.webp", "/textures/furrow.webp"];

/**
 * Round 2 of Avishai's notes, kept apart from the live home page until they approve it:
 * FB Tako headings + FB Livorna verses, tighter spacing, the real-sand vial in bold, a bigger
 * "launch collection" and "design" label, one continuous sand behind everything, all Q&A closed,
 * green WhatsApp.
 */
export default async function ChangesRound2() {
  const r = repo();
  const [products, settings, locale, view] = await Promise.all([r.listProducts(), r.getSettings(), getLocale(), getView()]);
  const items = products.map((p) => localizeProduct(p, locale));

  return (
    <div className="r2">
      <StoreShell products={products} settings={settings} locale={locale} view={view} dock={false}>
        <SandStage textures={SANDS} />
        <main>
          <div data-sand="0">
            <VideoFeature bare />
            <OpeningText r2 />
          </div>
          <section id="collection" data-sand="1" className="scroll-mt-24 pb-12 md:pb-16">
            <CollectionHead r2 />
            {items.map((p, i) => <ProductStack key={p.id} product={p} last={i === items.length - 1} r2 />)}
          </section>
          <div data-sand="1"><StoryFull bare r2 /></div>
          <div data-sand="2">
            <B2BBlock layout={view.b2b} r2 />
            <FaqBlock settings={settings} r2 />
            <ContactBlock settings={settings} r2 />
          </div>
        </main>
        <Footer settings={settings} />
        <WhatsAppFab number={settings.whatsappNumber} green />
      </StoreShell>
    </div>
  );
}
