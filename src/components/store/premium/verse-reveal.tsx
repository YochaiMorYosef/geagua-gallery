"use client";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useT } from "@/lib/i18n/client";

const VERSE = "בְּרֶגַע קָטֹן עֲזַבְתִּיךְ וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ";

/** The promise at the heart of the collection, lit word by word as you scroll. */
export function VerseReveal() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { t } = useT();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const words = VERSE.split(" ");
  return (
    <section ref={ref} className="relative bg-night text-parchment pt-28 md:pt-40 pb-6 md:pb-10 overflow-hidden">
      <div className="absolute inset-0 spotlight opacity-70" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <div className="hairline w-40 mx-auto mb-14" />
        <p dir="rtl" lang="he" className="font-serif text-[2.4rem] leading-[1.5] md:text-[4.2rem] md:leading-[1.45]" aria-label={VERSE}>
          {words.map((w, i) => (reduce ? <span key={i}>{w} </span> : <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />))}
        </p>
        {t.verse.translation && <p className="mt-8 font-serif italic text-xl md:text-2xl text-parchment/80">{t.verse.translation}</p>}
        <p className="mt-8 text-gold-2/80 text-[15px]">{t.verse.source}</p>
        <p className="mt-10 mx-auto max-w-[52ch] text-parchment/65 leading-8 font-light">
          {t.verse.note}
        </p>
      </div>
    </section>
  );
}

function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.14, 1]);
  const color = useTransform(p, [i / n, (i + 1) / n], ["#efe6d4", i >= n - 3 ? "#e6cc94" : "#efe6d4"]);
  return <motion.span aria-hidden style={{ opacity, color }}>{w} </motion.span>;
}
