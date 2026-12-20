"use client";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";

const TEX = ["/textures/dust.webp", "/textures/shore.webp", "/textures/furrow.webp"];

/** Sticky scroll scene: the three soils of the collection, one after another. */
export function Soils() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { t } = useT();
  const SOILS = t.soils.items.map((x, i) => ({ ...x, tex: TEX[i] }));
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(2, Math.floor(v * 3))));

  if (reduce)
    return (
      <section className="bg-night text-parchment py-24">
        <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-3 gap-6">
          {SOILS.map((s) => (
            <figure key={s.place} className="relative aspect-[3/4] overflow-hidden rounded-sm">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.tex})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
              <figcaption className="absolute bottom-0 p-6"><div className="font-display text-4xl">{s.place}</div><p className="mt-2 text-parchment/75">{s.line}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>
    );

  return (
    <section ref={ref} className="relative h-[220vh] bg-night" aria-label={t.soils.aria}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {SOILS.map((s, i) => (
          <Layer key={s.place} i={i} progress={scrollYProgress} tex={s.tex} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-l rtl:bg-gradient-to-l ltr:bg-gradient-to-r from-night/85 via-night/40 to-night/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/60" />

        {/* a sweep of golden light each time the soil changes */}
        <motion.div
          key={`sweep-${active}`}
          aria-hidden
          className="absolute inset-y-0 w-[45%] pointer-events-none bg-[linear-gradient(100deg,transparent,rgba(230,204,148,.22),transparent)]"
          initial={{ left: "-50%", opacity: 0 }}
          animate={{ left: "110%", opacity: [0, 1, 0] }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />

        {/* step counter */}
        <div className="absolute top-28 md:top-32 inset-x-0 mx-auto max-w-7xl px-6 flex justify-end text-parchment" aria-live="polite">
          <div dir="ltr" className="flex items-baseline gap-2 font-display tabular-nums">
            <span className="relative inline-block w-[1.2ch] h-[3.2rem] md:h-[4rem] overflow-hidden text-5xl md:text-6xl text-gold-2">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={active}
                  className="absolute inset-0"
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {active + 1}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-2xl text-parchment/40">/ 3</span>
          </div>
        </div>

        <div className="relative h-full mx-auto max-w-7xl px-6 flex items-center text-parchment">
          <div className="max-w-xl w-full">
            <p className="text-gold-2/80 text-[15px]">{t.soils.eyebrow}</p>
            <div className="relative mt-4 h-[15rem] md:h-[17rem]">
              {SOILS.map((s, i) => (
                <motion.div
                  key={s.place}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: active === i ? 1 : 0, y: active === i ? 0 : active > i ? -30 : 30, filter: active === i ? "blur(0px)" : "blur(6px)" }}
                  transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                  aria-hidden={active !== i}
                >
                  <div className="font-display text-[3.6rem] md:text-[6rem] leading-none">{s.place}</div>
                  <div className="mt-3 text-gold-2 text-xl">{s.sub}</div>
                  <p className="mt-5 text-lg md:text-xl text-parchment/80 font-light max-w-[32ch] leading-relaxed">{s.line}</p>
                </motion.div>
              ))}
            </div>

            {/* progress: three segments that fill with gold as you scroll */}
            <ol className="mt-8 grid grid-cols-3 gap-3 max-w-md" aria-label={t.soils.progress}>
              {SOILS.map((s, i) => (
                <li key={s.place}>
                  <div className="h-[3px] rounded-full bg-parchment/15 overflow-hidden">
                    <Segment i={i} progress={scrollYProgress} />
                  </div>
                  <span className={`mt-2 block text-[13px] transition-colors ${active === i ? "text-gold-2" : active > i ? "text-parchment/60" : "text-parchment/35"}`}>{s.place}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* keep-scrolling cue, gone on the last soil */}
        <motion.div
          className="absolute bottom-8 md:bottom-10 inset-x-0 flex flex-col items-center gap-2 text-gold-2/90 pointer-events-none"
          animate={{ opacity: active < 2 ? 1 : 0 }}
          transition={{ duration: 0.4 }}
          aria-hidden
        >
          <span className="text-[13px] tracking-wide">{t.soils.keepScrolling}</span>
          <motion.svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}>
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}

function Segment({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [i / 3, (i + 1) / 3], [0, 1], { clamp: true });
  return <motion.div className="h-full bg-gold origin-[right_center] ltr:origin-[left_center]" style={{ scaleX }} />;
}

function Layer({ i, progress, tex }: { i: number; progress: MotionValue<number>; tex: string }) {
  // offsets must stay inside 0..1 and be strictly increasing (scroll-linked WAAPI)
  const stops = [[0, 0.3, 0.36], [0.28, 0.36, 0.63, 0.7], [0.61, 0.69, 1]][i];
  const values = [[1, 1, 0], [0, 1, 1, 0], [0, 1, 1]][i];
  const opacity = useTransform(progress, stops, values);
  const scale = useTransform(progress, [stops[0], stops[stops.length - 1]], [1.12, 1]);
  return <motion.div className="absolute inset-0 bg-cover bg-center will-change-transform" style={{ backgroundImage: `url(${tex})`, opacity, scale }} />;
}
