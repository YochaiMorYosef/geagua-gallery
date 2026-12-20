"use client";
import { useEffect, useState } from "react";

const VIALS = [
  { label: "ירושלים", sub: "הר הבית", tex: "/textures/dust.webp", fill: 74 },
  { label: "גוש קטיף", sub: "חולות הים", tex: "/textures/shore.webp", fill: 68 },
  { label: "כפר עזה", sub: "אדמת השדה", tex: "/textures/furrow.webp", fill: 71 },
];

export function Hero() {
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFilled(true), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-10 md:pt-20 md:pb-12 grid md:grid-cols-[1.1fr_1fr] gap-12 md:gap-8 items-center">
        <div>
          <h1 className="font-serif text-[2.6rem] leading-[1.1] md:text-[4.2rem] font-bold text-soil">
            פיסת אדמת ארץ ישראל
            <br />
            אצלכם על הקיר
          </h1>
          <p className="mt-6 text-lg md:text-xl leading-relaxed text-furrow max-w-[36ch]">
            יצירות אמנות בעבודת יד, שבהן פסוקי נחמה, אמונה וגעגוע פוגשים מבחנת חול אמיתי מהר הבית וירושלים, מגוש קטיף ומכפר עזה.
          </p>
          <p className="mt-3 text-[15px] text-furrow/80 max-w-[44ch]">
            מזכרת חיה של זיכרון ותקווה לבית, למשרד, וכמתנת הוקרה בעלת משמעות.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#collection" className="inline-flex h-12 items-center rounded-md bg-soil px-7 text-stone text-[16px] font-medium hover:bg-furrow">
              לבחירת יצירה
            </a>
            <a href="#b2b" className="inline-flex h-12 items-center rounded-md border border-soil/30 px-6 text-[16px] hover:border-soil">
              הזמנה ליחידות וארגונים
            </a>
          </div>
        </div>

        {/* The three soils — the heart of the product */}
        <div className="flex justify-center items-end gap-6 sm:gap-10 md:gap-12" aria-label="שלוש מבחנות חול: ירושלים, גוש קטיף, כפר עזה">
          {VIALS.map((v, i) => (
            <figure key={v.label} className="flex flex-col items-center" style={{ marginBottom: i === 1 ? 28 : 0 }}>
              <div className="cork w-11 sm:w-14 h-6 sm:h-7 -mb-1 relative z-10" />
              <div className="vial w-16 sm:w-20 h-56 sm:h-72">
                <div
                  className="vial-fill"
                  style={{ height: filled ? `${v.fill}%` : "0%", backgroundImage: `url(${v.tex})`, transitionDelay: `${i * 180}ms` }}
                />
              </div>
              <figcaption className="mt-4 text-center">
                <div className="font-serif text-lg font-medium">{v.label}</div>
                <div className="text-[13px] text-furrow/80">{v.sub}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
