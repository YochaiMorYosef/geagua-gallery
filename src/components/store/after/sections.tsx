"use client";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, Expand, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import { BUSINESS, hasRealEmail } from "@/lib/business";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import { money } from "@/lib/format";
import { afterDicts } from "@/lib/i18n/after";
import type { B2BLayout } from "@/lib/theme";
import type { LocalizedProduct } from "@/lib/i18n/products";
import { useT } from "@/lib/i18n/client";
import { Artwork } from "../artwork";
import { useCart } from "../cart-store";
import { useCatalog } from "../catalog-context";
import { Lightbox } from "../lightbox";
import { B2BForm } from "../premium/b2b";
import { WhatsAppIcon } from "../sections";

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Round 2: make the real-sand vial stand out. Same words; only the matching part is set in bold. */
function Highlight({ text, re }: { text: string; re: RegExp }) {
  const m = text.match(re);
  if (!m || m.index === undefined) return <>{text}</>;
  return (
    <>
      {text.slice(0, m.index)}
      <strong className="font-bold text-[#6e4f1c]">{m[0]}</strong>
      {text.slice(m.index + m[0].length)}
    </>
  );
}
const SPEC_VIAL = /(?:שלוש )?מבחנ(?:ת|ות) חול אמיתי[^.]*|(?:three vials|a vial) of real sand[^.]*/i;
const HERO_VIAL = /מבחנת חול אמיתי|a vial of real sand/i;

export const useAfter = () => {
  const { locale } = useT();
  return afterDicts[locale];
};

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.01 }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/**
 * A part of the page that sits on its own sand. The photo stays pinned behind the content while
 * the part scrolls by; when the part comes into view it drifts back from close up and settles.
 * A veil in the page colour keeps the text easy to read.
 *
 * flow (style B): the sand reaches past the part's edges and fades out, so two sands melt into each
 * other at the seam; after settling it keeps breathing – a slow drift, a passing breeze of light and
 * a few drifting grains. Needs a parent with `relative isolate overflow-clip` (see page.tsx).
 */
export function SandSection({ tex, veil = 0.7, id, className = "", flow = false, children }: { tex: string; veil?: number; id?: string; className?: string; flow?: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <section id={id} className={`relative ${flow ? "" : "isolate"} scroll-mt-24 ${className}`}>
      <div aria-hidden className={`absolute inset-x-0 -z-10 ${flow ? "sand-feather" : "inset-y-0"}`}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <motion.div
            className="absolute inset-0 will-change-transform"
            initial={reduce ? false : { scale: 1.2, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: flow ? 0.05 : 0.2 }}
            transition={{ duration: 2.6, ease }}
          >
            <div className={`absolute bg-cover bg-center ${flow ? "-inset-[5%] sand-drift" : "inset-0"}`} style={{ backgroundImage: `url(${tex})` }} />
          </motion.div>
          <div className="absolute inset-0" style={{ background: `color-mix(in srgb, var(--color-night) ${Math.round(veil * 100)}%, transparent)` }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,color-mix(in_srgb,var(--color-night)_55%,transparent),transparent_80%)]" />
          {flow && (
            <>
              <div className="sand-wind" />
              <div className="sand-grains" />
            </>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

/**
 * Round 2: one continuous sand behind the whole page, so there is never a bare strip between parts.
 * It stays fixed behind the content and cross-fades to the sand of whichever part is in view
 * (marked with data-sand="0|1|2"). Each new sand drifts back from close up and settles, then keeps
 * breathing with the same slow drift, breeze of light and grains as before.
 */
export function SandStage({ textures, veil = 0.72 }: { textures: string[]; veil?: number }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const parts = [...document.querySelectorAll<HTMLElement>("[data-sand]")];
    // the part that crosses the middle of the screen decides the sand
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.sand) || 0);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    parts.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {textures.map((tex, i) => (
        <motion.div
          key={tex}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === active ? 1 : 0, scale: i === active || reduce ? 1 : 1.16 }}
          transition={{ opacity: { duration: 1.6, ease }, scale: { duration: i === active ? 2.6 : 0, delay: i === active ? 0 : 1.6, ease } }}
        >
          <div className="absolute -inset-[5%] bg-cover bg-center sand-drift" style={{ backgroundImage: `url(${tex})` }} />
        </motion.div>
      ))}
      <div className="absolute inset-0" style={{ background: `color-mix(in srgb, var(--color-night) ${Math.round(veil * 100)}%, transparent)` }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,color-mix(in_srgb,var(--color-night)_50%,transparent),transparent_80%)]" />
      <div className="sand-wind" />
      <div className="sand-grains" />
    </div>
  );
}

