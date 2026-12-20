"use client";
import { AnimatePresence, motion } from "motion/react";
import { Palette, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { THEME_COOKIE, type Concept } from "@/lib/theme";
import { useT } from "@/lib/i18n/client";

const OPTIONS: { id: Concept; he: string; en: string; sub: string; subEn: string; swatch: string[] }[] = [
  { id: "gallery", he: "גלריה", en: "Gallery", sub: "כהה וזהב", subEn: "Dark & gold", swatch: ["#120d09", "#c9a25e", "#efe6d4"] },
  { id: "light", he: "בהיר", en: "Light", sub: "שנהב וברונזה", subEn: "Ivory & bronze", swatch: ["#f8f3ea", "#a07832", "#2b1f17"] },
  { id: "stone", he: "אבן ותכלת", en: "Stone & blue", sub: "אבן ירושלמית", subEn: "Jerusalem stone", swatch: ["#ebe5d9", "#2f5d8a", "#1c2738"] },
];

function applyConcept(c: Concept) {
  document.cookie = `${THEME_COOKIE}=${c}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.dataset.theme = c; // instant, before the server refresh lands
}

/** Floating picker so the client can compare the three design concepts on the live site. */
export function ConceptSwitch({ current }: { current: Concept }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Concept>(current);
  const { locale } = useT();
  const router = useRouter();
  const en = locale === "en";

  const pick = (c: Concept) => {
    setActive(c);
    applyConcept(c);
    router.refresh();
  };

  return (
    <div className="fixed z-40 bottom-[9.5rem] md:bottom-24 end-4 md:end-6 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-[calc(100%+10px)] end-0 w-64 rounded-2xl bg-white text-[#1d2633] shadow-[0_20px_50px_-12px_rgba(0,0,0,.45)] ring-1 ring-black/5 p-2"
            role="dialog"
            aria-label={en ? "Choose a design concept" : "בחירת קונספט עיצובי"}
          >
            <div className="px-3 pt-2 pb-1.5 text-[12.5px] text-[#6b7685]">{en ? "Design concept" : "קונספט עיצובי"}</div>
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                onClick={() => pick(o.id)}
                aria-pressed={active === o.id}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${active === o.id ? "bg-[#f3efe7]" : "hover:bg-[#f6f6f6]"}`}
              >
                <span className="flex -space-x-1.5 rtl:space-x-reverse">
                  {o.swatch.map((c) => <span key={c} className="w-5 h-5 rounded-full ring-2 ring-white" style={{ background: c }} />)}
                </span>
                <span className="flex-1">
                  <span className="block text-[14.5px] font-semibold">{en ? o.en : o.he}</span>
                  <span className="block text-[12px] text-[#6b7685]">{en ? o.subEn : o.sub}</span>
                </span>
                {active === o.id && <span className="w-2 h-2 rounded-full bg-[#e0782f]" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 h-11 rounded-full ps-3 pe-4 bg-white text-[#1d2633] text-[13.5px] font-semibold shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] ring-1 ring-black/5 hover:scale-[1.03] transition-transform"
      >
        <span className="w-7 h-7 rounded-full grid place-items-center bg-[conic-gradient(#120d09_0_33%,#f8f3ea_0_66%,#2f5d8a_0)] text-white">
          {open ? <X size={14} /> : <Palette size={14} className="drop-shadow" />}
        </span>
        {en ? "Concepts" : "קונספטים"}
      </button>
    </div>
  );
}
