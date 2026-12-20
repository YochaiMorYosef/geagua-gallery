import { repo } from "@/lib/db";
import { getConcept, getLocale } from "@/lib/i18n/server";
import { localizeProduct } from "@/lib/i18n/products";
import { StoreShell } from "@/components/store/shell";
import { Footer, WhatsAppFab } from "@/components/store/sections";
import { SandHero } from "@/components/store/premium/sand-hero";
import { Soils } from "@/components/store/premium/soils";
import { VerseReveal } from "@/components/store/premium/verse-reveal";
import { Showcase } from "@/components/store/premium/showcase";
import { CollectionIntro, Craft, FaqPremium, StoryPremium, VideoFeature } from "@/components/store/premium/sections";
import { B2BPremium } from "@/components/store/premium/b2b";

export const dynamic = "force-dynamic";

export default async function Home() {
  const r = repo();
  const [products, settings, locale, concept] = await Promise.all([r.listProducts(), r.getSettings(), getLocale(), getConcept()]);
  return (
    <div className="bg-night">
      <StoreShell products={products} settings={settings} locale={locale} concept={concept}>
        <main>
          <SandHero />
          <Soils />
          <VerseReveal />
          <VideoFeature />
          <section id="collection" className="relative bg-night scroll-mt-20">
            <CollectionIntro />
            {products.map((p, i) => <Showcase key={p.id} product={localizeProduct(p, locale)} index={i} />)}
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