/* ---------- A. opening text (under the film) ---------- */
export function OpeningText({ r2 = false }: { r2?: boolean }) {
  const a = useAfter();
  return (
    <div className={`mx-auto max-w-4xl px-6 text-center text-parchment ${r2 ? "py-12 md:py-20" : "py-20 md:py-32"}`}>
      <Reveal>
        <h1 className="font-display text-[2.9rem] leading-[1.08] md:text-[5.6rem] md:leading-[1.02]">{a.hero.title}</h1>
      </Reveal>
      <Reveal delay={0.1}>
        <div className={`mx-auto h-px w-24 bg-gold/70 ${r2 ? "mt-5 md:mt-6" : "mt-8 md:mt-10"}`} />
        {a.hero.paras.map((p) => (
          <p key={p.slice(0, 16)} className={`mx-auto max-w-[46ch] text-[1.2rem] md:text-[1.45rem] leading-[1.75] text-parchment/85 ${r2 ? "mt-4" : "mt-7"}`}>
            {r2 ? <Highlight text={p} re={HERO_VIAL} /> : p}
          </p>
        ))}
      </Reveal>
    </div>
  );
}

/* ---------- B. the collection ---------- */
export function CollectionHead({ r2 = false }: { r2?: boolean }) {
  const a = useAfter();
  return (
    <div className={`mx-auto max-w-4xl px-6 text-center text-parchment ${r2 ? "pt-14 md:pt-20" : "pt-24 md:pt-36"}`}>
      <Reveal>
        <p className={r2 ? "font-display text-gold-2 text-[1.6rem] md:text-[2rem] leading-tight" : "text-gold-2 text-[16px] md:text-[17px]"}>{a.collection.eyebrow}</p>
        <h2 className={`${r2 ? "mt-2" : "mt-4"} font-display text-[2.6rem] leading-[1.1] md:text-[4.6rem]`}>{a.collection.title}</h2>
        <p className={`mx-auto max-w-[52ch] text-[1.1rem] md:text-[1.25rem] leading-[1.8] text-parchment/80 ${r2 ? "mt-4" : "mt-7"}`}>{a.collection.sub}</p>
      </Reveal>
    </div>
  );
}

