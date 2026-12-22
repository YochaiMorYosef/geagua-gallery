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
import { B2BBlock, CollectionHead, ContactBlock, FaqBlock, OpeningText, ProductStack, SandSection, StoryFull } from "@/components/store/after/sections";

export const dynamic = "force-dynamic";

/** Sand behind each part of the "after" page: Jerusalem, Gush Katif, Kfar Aza. */
const SAND = { jerusalem: "/textures/dust.webp", katif: "/textures/shore.webp", aza: "/textures/furrow.webp" };

export default async function Home() {
  const r = repo();
  const [products, settings, locale, view] = await Promise.all([r.listProducts(), r.getSettings(), getLocale(), getView()]);
  const items = products.map((p) => localizeProduct(p, locale));

  if (view.version === "after") {
    const flow = true; // flowing sand (was "style B"; the alternative was dropped)
    return (
      <div className="bg-night">
        <StoreShell products={products} settings={settings} locale={locale} view={view}>
          {/* style B: one stacking context so neighbouring sands can melt into each other */}
          <main className={flow ? "relative isolate overflow-clip" : undefined}>
            {/* A. film + opening text, on Jerusalem sand */}
            <VideoFeature bare />
            <SandSection tex={SAND.jerusalem} veil={0.66} flow={flow}>
              <OpeningText />
            </SandSection>

            {/* B. the collection, on Gush Katif sand */}
            <SandSection id="collection" tex={SAND.katif} veil={0.72} flow={flow} className="pb-28 md:pb-36">
              <CollectionHead />
              {items.map((p, i) => <ProductStack key={p.id} product={p} last={i === items.length - 1} />)}
            </SandSection>

            <StoryFull bare={flow} />

            {/* C. corporate orders + Q&A + contact, on Kfar Aza soil */}
            <SandSection tex={SAND.aza} veil={0.8} flow={flow}>
              <B2BBlock plate={view.plate} />
              <FaqBlock settings={settings} />
              <ContactBlock settings={settings} />
            </SandSection>
          </main>
          <Footer settings={settings} />
          <WhatsAppFab number={settings.whatsappNumber} />
        </StoreShell>
      </div>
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
