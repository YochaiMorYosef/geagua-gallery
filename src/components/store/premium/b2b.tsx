"use client";
import { useState } from "react";
import { Reveal } from "./sections";

const MODELS = ["רחמים", "מקדש", "הלב", "התקווה", "משולב"];

export function B2BPremium() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) return setState("sent");
    const j = await res.json().catch(() => ({}));
    setErrors(j.fieldErrors ?? {});
    setState("error");
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="block text-[13.5px] mb-2 text-parchment/60">{label}</span>
      <input name={name} className="field-dark" aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <span className="block mt-1 text-[13px] text-[#e39a6d]">{errors[name]}</span>}
    </label>
  );

  return (
    <section id="b2b" className="relative bg-night text-parchment scroll-mt-20 border-t border-parchment/5">
      <div className="absolute inset-0 spotlight opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 grid lg:grid-cols-[1fr_1.05fr] gap-16 lg:gap-24">
        <Reveal>
          <p className="text-gold-2/75 text-[15px]">ליחידות, רשויות וארגונים</p>
          <h2 className="mt-4 font-display text-5xl md:text-7xl leading-[1.05]">תשורת הוקרה שמדברת ערכים</h2>
          <p className="mt-8 text-[17px] leading-9 text-parchment/70 font-light max-w-[46ch]">
            ליחידות צבאיות, מפקדים, רשויות מקומיות, משרדי ממשלה, ארגונים ומשלחות מחו״ל שמחפשים מתנה מכובדת ומרגשת, שמדברת בשפה של שליחות ותקווה.
          </p>
          <dl className="mt-12 space-y-8">
            {[
              ["התאמה אישית", "הטבעת סמל יחידה, לוגו ארגון או הקדשה אישית על גבי המסגרת."],
              ["מחיר לכמויות", "מחירים מיוחדים בהזמנה מרוכזת של 10 יחידות ומעלה."],
              ["אספקה מרוכזת", "משלוח ישיר לבסיס, ליחידה או למשרדי הארגון בכל הארץ."],
            ].map(([t, d]) => (
              <div key={t} className="flex gap-5">
                <span className="mt-3 w-8 h-px bg-gold shrink-0" />
                <div>
                  <dt className="font-serif text-2xl">{t}</dt>
                  <dd className="mt-1.5 text-parchment/55 font-light">{d}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative border border-gold/25 bg-night-2/80 backdrop-blur p-7 md:p-10">
            {state === "sent" ? (
              <div className="py-20 text-center">
                <p className="font-display text-4xl gold-text">תודה, הפרטים התקבלו</p>
                <p className="mt-4 text-parchment/65">נחזור אליכם עם הצעת מחיר, בדרך כלל תוך יום עסקים.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5" noValidate>
                <p className="font-serif text-2xl">בקשת הצעת מחיר</p>
                <div className="grid sm:grid-cols-2 gap-5">
                  {field("contactName", "שם איש קשר", { autoComplete: "name", required: true })}
                  {field("phone", "טלפון נייד", { type: "tel", inputMode: "tel", autoComplete: "tel", required: true, dir: "ltr" })}
                </div>
                {field("organization", "שם היחידה / הגוף / הרשות", { required: true })}
                <div className="grid sm:grid-cols-2 gap-5">
                  {field("quantity", "כמות מבוקשת", { type: "number", min: 1, inputMode: "numeric", required: true })}
                  <label className="block">
                    <span className="block text-[13.5px] mb-2 text-parchment/60">דגם</span>
                    <select name="model" className="field-dark" defaultValue="רחמים">{MODELS.map((m) => <option key={m}>{m}</option>)}</select>
                  </label>
                </div>
                <label className="block">
                  <span className="block text-[13.5px] mb-2 text-parchment/60">הערות והקדשות</span>
                  <textarea name="notes" rows={3} className="field-dark" />
                </label>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <button disabled={state === "sending"} className="btn-gold w-full h-13 rounded-sm font-medium text-[16px]">{state === "sending" ? "שולח…" : "שליחה לקבלת הצעת מחיר"}</button>
                {state === "error" && Object.keys(errors).length === 0 && <p className="text-[#e39a6d] text-[14px]">השליחה נכשלה. נסו שוב או כתבו לנו בוואטסאפ.</p>}
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
