"use client";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/types";
import { useT } from "@/lib/i18n/client";
import { CRAFT_ICONS } from "./craft-icons";

const ease = [0.2, 0.8, 0.2, 1] as const;

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.01 }} transition={{ duration: 0.7, delay: Math.min(delay, 0.15), ease }}>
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
    <section className="relative bg-night text-parchment py-24 md:py-36 border-t border-parchment/5">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal><h2 className="font-display text-5xl md:text-6xl">{t.craft.title}</h2></Reveal>
        <ol className="relative mt-14 md:mt-20 grid md:grid-cols-3 gap-0 md:gap-12">
          {/* desktop: one golden thread through the three numbers */}
          <div aria-hidden className="hidden md:block absolute top-7 inset-x-[8%] h-px bg-gradient-to-l from-gold/10 via-gold/60 to-gold/10" />
          {t.craft.steps.map((c, i) => {
            const Icon = CRAFT_ICONS[i];
            const last = i === t.craft.steps.length - 1;
            return (
              <Reveal key={c.t} delay={i * 0.12}>
                <li className="relative flex md:block gap-5 pb-12 md:pb-0">
                  {/* mobile: vertical thread connecting the steps */}
                  {!last && <span aria-hidden className="md:hidden absolute top-14 bottom-0 start-7 w-px bg-gradient-to-b from-gold/60 to-gold/10" />}
                  <div className="relative z-10 shrink-0 flex md:items-center md:gap-5">
                    <span className="w-14 h-14 rounded-full grid place-items-center bg-night ring-1 ring-gold/60 shadow-[0_0_24px_-6px_rgba(201,162,94,.6)] font-display text-3xl gold-text tabular-nums">{i + 1}</span>
                  </div>
                  <div className="min-w-0 md:mt-8">
                    <div className="w-20 h-20 md:w-24 md:h-24 -ms-1 mb-4 text-gold-2"><Icon /></div>
                    <h3 className="font-serif text-2xl">{c.t}</h3>
                    <p className="mt-2.5 text-parchment/60 leading-7 font-light max-w-[36ch]">{c.d}</p>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function StoryPremium() {
  const { t } = useT();
  return (
    <section id="story" className="relative bg-night-2 text-parchment overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 opacity-[.18] bg-[url('/textures/furrow.webp')] bg-cover bg-center" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-night via-night-2/90 to-night" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 grid lg:grid-cols-[1.2fr_1fr] gap-16 lg:gap-24">
        <div>
          <Reveal>
            <p className="text-gold-2/75 text-[15px]">{t.story.byline}</p>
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
          <figure className="relative mx-auto max-w-[400px]">
            <div className="absolute -inset-3 border border-gold/30" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/avishai-portrait.webp" alt={t.story.byline} loading="lazy" className="relative w-full aspect-[3/4] object-cover grayscale-[15%] contrast-[1.05]" />
            <figcaption className="mt-5 text-center text-[14px] text-parchment/55">{t.story.byline}</figcaption>
          </figure>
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

/**
 * TV-style showcase film, streamed from YouTube (unlisted): full-bleed, autoplays muted in a loop
 * (browsers only allow muted autoplay), with a sound toggle. Pauses when off-screen to save battery.
 * Desktop: fills the screen (cover crop). Mobile: full width at the film's own 16:9 so nothing is cut.
 */
const YT_ID = "MDZOZO9uYi4";
const YT_SRC =
  `https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&mute=1&loop=1&playlist=${YT_ID}` +
  "&controls=0&disablekb=1&fs=0&rel=0&playsinline=1&iv_load_policy=3&modestbranding=1&enablejsapi=1";

export function VideoFeature({ bare = false }: { bare?: boolean } = {}) {
  const { t, locale } = useT();
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [rolling, setRolling] = useState(false);
  const reduce = useReducedMotion();

  // the player reports its state; reveal the film a moment after it starts playing
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fallback = setTimeout(() => setRolling(true), 6000); // never leave the still frame up for good
    const onMsg = (e: MessageEvent) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d?.info?.playerState === 1 && !timer) timer = setTimeout(() => setRolling(true), 1200);
      } catch {}
    };
    window.addEventListener("message", onMsg);
    return () => { window.removeEventListener("message", onMsg); clearTimeout(timer); clearTimeout(fallback); };
  }, []);

  const yt = (func: string) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) yt("playVideo");
      else yt("pauseVideo");
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  const toggleSound = () => {
    if (muted) { yt("unMute"); yt("playVideo"); } else yt("mute");
    setMuted(!muted);
  };

  return (
    <section id={bare ? "top" : "film"} className="relative bg-black text-parchment overflow-hidden scroll-mt-20" aria-label={t.story.videoTitle}>
      <div ref={box} className={`relative w-full overflow-hidden aspect-video md:aspect-auto bg-night ${bare ? "md:h-[calc(100svh-6.5rem)]" : "md:h-[100svh]"}`}>
        {/* the iframe is sized to always cover the box (16:9), and is not clickable so YouTube's overlays never show */}
        <iframe
          ref={frame}
          src={YT_SRC}
          title={t.story.videoTitle}
          allow="autoplay; encrypted-media; picture-in-picture"
          tabIndex={-1}
          onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: YT_ID }), "*")}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[calc(100%+180px)] md:w-[max(100vw,177.78svh)] md:h-[calc(max(100svh,56.25vw)+240px)] border-0"
        />
        {/* still frame over the player until the film is really rolling, so YouTube's loader never shows */}
        <div aria-hidden className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${rolling ? "opacity-0" : "opacity-100"}`}
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${YT_ID}/hqdefault.jpg)` }} />
        {/* cinematic vignette + fade into the page */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.55))]" aria-hidden />
        {!bare && <div className="hidden md:block absolute inset-x-0 top-0 h-32 pointer-events-none bg-gradient-to-b from-night to-transparent" aria-hidden />}
        <div className={`absolute inset-x-0 bottom-0 pointer-events-none bg-gradient-to-t from-night to-transparent ${bare ? "h-10 md:h-24 via-transparent" : "h-24 md:h-56 via-night/60"}`} aria-hidden />

        {bare && (
          <div className="absolute bottom-3 md:bottom-8 end-3 md:end-8">
            <SoundButton muted={muted} onClick={toggleSound} locale={locale} />
          </div>
        )}
        <div className={`${bare ? "hidden" : "hidden md:flex"} absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-16 flex-wrap items-end justify-between gap-6`}>
          <div>
            <p className="text-gold-2/80 text-[14px]">{t.video.eyebrow}</p>
            <h2 className="mt-2 font-display text-6xl drop-shadow-[0_2px_20px_rgba(0,0,0,.6)]">{t.video.title}</h2>
          </div>
          <SoundButton muted={muted} onClick={toggleSound} locale={locale} />
        </div>
      </div>
      {/* mobile caption under the film */}
      <div className={`${bare ? "hidden" : "md:hidden"} bg-night px-5 pt-5 pb-10 flex items-end justify-between gap-4`}>
        <div>
          <p className="text-gold-2/80 text-[13px]">{t.video.eyebrow}</p>
          <h2 className="mt-1 font-display text-3xl">{t.video.title}</h2>
        </div>
        <SoundButton muted={muted} onClick={toggleSound} locale={locale} />
      </div>
    </section>
  );
}

function SoundButton({ muted, onClick, locale }: { muted: boolean; onClick: () => void; locale: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={!muted}
      className="btn-ghost shrink-0 inline-flex items-center gap-2 h-11 rounded-full px-5 text-[14px] bg-black/30 backdrop-blur"
    >
      {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      {muted ? (locale === "en" ? "Sound on" : "הפעלת קול") : (locale === "en" ? "Mute" : "השתקה")}
    </button>
  );
}
