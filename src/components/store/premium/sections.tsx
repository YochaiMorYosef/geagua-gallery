"use client";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { Settings } from "@/lib/types";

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
  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 md:pt-40 text-center">
      <Reveal>
        <p className="text-gold-2/75 text-[15px]">קולקציית ההשקה</p>
        <h2 className="mt-4 font-display text-5xl md:text-7xl text-parchment">ארבעה דגמים של זיכרון, געגוע ותקווה</h2>
        <p className="mt-7 mx-auto max-w-[58ch] text-parchment/65 text-[17px] leading-8 font-light">
          כל יצירה בנויה ממגזרת נייר עדינה בעבודת יד, שמשמשת רקע למבחנת זכוכית שקופה החתומה בפקק שעם, ובתוכה חול אמיתי מאדמת הארץ.
        </p>
      </Reveal>
    </div>
  );
}

const CRAFT = [
  { t: "החול נאסף ביד", d: "בהר הבית ובירושלים, בגוש קטיף ובכפר עזה. כל מבחנה ממולאת אחת-אחת." },
  { t: "הנייר נגזר ביד", d: "שתי שכבות בריסטול, לבן על גבי זהב או תכלת, בעיטור שער המקדש או דגל ישראל." },
  { t: "היצירה ממוסגרת עבורכם", d: "מסגרת עומק של 3 ס״מ, אריזת מיגון ייעודית ומשלוח באחריות מלאה." },
];

