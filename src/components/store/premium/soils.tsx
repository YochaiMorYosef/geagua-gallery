"use client";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";

const SOILS = [
  { place: "ירושלים", sub: "הר הבית", line: "המקום שאליו מתפללים מכל קצוות תבל.", tex: "/textures/dust.webp" },
  { place: "גוש קטיף", sub: "חולות הים", line: "זיכרון החורבן שלא נשכח, והחיבור שלא ניתק.", tex: "/textures/shore.webp" },
  { place: "כפר עזה", sub: "אדמת השדה", line: "השבר של שמחת תורה, וההבטחה לצמוח מחדש.", tex: "/textures/furrow.webp" },
];

/** Sticky scroll scene: the three soils of the collection, one after another. */
export function Soils() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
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
    <section ref={ref} className="relative h-[300vh] bg-night" aria-label="שלוש האדמות">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {SOILS.map((s, i) => (
          <Layer key={s.place} i={i} progress={scrollYProgress} tex={s.tex} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-l from-night/85 via-night/40 to-night/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/60" />

        <div className="relative h-full mx-auto max-w-7xl px-6 flex items-center text-parchment">
          <div className="max-w-xl">
            <p className="text-gold-2/80 text-[15px]">שלוש אדמות, סיפור אחד</p>
            <div className="relative mt-4 h-[15rem] md:h-[17rem]">
              {SOILS.map((s, i) => (
                <motion.div
                  key={s.place}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: active === i ? 1 : 0, y: active === i ? 0 : active > i ? -30 : 30 }}
                  transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                  aria-hidden={active !== i}
                >
                  <div className="font-display text-[4.2rem] md:text-[6.5rem] leading-none">{s.place}</div>
                  <div className="mt-3 text-gold-2 text-xl">{s.sub}</div>
                  <p className="mt-5 text-lg md:text-xl text-parchment/80 font-light max-w-[32ch] leading-relaxed">{s.line}</p>
                </motion.div>
              ))}
            </div>
            <ol className="mt-8 flex gap-3" aria-label="התקדמות">
              {SOILS.map((s, i) => (
                <li key={s.place} className="flex items-center gap-3">
                  <span className={`h-px transition-all duration-700 ${active === i ? "w-14 bg-gold" : "w-6 bg-parchment/30"}`} />
                  <span className={`text-[13px] transition-colors ${active === i ? "text-gold-2" : "text-parchment/40"}`}>{s.place}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function Layer({ i, progress, tex }: { i: number; progress: MotionValue<number>; tex: string }) {
  // offsets must stay inside 0..1 and be strictly increasing (scroll-linked WAAPI)
  const stops = [[0, 0.3, 0.36], [0.28, 0.36, 0.63, 0.7], [0.61, 0.69, 1]][i];
  const values = [[1, 1, 0], [0, 1, 1, 0], [0, 1, 1]][i];
  const opacity = useTransform(progress, stops, values);
  const scale = useTransform(progress, [stops[0], stops[stops.length - 1]], [1.12, 1]);
  return <motion.div className="absolute inset-0 bg-cover bg-center will-change-transform" style={{ backgroundImage: `url(${tex})`, opacity, scale }} />;
}
