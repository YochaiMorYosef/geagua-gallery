"use client";
import { AnimatePresence, motion } from "motion/react";
import { Palette, Sparkles, Type, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BODY_COOKIE, BODY_FONTS, FONTS, FONT_COOKIE, STYLE_COOKIE, THEME_COOKIE, VERSION_COOKIE,
  type AfterStyle, type BodyFontId, type Concept, type FontId, type Version,
} from "@/lib/theme";
import { useT } from "@/lib/i18n/client";

const CONCEPTS: { id: Concept; he: string; en: string; sub: string; subEn: string; swatch: string[] }[] = [
  { id: "gallery", he: "גלריה", en: "Gallery", sub: "כהה וזהב", subEn: "Dark & gold", swatch: ["#120d09", "#c9a25e", "#efe6d4"] },
  { id: "light", he: "בהיר", en: "Light", sub: "שנהב וברונזה", subEn: "Ivory & bronze", swatch: ["#f8f3ea", "#a07832", "#2b1f17"] },
  { id: "stone", he: "אבן ותכלת", en: "Stone & blue", sub: "אבן ירושלמית", subEn: "Jerusalem stone", swatch: ["#ebe5d9", "#2f5d8a", "#1c2738"] },
];

/** Saves the choice and applies it to the page at once (module-level so React's lint rules are happy). */
function apply(cookie: string, value: string, attr?: "font" | "body" | "theme") {
  document.cookie = `${cookie}=${value}; path=/; max-age=31536000; samesite=lax`;
  if (attr) document.documentElement.dataset[attr] = value;
}

type Panel = "font" | "concept" | "style" | null;

const STYLES: { id: AfterStyle; he: string; en: string; sub: string; subEn: string }[] = [
  { id: "a", he: "סגנון א׳ · חלקים נפרדים", en: "Style A · Separate parts", sub: "כל חול בחלק משלו, הרקע נח אחרי הכניסה", subEn: "Each sand in its own part, still after it settles" },
  { id: "b", he: "סגנון ב׳ · חול זורם", en: "Style B · Flowing sand", sub: "החולות נמזגים זה בזה, ותנועה עדינה כמו בטבע", subEn: "Sands melt into each other, with gentle natural motion" },
];

/**
 * Review controls for the client, bottom corner of the site:
 * before/after switch, heading & body font picker, and (in "before") the three concepts.
 */