export function Craft() {
  return (
    <section className="relative bg-night text-parchment py-28 md:py-36 border-t border-parchment/5">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal><h2 className="font-display text-5xl md:text-6xl">איך נולדת יצירה</h2></Reveal>
        <ol className="mt-16 grid md:grid-cols-3 gap-12 md:gap-10">
          {CRAFT.map((c, i) => (
            <Reveal key={c.t} delay={i * 0.15}>
              <li className="relative pr-0">
                <span className="font-display text-7xl gold-text leading-none">{i + 1}</span>
                <div className="hairline mt-6 mb-6 !bg-gradient-to-l from-gold/60 to-transparent" />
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

const CHAIN = [
  { k: "חורבן בית המקדש", d: "הגעגוע הראשון, שמלווה את העם אלפי שנים." },
  { k: "חורבן גוש קטיף", d: "אדמה שנעזבה, וזיכרון שנשאר חי." },
  { k: "שמחת תורה התשפ״ד", d: "השבר של ה-7 באוקטובר בעוטף, בכפר עזה ובמושב שובה." },
  { k: "״וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ״", d: "האמונה שכל הטוב עוד לפנינו.", hope: true },
];

export function StoryPremium() {
  const video = process.env.NEXT_PUBLIC_STORY_VIDEO_URL || "https://drive.google.com/file/d/1UzOE4u7pgT6oiFxC9E4PzkCIHSUBHGQW/preview";
  return (
    <section id="story" className="relative bg-night-2 text-parchment overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 opacity-[.18] bg-[url('/textures/furrow.webp')] bg-cover bg-center" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-night via-night-2/90 to-night" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 grid lg:grid-cols-[1.2fr_1fr] gap-16 lg:gap-24">
        <div>
          <Reveal>
            <p className="text-gold-2/75 text-[15px]">אבישי כהן, אמן ויוצר, מושב שובה</p>
            <h2 className="mt-4 font-display text-5xl md:text-7xl">סיפור הגעגוע שלי</h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 space-y-6 text-[17px] leading-9 text-parchment/75 font-light max-w-[58ch]">
            <p>הכל התחיל כמתנה לאדם יקר ואהוב, בכיר במערכת הביטחון. רציתי להעניק לו יצירה בעלת משמעות עמוקה, כזו שתהיה עבורו זיכרון חי והוקרה על גודל השליחות שהוא נושא על כתפיו.</p>
            <p>כתושב העוטף ממושב שובה, אחרי חודשים ארוכים של פינוי, היה לי ברור שהיצירה חייבת לחבר בין שני קצוות: הכאב על החורבן שעברנו, והחיבור השורשי והבלתי ניתן לניתוק שלנו לארץ ישראל.</p>
            <p>כך נולד דגם ׳רחמים׳. החול מכפר עזה, מגוש קטיף ומירושלים מספר סיפור שלם, של שרשרת אחת.</p>
          </Reveal>

          <ol className="mt-16 relative border-r border-gold/25 pr-8 space-y-10 max-w-xl">
            {CHAIN.map((c, i) => (
              <Reveal key={c.k} delay={i * 0.12}>
                <li className="relative">
                  <span className={`absolute -right-[37px] top-2 w-2.5 h-2.5 rounded-full ${c.hope ? "bg-gold shadow-[0_0_18px_4px_rgba(201,162,94,.6)]" : "bg-parchment/40"}`} />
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
                <iframe src={video} title="סרטון: סיפור גלריית געגוע" allow="autoplay; encrypted-media" allowFullScreen className="absolute inset-0 w-full h-full" loading="lazy" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-parchment/40">כאן ישולב הסרטון</div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "מי עומד מאחורי גלריית געגוע?", a: "אני אבישי כהן, אמן-יוצר ויזם, בן 40, חסיד ברסלב, נשוי ואבא לארבעה ילדים מתוקים, תושב מושב שובה שבעוטף עזה. מאז אירועי ה-7 באוקטובר אני חש חיבור עמוק וגעגוע עז לארץ, לאדמה ולירושלים עיר הקודש. התחושות הללו מלוות אותי בתפילותיי ובסטודיו, והיצירות שלפניכם מבטאות את האהבה לארץ ואת האמונה בטוב שעוד יבוא עלינו בע״ה." },
  { q: "תוך כמה זמן אקבל את ההזמנה שלי?", a: (s: Settings) => `אנחנו בהשקת הסדרה הראשונה במתכונת הזמנה מוקדמת. כל תמונה מורכבת וממוסגרת בעבודת יד במיוחד עבורכם, ולכן זמן האספקה הוא עד ${s.leadTimeDays} ימי עסקים. בהזמנת ${s.freeShippingMinUnits} יחידות ומעלה, המשלוח עם שליח עד הבית ללא עלות.` },
  { q: "איך אפשר לדעת שהחול במבחנה אכן נאסף מהמקומות שצוינו?", a: "שאלה מצוינת וחשובה. אין בדיקת מעבדה שיכולה להפיק ״תעודת זהות״ גיאוגרפית לחול, ולכן כאן נכנס האמון שבינינו. כאדם מאמין שהיושר והאמת הם נר לרגליו, אני מתחייב שכל החול שתקבלו נאסף על ידי באופן אישי באתרים הללו, וה׳ עדי." },
  { q: "התמונה כוללת מבחנות זכוכית. איך היא מוגנת במשלוח?", a: "כל יצירה נארזת בקפידה במיגון ייעודי שמותאם למסגרת עומק ולמבחנות זכוכית, ונשלחת באחריות מלאה להגעה שלמה ובטוחה עד פתח הבית." },
  { q: "איך מתבצע התשלום?", a: "הסליקה באתר מאובטחת ומתבצעת דרך מערכת Grow (Morning) תחת העסק ״עשב בר״. חשבונית מס/קבלה נשלחת אוטומטית למייל." },
];

export function FaqPremium({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  return (
    <section id="faq" className="bg-night text-parchment py-28 md:py-36 scroll-mt-20">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal><h2 className="font-display text-5xl md:text-6xl text-center">שאלות ותשובות</h2></Reveal>
        <div className="mt-14 border-t border-parchment/10">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-parchment/10">
                <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="w-full flex items-center justify-between gap-6 py-6 text-right font-serif text-xl md:text-2xl hover:text-gold-2 transition-colors">
                  {f.q}
                  <ChevronDown size={20} className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <motion.div initial={false} animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.45, ease }} className="overflow-hidden">
                  <p className="pb-7 text-parchment/65 leading-8 font-light">{typeof f.a === "function" ? f.a(settings) : f.a}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