/** Name on top, then the piece large, then the verse, the details, and the buy button. */
export function ProductStack({ product: p, last = false, r2 = false }: { product: LocalizedProduct; last?: boolean; r2?: boolean }) {
  const a = useAfter();
  const { t, locale } = useT();
  const { stock } = useCatalog();
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(false);
  const available = stock[p.id] ?? p.stock;
  const inCart = lines.find((l) => l.productId === p.id)?.quantity ?? 0;
  const canAdd = available - inCart;
  const soldOut = available <= 0;

  return (
    <article id={`p-${p.id}`} className={`scroll-mt-28 text-parchment ${r2 ? "pt-10 md:pt-14" : "pt-20 md:pt-28"}`}>
      <div className="mx-auto max-w-3xl px-5 text-center">
        <Reveal>
          <p className={r2 ? "text-gold-2 text-[1.3rem] md:text-[1.5rem] font-medium" : "text-gold-2 text-[16px]"}>{a.product.model}</p>
          <h3 className={`mt-1 font-display leading-none ${locale === "en" ? "text-[2.8rem] md:text-[4.4rem]" : "text-[3.6rem] md:text-[6rem]"}`}>{p.name}</h3>
        </Reveal>

        <Reveal className={r2 ? "mt-5 md:mt-7" : "mt-9 md:mt-12"}>
          <button type="button" onClick={() => setZoom(true)} className="group relative mx-auto block w-full max-w-[640px] cursor-zoom-in" aria-label={a.product.enlarge(p.name)}>
            <Artwork product={p} className="w-full art-shadow transition-transform duration-500 group-hover:scale-[1.015]" />
            <span className="absolute bottom-3 end-3 w-10 h-10 rounded-full bg-night/85 ring-1 ring-gold/40 grid place-items-center text-gold-2 opacity-80 group-hover:opacity-100">
              <Expand size={16} />
            </span>
          </button>
        </Reveal>

        <Reveal className={r2 ? "mt-7 md:mt-8" : "mt-12 md:mt-14"}>
          <blockquote dir="rtl" lang="he" className="verse font-serif text-[1.6rem] leading-[1.6] md:text-[2.2rem] text-gold-2 mx-auto max-w-[26ch]">״{p.verse}״</blockquote>
          {p.verseTranslation && <p className="mt-3 font-serif italic text-lg text-parchment/75">{p.verseTranslation}</p>}
          <cite className="block mt-3 not-italic text-[15px] text-parchment/60">({p.verseSource})</cite>
        </Reveal>

        <Reveal className={`${r2 ? "mt-6" : "mt-10"} mx-auto max-w-[58ch] space-y-3 text-[1.05rem] md:text-[1.12rem] leading-[1.85] text-parchment/85`}>
          <p><span className="font-semibold text-parchment">{a.product.spec}</span> {r2 ? <Highlight text={p.description} re={SPEC_VIAL} /> : p.description}</p>
          <p className="tabular-nums">
            <span className="font-semibold text-parchment">{a.product.size}</span> {p.dimensions}
            <span className="mx-3 text-gold/70">|</span>
            <span className="font-semibold text-parchment">{a.product.depth}</span> {p.depth}
          </p>
        </Reveal>

        <Reveal className={`${r2 ? "mt-5" : "mt-8"} flex flex-col items-center gap-3`}>
          <p className="text-[1.15rem]">
            <span className="font-semibold">{a.product.price}</span>{" "}
            <span className="text-[2rem] md:text-[2.3rem] font-light tabular-nums align-middle">{money(p.price, locale)}</span>{" "}
            <span className="text-parchment/65 text-[15px]">{a.product.vat}</span>
          </p>
          <StockLine available={available} />
        </Reveal>

        <Reveal className={`${r2 ? "mt-5" : "mt-7"} mx-auto flex max-w-md items-center gap-3`}>
          <div className="inline-flex items-center h-13 rounded-sm border border-parchment/25 bg-night/60">
            <button aria-label={t.product.inc} className="w-11 h-full grid place-items-center disabled:opacity-25" disabled={soldOut || qty >= canAdd} onClick={() => setQty((q) => q + 1)}><Plus size={16} /></button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
            <button aria-label={t.product.dec} className="w-11 h-full grid place-items-center disabled:opacity-25" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}><Minus size={16} /></button>
          </div>
          <button
            disabled={soldOut || canAdd <= 0}
            onClick={() => {
              add(p.id, Math.min(qty, canAdd));
              setQty(1);
              setAdded(true);
              setTimeout(() => setAdded(false), 1800);
            }}
            className="btn-gold h-13 flex-1 rounded-sm font-medium text-[16px]"
          >
            {soldOut ? t.product.soldOut : canAdd <= 0 ? t.product.allInCart : added ? t.product.added : t.product.add}
          </button>
        </Reveal>

        {!last && (
          <div aria-hidden className={`${r2 ? "mt-12 md:mt-16" : "mt-20 md:mt-28"} flex items-center justify-center gap-4 text-gold/70`}>
            <span className="h-px w-20 md:w-32 bg-gradient-to-l from-gold/60 to-transparent" />
            <span className="w-2 h-2 rotate-45 border border-gold/70" />
            <span className="h-px w-20 md:w-32 bg-gradient-to-r from-gold/60 to-transparent" />
          </div>
        )}
      </div>
      <Lightbox src={p.imageUrl} alt={p.name} open={zoom} onClose={() => setZoom(false)} />
    </article>
  );
}

function StockLine({ available }: { available: number }) {
  const { t } = useT();
  if (available <= 0) return <span className="text-[14px] text-alert">{t.product.stockOut}</span>;
  if (available <= 5) return <span className="text-[14px] text-alert-soft">{available === 1 ? t.product.stockOne : t.product.stockFew(available)}</span>;
  return <span className="inline-flex items-center gap-2 text-[14px] text-parchment/60"><span className="w-1.5 h-1.5 rounded-full bg-gold" />{t.product.stockOk}</span>;
}

