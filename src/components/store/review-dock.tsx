"use client";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Landmark, Type, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  B2B_COOKIE, FONTS, FONT_COOKIE, THEME_COOKIE, VERSE_COOKIE, VERSE_FONTS,
  type B2BLayout, type Concept, type FontId, type VerseFontId, type Version,
} from "@/lib/theme";
import { useT } from "@/lib/i18n/client";

const CONCEPTS: { id: Concept; he: string; en: string; sub: string; subEn: string; swatch: string[] }[] = [
  { id: "gallery", he: "גלריה", en: "Gallery", sub: "כהה וזהב", subEn: "Dark & gold", swatch: ["#120d09", "#c9a25e", "#efe6d4"] },
  { id: "light", he: "בהיר", en: "Light", sub: "שנהב וברונזה", subEn: "Ivory & bronze", swatch: ["#f8f3ea", "#a07832", "#2b1f17"] },
  { id: "stone", he: "אבן ותכלת", en: "Stone & blue", sub: "אבן ירושלמית", subEn: "Jerusalem stone", swatch: ["#ebe5d9", "#2f5d8a", "#1c2738"] },
];

/** Saves the choice and applies it to the page at once (module-level so React's lint rules are happy). */
function apply(cookie: string, value: string, attr?: "font" | "verse" | "theme") {
  document.cookie = `${cookie}=${value}; path=/; max-age=31536000; samesite=lax`;
  if (attr) document.documentElement.dataset[attr] = value;
}

type Panel = "font" | "verse" | "concept" | null;


/**
 * Review controls for the client, bottom corner of the site:
 * before/after switch, heading & body font picker, and (in "before") the three concepts.
 */
export function ReviewDock({ version, b2b, concept, font, verse }: { version: Version; b2b: B2BLayout; concept: Concept; font: FontId; verse: VerseFontId }) {
  const { locale } = useT();
  const en = locale === "en";
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [f, setF] = useState<FontId>(font);
  const [v, setV] = useState<VerseFontId>(verse);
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

  const pickFont = (id: FontId) => { setF(id); apply(FONT_COOKIE, id, "font"); };
  const pickVerse = (id: VerseFontId) => { setV(id); apply(VERSE_COOKIE, id, "verse"); };
  // corporate-orders layout: flips between the two versions and jumps to that part of the page
  const flipB2B = () => {
    apply(B2B_COOKIE, b2b === "simple" ? "seals" : "simple");
    router.refresh();
    document.getElementById("b2b")?.scrollIntoView({ behavior: "smooth" });
  };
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
            aria-label={panel === "font" ? (en ? "Headings font" : "גופן לכותרות") : panel === "verse" ? (en ? "Verses font" : "גופן לפסוקים") : (en ? "Choose a design concept" : "בחירת קונספט")}
          >
            {panel === "font" ? (
              <>
                <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Headings and the name by the logo" : "גופן לכותרות ולשם שליד הלוגו"}</div>
                {FONTS.map((o) => (
                  <button key={o.id} onClick={() => pickFont(o.id)} aria-pressed={f === o.id}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors ${f === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span>
                      <span className="block text-[1.5rem] leading-tight" style={{ fontFamily: `"${o.family}", serif`, fontWeight: o.weight }}>גלריית געגוע</span>
                      <span className="block text-[11.5px] text-[#6b7685]">{en ? o.en : o.he}</span>
                    </span>
                    {f === o.id && <span className="w-2 h-2 rounded-full bg-[#e0782f]" />}
                  </button>
                ))}
              </>
            ) : panel === "verse" ? (
              <>
                <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Verses on the works" : "גופן לפסוקים"}</div>
                {VERSE_FONTS.map((o) => (
                  <button key={o.id} onClick={() => pickVerse(o.id)} aria-pressed={v === o.id}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors ${v === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}>
                    <span>
                      <span dir="rtl" className="block text-[1.3rem] leading-snug" style={{ fontFamily: `"${o.family}", serif`, fontWeight: o.weight }}>וְכָל דָּבָר יֵשׁ לוֹ לֵב</span>
                      <span className="block text-[11.5px] text-[#6b7685]">{en ? o.en : o.he}</span>
                    </span>
                    {v === o.id && <span className="w-2 h-2 shrink-0 rounded-full bg-[#e0782f]" />}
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
        <button onClick={() => setPanel(panel === "font" ? null : "font")} aria-expanded={panel === "font"} className={pill}>
          {panel === "font" ? <X size={15} /> : <Type size={15} />}
          {en ? "Headings font" : "גופן כותרות"}
        </button>
        <button onClick={() => setPanel(panel === "verse" ? null : "verse")} aria-expanded={panel === "verse"} className={pill}>
          {panel === "verse" ? <X size={15} /> : <BookOpen size={15} />}
          {en ? "Verses font" : "גופן פסוקים"}
        </button>
        {version === "after" && (
          <button onClick={flipB2B} className={pill} title={en ? "Switch the corporate-orders layout" : "החלפת תצוגת הרכישה המוסדית"}>
            <Landmark size={15} />
            {en ? `Corporate ${b2b === "simple" ? "A" : "B"}` : `מוסדי ${b2b === "simple" ? "א׳" : "ב׳"}`}
          </button>
        )}
      </div>
    </div>
  );
}
