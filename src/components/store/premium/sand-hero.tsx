"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n/client";
import { useMedia } from "../use-media";

/**
 * Opening scene: a thin stream of real-coloured sand falls into a glass vial that slowly fills,
 * under a museum spotlight. Canvas particles pause when off-screen and are skipped for reduced motion.
 */
export function SandHero() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const { t, locale } = useT();
  const desktop = useMedia("(min-width: 768px)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const vialScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, visible = true;
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const colors = ["#d8bb83", "#c6a372", "#bda285", "#e6cc94", "#a8875f", "#8a6a48"];
    type G = { x: number; y: number; vy: number; vx: number; r: number; c: string };
    const grains: G[] = [];
    const spawn = () => {
      const cx = w / 2;
      grains.push({ x: cx + (Math.random() - 0.5) * 5, y: -4, vy: 1.6 + Math.random() * 1.4, vx: (Math.random() - 0.5) * 0.12, r: 0.6 + Math.random() * 1.1, c: colors[(Math.random() * colors.length) | 0] });
    };
    const stopY = () => h * 0.62; // where the vial's sand surface sits (approx)
    const tick = () => {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < 7; i++) spawn();
        const floor = stopY();
        for (let i = grains.length - 1; i >= 0; i--) {
          const g = grains[i];
          g.vy += 0.09; g.y += g.vy; g.x += g.vx;
          if (g.y > floor) { grains.splice(i, 1); continue; }
          ctx.globalAlpha = Math.min(1, 0.35 + g.y / floor);
          ctx.fillStyle = g.c;
          ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, [reduce]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-night text-parchment -mt-[104px] pt-[104px]">
      <div className="absolute inset-0 spotlight" aria-hidden />
      <div className="absolute inset-0 wall-noise" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-6 min-h-[calc(100svh-104px)] grid md:grid-cols-[1.15fr_1fr] items-center gap-6 md:gap-0">
        <motion.div style={reduce || !desktop ? undefined : { y: textY, opacity: fade }} className="relative z-10 order-2 md:order-1 pb-16 md:pb-0">
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 1 }}
            className="text-gold-2/80 text-[15px] tracking-wide"
          >
            {t.hero.eyebrow}
          </motion.p>
          <h1 className={`mt-5 font-display leading-[1.02] ${locale === "en" ? "text-[2.9rem] sm:text-[4rem] md:text-[4.8rem] lg:text-[5.6rem]" : "text-[3.4rem] sm:text-[4.6rem] md:text-[5.6rem] lg:text-[6.6rem]"}`}>
            {t.hero.lines.map((line, i) => (
              <motion.span
                key={line}
                className={`block ${i === 1 ? "gold-text" : ""}`}
                initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.5 + i * 0.28, duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {line}
              </motion.span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1.2 }}
            className="mt-8 text-[17px] md:text-lg leading-8 text-parchment/75 max-w-[44ch] font-light"
          >
            {t.hero.sub}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.9 }} className="mt-10 flex flex-wrap gap-3">
            <a href="#collection" className="btn-gold inline-flex h-13 items-center rounded-sm px-9 text-[16px] font-medium">{t.hero.cta}</a>
            <a href="#b2b" className="btn-ghost inline-flex h-13 items-center rounded-sm px-7 text-[16px]">{t.hero.cta2}</a>
          </motion.div>
        </motion.div>

        {/* The vial */}
        <motion.div style={reduce || !desktop ? undefined : { scale: vialScale }} className="relative order-1 md:order-2 h-[52svh] md:h-[80svh] flex justify-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden />
          <div className="relative self-end mb-[6svh] md:mb-[10svh] flex flex-col items-center" aria-hidden>
            <div className="cork w-16 md:w-20 h-8 md:h-10 -mb-1 relative z-10" />
            <div className="vial w-24 md:w-32 h-[30svh] md:h-[46svh]">
              <motion.div
                className="absolute inset-x-0 bottom-0 bg-[url('/textures/shore.webp')] bg-cover bg-center"
                style={{ boxShadow: "inset 0 12px 16px -12px rgba(0,0,0,.5)" }}
                initial={{ height: reduce ? "62%" : "6%" }}
                animate={{ height: "62%" }}
                transition={{ duration: 7, ease: [0.3, 0.6, 0.3, 1] }}
              />
            </div>
            <div className="mt-3 h-6 w-40 rounded-[50%] bg-black/60 blur-md" />
          </div>
        </motion.div>
      </div>

      <div className="hidden md:flex absolute bottom-6 inset-x-0 justify-center" aria-hidden>
        <div className="w-6 h-10 rounded-full border border-gold/50 flex justify-center pt-2">
          <span className="w-1 h-2 rounded-full bg-gold animate-[scroll-cue_1.8s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>
  );
}
