import { ChevronDown } from "lucide-react";
import type { Settings } from "@/lib/types";

export function Story() {
  const video = process.env.NEXT_PUBLIC_STORY_VIDEO_URL || "https://drive.google.com/file/d/1UzOE4u7pgT6oiFxC9E4PzkCIHSUBHGQW/preview";
  return (
    <section id="story" className="relative bg-soil text-stone overflow-hidden scroll-mt-24">
      <div className="absolute inset-0 opacity-25 bg-[url('/textures/furrow.webp')] bg-cover bg-center" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-soil via-soil/80 to-soil" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-shore">סיפור הגעגוע שלי</h2>
          <div className="mt-8 space-y-5 text-[16.5px] leading-8 text-stone/85 max-w-[58ch]">
            <p>
              הכל התחיל כמתנה לאדם יקר ואהוב, בכיר במערכת הביטחון. רציתי להעניק לו יצירה בעלת משמעות עמוקה, כזו שתהיה עבורו זיכרון חי והוקרה על גודל השליחות שהוא נושא על כתפיו.
            </p>
            <p>
              כתושב העוטף ממושב שובה, אחרי חודשים ארוכים של פינוי בעקבות אסון טבח שמחת תורה התשפ״ד, היה לי ברור שהיצירה חייבת לחבר בין שני קצוות: הכאב על החורבן שעברנו מצד אחד, והחיבור השורשי והבלתי ניתן לניתוק שלנו לארץ ישראל מצד שני.
            </p>
            <p>
              כך נולדה היצירה הראשונה, דגם ׳רחמים׳. מבחינתי, החול מכפר עזה, מגוש קטיף ומירושלים מספר סיפור שלם: השבר של ה-7 באוקטובר הוא חוליה נוספת בשרשרת שמתחילה בחורבן גוש קטיף ובחורבן בית המקדש.
            </p>
          </div>
          <blockquote className="mt-8 verse text-2xl text-shore max-w-[24ch]">״בְּרֶגַע קָטֹן עֲזַבְתִּיךְ וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ״</blockquote>
          <p className="mt-4 text-stone/60 text-[14px]">אבישי כהן, אמן ויוצר, מושב שובה</p>
        </div>
        <div className="relative aspect-[9/16] max-h-[640px] w-full max-w-[360px] mx-auto rounded-sm overflow-hidden ring-1 ring-shore/30 bg-black/40">
          {video ? (
            <iframe src={video} title="סרטון: סיפור גלריית געגוע" allow="autoplay; encrypted-media" allowFullScreen className="absolute inset-0 w-full h-full" loading="lazy" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-stone/50">כאן ישולב הסרטון</div>
          )}
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: "מי עומד מאחורי גלריית געגוע?",
    a: "אני אבישי כהן, אמן-יוצר ויזם, בן 40, חסיד ברסלב, נשוי ואבא לארבעה ילדים מתוקים, תושב מושב שובה שבעוטף עזה. מאז אירועי ה-7 באוקטובר אני חש חיבור עמוק וגעגוע עז לארץ, לאדמה ולירושלים עיר הקודש. התחושות הללו מלוות אותי בתפילותיי ובסטודיו, והיצירות שלפניכם מבטאות את האהבה לארץ ואת האמונה בטוב שעוד יבוא עלינו בע״ה.",
  },
  {
    q: "תוך כמה זמן אקבל את ההזמנה שלי?",
    a: (s: Settings) =>
      `אנחנו בהשקת הסדרה הראשונה במתכונת הזמנה מוקדמת. כל תמונה מורכבת וממוסגרת בעבודת יד במיוחד עבורכם, ולכן זמן האספקה הוא עד ${s.leadTimeDays} ימי עסקים. בהזמנת ${s.freeShippingMinUnits} יחידות ומעלה, המשלוח עם שליח עד הבית ללא עלות.`,
  },
  {
    q: "איך אפשר לדעת שהחול במבחנה אכן נאסף מהמקומות שצוינו?",
    a: "שאלה מצוינת וחשובה. אין בדיקת מעבדה שיכולה להפיק ״תעודת זהות״ גיאוגרפית לחול, ולכן כאן נכנס האמון שבינינו. כאדם מאמין שהיושר והאמת הם נר לרגליו, אני מתחייב שכל החול שתקבלו נאסף על ידי באופן אישי באתרים הללו, וה׳ עדי.",
  },
  {
    q: "התמונה כוללת מבחנות זכוכית. איך היא מוגנת במשלוח?",
    a: "כל יצירה נארזת בקפידה במיגון ייעודי שמותאם למסגרת עומק ולמבחנות זכוכית, ונשלחת באחריות מלאה להגעה שלמה ובטוחה עד פתח הבית.",
  },
  {
    q: "איך מתבצע התשלום?",
    a: "הסליקה באתר מאובטחת ומתבצעת דרך מערכת Grow (Morning) תחת העסק ״עשב בר״. חשבונית מס/קבלה נשלחת אוטומטית למייל.",
  },
];

export function Faq({ settings }: { settings: Settings }) {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 md:py-28 scroll-mt-24">
      <h2 className="font-serif text-4xl md:text-5xl font-bold">שאלות ותשובות</h2>
      <div className="mt-10 divide-y divide-soil/15 border-y border-soil/15">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="shrink-0 transition-transform group-open:rotate-180" size={20} />
            </summary>
            <p className="mt-4 text-[16px] leading-8 text-soil/80">{typeof f.a === "function" ? f.a(settings) : f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="bg-black text-parchment/55 pb-24 md:pb-0 border-t border-gold/15">
      <div className="mx-auto max-w-6xl px-5 py-12 flex flex-col md:flex-row gap-6 md:items-center md:justify-between text-[14px]">
        <div>
          <div className="font-display text-3xl gold-text">גלריית געגוע</div>
          <div className="mt-1">© כל הזכויות שמורות לאבישי כהן – גלריית געגוע, ישראל 2026</div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href={`https://wa.me/${settings.whatsappNumber}`} className="hover:text-gold-2">וואטסאפ</a>
          <a href={`mailto:${settings.contactEmail}`} className="hover:text-gold-2">{settings.contactEmail}</a>
          <a href="/terms" className="hover:text-gold-2">תקנון ומדיניות החזרות</a>
          <a href="/accessibility" className="hover:text-gold-2">הצהרת נגישות</a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ number }: { number: string }) {
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent("שלום, אשמח לשמוע עוד על היצירות של גלריית געגוע")}`}
      target="_blank"
      rel="noopener"
      aria-label="שיחה בוואטסאפ"
      className="fixed z-30 bottom-20 md:bottom-6 left-4 md:left-6 w-13 h-13 rounded-full bg-[#25d366] text-white grid place-items-center shadow-lg hover:scale-105 transition-transform"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
      </svg>
    </a>
  );
}
