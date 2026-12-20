"use client";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { Settings } from "@/lib/types";
import { useT } from "@/lib/i18n/client";

const ease = [0.2, 0.8, 0.2, 1] as const;

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-12% 0px" }} transition={{ duration: 1, delay, ease }}>
      {children}
    </motion.div>
  );
}
export { Reveal };

export function CollectionIntro() {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 md:pt-40 text-center">
      <Reveal>
        <p className="text-gold-2/75 text-[15px]">{t.collection.eyebrow}</p>
        <h2 className="mt-4 font-display text-5xl md:text-7xl text-parchment">{t.collection.title}</h2>
        <p className="mt-7 mx-auto max-w-[58ch] text-parchment/65 text-[17px] leading-8 font-light">
          {t.collection.sub}
        </p>
      </Reveal>
    </div>
  );
}

export function Craft() {
  const { t } = useT();
  return (
    <section className="relative bg-night text-parchment py-28 md:py-36 border-t border-parchment/5">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal><h2 className="font-display text-5xl md:text-6xl">{t.craft.title}</h2></Reveal>
        <ol className="mt-16 grid md:grid-cols-3 gap-12 md:gap-10">
          {t.craft.steps.map((c, i) => (
            <Reveal key={c.t} delay={i * 0.15}>
              <li className="relative">
                <span className="font-display text-7xl gold-text leading-none">{i + 1}</span>
                <div className="hairline mt-6 mb-6" />
                <h3 className="font-serif text-2xl">{c.t}</h3>
                <p className="mt-3 text-parchment/60 leading-7 font-light">{c.d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function StoryPremium() {
  const { t } = useT();
  const video = process.env.NEXT_PUBLIC_STORY_VIDEO_URL || "https://drive.google.com/file/d/1UzOE4u7pgT6oiFxC9E4PzkCIHSUBHGQW/preview";
  return (
    <section id="story" className="relative bg-night-2 text-parchment overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 opacity-[.18] bg-[url('/textures/furrow.webp')] bg-cover bg-center" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-night via-night-2/90 to-night" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 grid lg:grid-cols-[1.2fr_1fr] gap-16 lg:gap-24">
        <div>
          <Reveal>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/products/avishai.webp" alt={t.story.byline} className="w-16 h-16 rounded-full object-cover ring-1 ring-gold/50" />
              <p className="text-gold-2/75 text-[15px]">{t.story.byline}</p>
            </div>
            <h2 className="mt-4 font-display text-5xl md:text-7xl">{t.story.title}</h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 space-y-6 text-[17px] leading-9 text-parchment/75 font-light max-w-[58ch]">
            {t.story.paras.map((para) => <p key={para.slice(0, 20)}>{para}</p>)}
          </Reveal>

          <ol className="mt-16 relative border-s border-gold/25 ps-8 space-y-10 max-w-xl">
            {t.story.chain.map((c, i) => (
              <Reveal key={c.k} delay={i * 0.12}>
                <li className="relative">
                  <span className={`absolute -start-[37px] top-2 w-2.5 h-2.5 rounded-full ${c.hope ? "bg-gold shadow-[0_0_18px_4px_rgba(201,162,94,.6)]" : "bg-parchment/40"}`} />
                  <div className={`font-serif text-2xl ${c.hope ? "text-gold-2" : ""}`}>{c.k}</div>
                  <p className="mt-1.5 text-parchment/55 font-light">{c.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={0.2} className="lg:pt-24">
          <div className="relative mx-auto max-w-[380px]">
            <div className="absolute -inset-3 border border-gold/30" aria-hidden />
            <div className="relative aspect-[9/16] bg-black overflow-hidden">
              {video ? (
                <iframe src={video} title={t.story.videoTitle} allow="autoplay; encrypted-media" allowFullScreen className="absolute inset-0 w-full h-full" loading="lazy" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-parchment/40">{t.story.videoPlaceholder}</div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FaqPremium({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState<number | null>(0);
  const { t } = useT();
  const FAQ = t.faq.items(settings.leadTimeDays, settings.freeShippingMinUnits);
  const reduce = useReducedMotion();
  return (
    <section id="faq" className="bg-night text-parchment py-28 md:py-36 scroll-mt-20">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal><h2 className="font-display text-5xl md:text-6xl text-center">{t.faq.title}</h2></Reveal>
        <div className="mt-14 border-t border-parchment/10">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-parchment/10">
                <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="w-full flex items-center justify-between gap-6 py-6 text-start font-serif text-xl md:text-2xl hover:text-gold-2 transition-colors">
                  {f.q}
                  <ChevronDown size={20} className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <motion.div initial={false} animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.45, ease }} className="overflow-hidden">
                  <p className="pb-7 text-parchment/65 leading-8 font-light">{f.a}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
