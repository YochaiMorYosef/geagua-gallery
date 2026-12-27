import { repo } from "@/lib/db";
import { getLocale, getView } from "@/lib/i18n/server";
import { localizeProduct } from "@/lib/i18n/products";
import { StoreShell } from "@/components/store/shell";
import { Footer, WhatsAppFab } from "@/components/store/sections";
import { SandHero } from "@/components/store/premium/sand-hero";
import { Soils } from "@/components/store/premium/soils";
import { VerseReveal } from "@/components/store/premium/verse-reveal";
import { Showcase } from "@/components/store/premium/showcase";
import { CollectionIntro, Craft, FaqPremium, StoryPremium, VideoFeature } from "@/components/store/premium/sections";
import { B2BPremium } from "@/components/store/premium/b2b";
import { B2BBlock, CollectionHead, ContactBlock, FaqBlock, OpeningText, ProductStack, SandStage, StoryFull } from "@/components/store/after/sections";

export const dynamic = "force-dynamic";

/** Jerusalem (opening), Gush Katif (collection + story), Kfar Aza (corporate, Q&A, contact). */
const SANDS = ["/textures/dust.webp", "/textures/shore.webp", "/textures/furrow.webp"];

export default async function Home() {
  const r = repo();
  const [products, settings, locale, view] = await Promise.all([r.listProducts(), r.getSettings(), getLocale(), getView()]);
  const items = products.map((p) => localizeProduct(p, locale));

  if (view.version === "after") {
    // Round 2 of Avishai's notes, approved for the live site: tighter spacing, the real-sand vial in
    // bold, bigger labels, one continuous sand behind everything, all Q&A closed, green WhatsApp.
    return (
      <StoreShell products={products} settings={settings} locale={locale} view={view}>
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
    );
  }

  return (
    <div className="bg-night">
      <StoreShell products={products} settings={settings} locale={locale} view={view}>
        <main>
          <SandHero />
          <Soils />
          <VerseReveal />
          <VideoFeature />
          <section id="collection" className="relative bg-night scroll-mt-20">
            <CollectionIntro />
            {items.map((p, i) => <Showcase key={p.id} product={p} index={i} />)}
          </section>
          <Craft />
          <StoryPremium />
          <B2BPremium />
          <FaqPremium settings={settings} />
        </main>
        <Footer settings={settings} />
        <WhatsAppFab number={settings.whatsappNumber} />
      </StoreShell>
    </div>
  );
}