/* ---------- story ---------- */
export function StoryFull({ bare = false, r2 = false }: { bare?: boolean; r2?: boolean }) {
  const a = useAfter();
  return (
    // bare (style B): no band of its own, so the sands on both sides fade softly into it
    <section id="story" className={`relative text-parchment scroll-mt-24 ${bare ? "" : "bg-night-2 border-y border-gold/15"}`}>
      <div className={`mx-auto max-w-3xl px-6 ${r2 ? "py-14 md:py-20" : "py-24 md:py-36"}`}>
        <Reveal className="text-center">
          <h2 className="font-display text-[2.8rem] md:text-[4.8rem] leading-[1.05]">{a.story.title}</h2>
          <div className={`mx-auto h-px w-24 bg-gold/70 ${r2 ? "mt-5" : "mt-8"}`} />
        </Reveal>
        <Reveal delay={0.1} className={`${r2 ? "mt-7 space-y-5" : "mt-12 space-y-7"} text-[1.15rem] md:text-[1.3rem] leading-[1.9] text-parchment/85`}>
          {a.story.paras.map((p) => <p key={p.slice(0, 16)}>{p}</p>)}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- C. corporate orders ---------- */
/** How soft the plate is: 0 = crisp dark plate, 1 = full mound. 0.35 was picked with the review slider. */
const PLATE_SOFTNESS = 0.35;

/**
 * The corporate-orders plate: a soft mound of soil. The edges fade into the sand behind, the top is
 * gently rounded, and light from above plus shade below give it a little depth.
 */
export function B2BBlock({ layout = "seals", r2 = false }: { layout?: B2BLayout; r2?: boolean }) {
  const a = useAfter();
  const t = PLATE_SOFTNESS;
  // same words as the text file, split so the question can stand on its own
  const cut = a.b2b.sub.indexOf("?") + 1;
  const q = a.b2b.sub.slice(0, cut).trim();
  const answer = a.b2b.sub.slice(cut).trim();
  const fx = `${(t * 9).toFixed(1)}%`;
  const fy = `${(t * 14).toFixed(1)}%`;
  const mask = t > 0
    ? `linear-gradient(to right, transparent, #000 ${fx}, #000 calc(100% - ${fx}), transparent), linear-gradient(to bottom, transparent, #000 ${fy}, #000 calc(100% - ${fy}), transparent)`
    : undefined;
  const plateStyle: React.CSSProperties = {
    // horizontal radius follows the width, vertical stays in px: a low mound on any screen, never an arch
    borderRadius: `${46 * t}% ${46 * t}% ${12 * t}% ${12 * t}% / min(${Math.round(190 * t)}px, ${(24 * t).toFixed(1)}vw) min(${Math.round(190 * t)}px, ${(24 * t).toFixed(1)}vw) ${Math.round(44 * t)}px ${Math.round(44 * t)}px`,
    WebkitMaskImage: mask,
    maskImage: mask,
    WebkitMaskComposite: "source-in",
    maskComposite: "intersect",
    paddingTop: `calc(3rem + ${(t * 4).toFixed(2)}rem)`,
    paddingBottom: `calc(3rem + ${(t * 2.5).toFixed(2)}rem)`,
    paddingInline: `calc(clamp(1.5rem, 5vw, 4rem) + ${(t * 7).toFixed(1)}%)`,
    boxShadow: `inset 0 ${32 * t}px ${70 * t}px rgba(255,226,170,${(0.18 * t).toFixed(3)}), inset 0 -${56 * t}px ${90 * t}px rgba(0,0,0,${(0.5 * t).toFixed(3)}), 0 40px 80px -40px rgba(43,31,23,${(0.7 * (1 - t)).toFixed(3)})`,
  };

  return (
    <div id="b2b" className={`scroll-mt-24 mx-auto max-w-6xl px-4 sm:px-6 ${r2 ? "pt-14 md:pt-20" : "pt-24 md:pt-36"}`}>
      <Reveal>
        <div className="relative overflow-hidden bg-[#2b1f17] text-[#efe6d4] transition-[border-radius] duration-300" style={plateStyle}>
          <div aria-hidden className="absolute inset-0 bg-[url('/textures/furrow.webp')] bg-cover bg-center" style={{ opacity: 0.16 + 0.34 * t }} />
          {/* light falling on the top of the heap */}
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_62%_42%_at_50%_6%,rgba(255,228,180,.28),transparent_70%)]" style={{ opacity: t }} />
          <div aria-hidden className="sand-grains" style={{ opacity: 0.5 * t }} />
          <div className="relative text-center">
            <h2 className="font-display text-[2.6rem] leading-[1.08] md:text-[5rem] text-[#e6cc94] drop-shadow-[0_2px_12px_rgba(0,0,0,.45)]">{a.b2b.title}</h2>
          </div>
          {layout === "simple" ? <B2BSimple q={q} answer={answer} perks={a.b2b.perks} /> : <B2BSeals q={q} answer={answer} perks={a.b2b.perks} />}
        </div>
      </Reveal>
      <Reveal className="relative mx-auto -mt-6 md:-mt-10 max-w-3xl bg-white/90 backdrop-blur ring-1 ring-black/5 shadow-[0_30px_60px_-30px_rgba(43,31,23,.45)] p-6 md:p-10 text-parchment">
        <B2BForm labels={a.b2b.form} light />
      </Reveal>
    </div>
  );
}