export function ReviewDock({ version, style, concept, font, body }: { version: Version; style: AfterStyle; concept: Concept; font: FontId; body: BodyFontId }) {
  const { locale } = useT();
  const en = locale === "en";
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [f, setF] = useState<FontId>(font);
  const [b, setB] = useState<BodyFontId>(body);
  const [c, setC] = useState<Concept>(concept);
  const root = useRef<HTMLDivElement>(null);
  // floating buttons step aside while the visitor is filling in a form (see .form-focus in globals.css)
  useEffect(() => {
    const inForm = (t: EventTarget | null) => t instanceof Element && !!t.closest("form");
    const html = document.documentElement;
    const onIn = (e: FocusEvent) => html.classList.toggle("form-focus", inForm(e.target));
    const onOut = (e: FocusEvent) => { if (!inForm(e.relatedTarget)) html.classList.remove("form-focus"); };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("focusin", onIn); document.removeEventListener("focusout", onOut); html.classList.remove("form-focus"); };
  }, []);

  useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setPanel(null); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [panel]);

  const pickVersion = (v: Version) => {
    if (v === version) return;
    apply(VERSION_COOKIE, v);
    setPanel(null);
    router.refresh();
    window.scrollTo({ top: 0 });
  };
  const pickFont = (id: FontId) => { setF(id); apply(FONT_COOKIE, id, "font"); };
  const pickBody = (id: BodyFontId) => { setB(id); apply(BODY_COOKIE, id, "body"); };
  const pickStyle = (id: AfterStyle) => { if (id === style) return; apply(STYLE_COOKIE, id); setPanel(null); router.refresh(); };
  const pickConcept = (id: Concept) => { setC(id); apply(THEME_COOKIE, id, "theme"); router.refresh(); };

  const pill = "inline-flex items-center gap-1.5 h-10 rounded-full px-3.5 bg-white text-[#1d2633] text-[13px] font-semibold shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] ring-1 ring-black/5";

  return (
    <div ref={root} className={`review-dock fixed z-40 bottom-20 md:bottom-6 start-3 md:start-6 print:hidden transition-opacity duration-200`} dir={en ? "ltr" : "rtl"}>
      <AnimatePresence>
        {panel && (
          <motion.div
            key={panel}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-[calc(100%+10px)] start-0 w-[min(20rem,calc(100vw-1.5rem))] max-h-[min(70vh,34rem)] overflow-y-auto rounded-2xl bg-white text-[#1d2633] shadow-[0_20px_50px_-12px_rgba(0,0,0,.45)] ring-1 ring-black/5 p-2"
            role="dialog"
            aria-label={panel === "font" ? (en ? "Choose fonts" : "בחירת גופן") : (en ? "Choose a design concept" : "בחירת קונספט")}
          >
            {panel === "style" ? (
              <>
                <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Design style (same text)" : "סגנון עיצוב (אותו טקסט)"}</div>
                {STYLES.map((o) => (
                  <button key={o.id} onClick={() => pickStyle(o.id)} aria-pressed={style === o.id}
                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${style === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span className={`w-10 h-10 shrink-0 rounded-lg bg-cover bg-center ring-1 ring-black/10 ${o.id === "b" ? "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" : ""}`} style={{ backgroundImage: "url(/textures/shore-sm.webp)" }} />
                    <span className="flex-1">
                      <span className="block text-[14.5px] font-semibold">{en ? o.en : o.he}</span>
                      <span className="block text-[12px] text-[#6b7685]">{en ? o.subEn : o.sub}</span>
                    </span>
                    {style === o.id && <span className="w-2 h-2 shrink-0 rounded-full bg-[#e0782f]" />}
                  </button>
                ))}
              </>
            ) : panel === "font" ? (
              <>
                <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Headings font" : "גופן לכותרות"}</div>
                {FONTS.map((o) => (
                  <button key={o.id} onClick={() => pickFont(o.id)} aria-pressed={f === o.id}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors ${f === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span>
                      <span className="block text-[1.45rem] leading-tight" style={{ fontFamily: `"${o.family}", serif` }}>גלריית געגוע</span>
                      <span className="block text-[11.5px] text-[#6b7685]">{en ? o.en : o.he}</span>
                    </span>
                    {f === o.id && <span className="w-2 h-2 rounded-full bg-[#e0782f]" />}
                  </button>
                ))}
                <div className="mt-2 px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685] border-t border-black/5">{en ? "Body text font" : "גופן לטקסט"}</div>
                {BODY_FONTS.map((o) => (
                  <button key={o.id} onClick={() => pickBody(o.id)} aria-pressed={b === o.id}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors ${b === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span>
                      <span className="block text-[15px]" style={{ fontFamily: `"${o.family}", sans-serif` }}>פיסת אדמת ארץ ישראל אצלכם על הקיר</span>
                      <span className="block text-[11.5px] text-[#6b7685]">{en ? o.en : o.he}</span>
                    </span>
                    {b === o.id && <span className="w-2 h-2 shrink-0 rounded-full bg-[#e0782f]" />}
                  </button>
                ))}
              </>
            ) : (
              <>
                <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Design concept" : "קונספט עיצובי"}</div>
                {CONCEPTS.map((o) => (
                  <button key={o.id} onClick={() => pickConcept(o.id)} aria-pressed={c === o.id}
                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${c === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span className="flex -space-x-1.5 rtl:space-x-reverse">
                      {o.swatch.map((s) => <span key={s} className="w-5 h-5 rounded-full ring-2 ring-white" style={{ background: s }} />)}
                    </span>
                    <span className="flex-1">
                      <span className="block text-[14.5px] font-semibold">{en ? o.en : o.he}</span>
                      <span className="block text-[12px] text-[#6b7685]">{en ? o.subEn : o.sub}</span>
                    </span>
                    {c === o.id && <span className="w-2 h-2 rounded-full bg-[#e0782f]" />}
                  </button>
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* on narrow phones the pills wrap upward instead of running into the WhatsApp button */}
      <div className="flex flex-wrap-reverse items-center gap-2 max-w-[calc(100vw-6.5rem)] md:max-w-none">
        {/* before / after */}
        <div className="inline-flex h-10 rounded-full bg-white p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] ring-1 ring-black/5" role="group" aria-label={en ? "Version" : "גרסה"}>
          {(["before", "after"] as Version[]).map((v) => (
            <button key={v} onClick={() => pickVersion(v)} aria-pressed={version === v}
              className={`px-3 rounded-full text-[12.5px] font-semibold transition-colors ${version === v ? "bg-[#1d2633] text-white" : "text-[#4b5563] hover:bg-[#f3f4f6]"}`}>
              {v === "before" ? "BEFORE" : "AFTER"}
            </button>
          ))}
        </div>
        <button onClick={() => setPanel(panel === "font" ? null : "font")} aria-expanded={panel === "font"} className={pill}>
          {panel === "font" ? <X size={15} /> : <Type size={15} />}
          {en ? "Font" : "גופן"}
        </button>
        {version === "after" && (
          <button onClick={() => setPanel(panel === "style" ? null : "style")} aria-expanded={panel === "style"} className={pill}>
            {panel === "style" ? <X size={15} /> : <Sparkles size={15} />}
            {en ? `Style ${style.toUpperCase()}` : `סגנון ${style === "a" ? "א׳" : "ב׳"}`}
          </button>
        )}
        {version === "before" && (
          <button onClick={() => setPanel(panel === "concept" ? null : "concept")} aria-expanded={panel === "concept"} className={pill}>
            {panel === "concept" ? <X size={15} /> : <Palette size={15} />}
            {en ? "Concepts" : "קונספטים"}
          </button>
        )}
      </div>
    </div>
  );
}