/* The two ways to lay out the question and the three benefits (picked in the review dock). */

/** Version A, simple: the question on its own line, the answer under it, the benefits as three framed tags. */
function B2BSimple({ q, answer, perks }: { q: string; answer: string; perks: [string, string][] }) {
  return (
    <>
      <div className="relative mx-auto mt-8 max-w-[44ch] text-center">
        <p className="font-serif text-[1.45rem] leading-[1.5] md:text-[1.9rem] text-[#e6cc94]">{q}</p>
        <div className="mx-auto my-5 h-px w-16 bg-[#c9a25e]/60" aria-hidden />
        <p className="text-[1.05rem] md:text-[1.2rem] leading-[1.85] text-[#efe6d4]/90">{answer}</p>
      </div>
      <dl className="relative mt-12 grid md:grid-cols-3 gap-4 md:gap-5">
        {perks.map(([title, d]) => (
          <div key={title} className="rounded-2xl bg-[#efe6d4]/[.07] ring-1 ring-[#c9a25e]/35 px-5 py-5 text-center backdrop-blur-[2px]">
            <dt className="inline-flex items-center gap-2 font-serif text-[1.3rem] text-[#e6cc94]">
              <span className="w-2 h-2 rotate-45 bg-[#c9a25e]" aria-hidden />
              {title.replace(/:$/, "")}
            </dt>
            <dd className="mt-2 text-[#efe6d4]/85 leading-7">{d}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/**
 * Version B, infographic: the question in a speech bubble with the answer beneath it; the benefits as
 * three sand-gold seals joined by a dotted thread (no icons, just shape and type).
 */
function B2BSeals({ q, answer, perks }: { q: string; answer: string; perks: [string, string][] }) {
  return (
    <>
      <div className="relative mx-auto mt-9 max-w-[40ch] text-center">
        <div className="relative inline-block rounded-[1.6rem] bg-[#efe6d4] text-[#2b1f17] px-6 py-4 md:px-8 md:py-5 shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]">
          <p className="font-serif text-[1.3rem] leading-[1.5] md:text-[1.7rem]">{q}</p>
          {/* the bubble's tail, pointing at the answer */}
          <span aria-hidden className="absolute left-1/2 -bottom-3 -translate-x-1/2 w-6 h-6 rotate-45 bg-[#efe6d4] rounded-sm" />
        </div>
        <p className="mt-8 text-[1.05rem] md:text-[1.2rem] leading-[1.85] text-[#efe6d4]/90">{answer}</p>
      </div>
      <ol className="relative mt-14 grid md:grid-cols-3 gap-10 md:gap-6">
        {/* dotted thread through the three seals */}
        <span aria-hidden className="hidden md:block absolute top-[3.25rem] inset-x-[16%] border-t-2 border-dotted border-[#c9a25e]/55" />
        <span aria-hidden className="md:hidden absolute top-12 bottom-12 left-1/2 border-s-2 border-dotted border-[#c9a25e]/45" />
        {perks.map(([title, d]) => (
          <li key={title} className="relative flex flex-col items-center text-center">
            <span className="relative grid place-items-center w-[6.5rem] h-[6.5rem] rounded-full bg-[radial-gradient(circle_at_35%_30%,#f3dfae,#c9a25e_55%,#8c6a34)] p-[5px] shadow-[0_10px_24px_-8px_rgba(0,0,0,.7),inset_0_2px_3px_rgba(255,255,255,.5)]">
              <span className="grid place-items-center w-full h-full rounded-full bg-[#2b1f17] ring-1 ring-[#f3dfae]/40 px-2">
                <span className="font-serif text-[1.02rem] leading-tight text-[#e6cc94]">{title.replace(/:$/, "")}</span>
              </span>
            </span>
            <p className="relative mt-4 max-w-[26ch] rounded-xl bg-[#2b1f17]/70 px-3 py-1 text-[#efe6d4]/90 leading-7">{d}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ---------- Q&A, with Avishai's photo in the first answer ---------- */
export function FaqBlock({ settings, r2 = false }: { settings: Settings; r2?: boolean }) {
  const a = useAfter();
  const [open, setOpen] = useState<number | null>(r2 ? null : 0);
  const reduce = useReducedMotion();
  const items = a.faq.items(settings.leadTimeDays, settings.freeShippingMinUnits);
  return (
    <div id="faq" className={`scroll-mt-24 mx-auto max-w-3xl px-6 text-parchment ${r2 ? "pt-14 md:pt-20" : "pt-24 md:pt-36"}`}>
      <Reveal><h2 className="font-display text-[2.8rem] md:text-[4.6rem] text-center leading-[1.05]">{a.faq.title}</h2></Reveal>
      <div className={`${r2 ? "mt-7" : "mt-12"} border-t border-parchment/15`}>
        {items.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} className="border-b border-parchment/15">
              <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="w-full flex items-center justify-between gap-6 py-6 text-start font-serif text-[1.25rem] md:text-[1.55rem] hover:text-gold-2 transition-colors">
                {f.q}
                <ChevronDown size={20} className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <motion.div initial={false} animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.45, ease }} className="overflow-hidden">
                {i === 0 ? (
                  <div className="pb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/products/avishai-portrait.webp"
                      alt={a.faq.portraitAlt}
                      loading="lazy"
                      className="w-36 h-44 md:w-40 md:h-52 shrink-0 object-cover [mask-image:radial-gradient(ellipse_50%_50%_at_50%_45%,#000_58%,transparent_100%)]"
                    />
                    <p className="text-[1.05rem] md:text-[1.1rem] leading-[1.9] text-parchment/85">{f.a}</p>
                  </div>
                ) : (
                  <p className="pb-8 text-[1.05rem] md:text-[1.1rem] leading-[1.9] text-parchment/85">{f.a}</p>
                )}
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- contact ---------- */
export function ContactBlock({ settings, r2 = false }: { settings: Settings; r2?: boolean }) {
  const a = useAfter();
  const { t, locale } = useT();
  return (
    <div id="contact" className={`scroll-mt-24 mx-auto max-w-3xl px-6 text-center text-parchment ${r2 ? "py-14 md:py-20" : "py-24 md:py-32"}`}>
      <Reveal>
        <p className="font-serif text-[1.5rem] md:text-[1.9rem]">{a.contact.title}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t.footer.waText)}`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 h-13 px-7 rounded-sm bg-[#25d366] text-white font-medium shadow-[0_12px_28px_-12px_rgba(37,211,102,.8)] hover:brightness-105"
          >
            <WhatsAppIcon size={20} />
            {a.contact.whatsapp}
          </a>
          {hasRealEmail(settings.contactEmail) && (
            <a href={`mailto:${settings.contactEmail}`} className="btn-ghost inline-flex items-center gap-2 h-13 px-7 rounded-sm font-medium bg-night/60">
              <Mail size={18} /> {a.contact.form}
            </a>
          )}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15.5px] text-parchment/80">
          {BUSINESS.phones.map((ph) => (
            <a key={ph.tel} href={`tel:${ph.tel}`} className="inline-flex items-center gap-2 hover:text-gold-2">
              <Phone size={16} className="text-gold-2" />
              <span>{locale === "en" ? ph.en : ph.he}</span>
              <span dir="ltr" className="tabular-nums">{ph.display}</span>
            </a>
          ))}
        </div>
        <p className="mt-2 inline-flex items-center gap-2 text-[15px] text-parchment/70">
          <MapPin size={16} className="text-gold-2" />
          {locale === "en" ? BUSINESS.address.en : BUSINESS.address.he}
        </p>
      </Reveal>
    </div>
  );
}
