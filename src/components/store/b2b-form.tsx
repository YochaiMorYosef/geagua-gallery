"use client";
import { useState } from "react";

const MODELS = ["רחמים", "מקדש", "הלב", "התקווה", "משולב"];

export function B2BSection() {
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
      <span className="block text-[14px] mb-1.5">{label}</span>
      <input name={name} className="field-input" aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <span className="block mt-1 text-[13px] text-warn">{errors[name]}</span>}
    </label>
  );

  return (
    <section id="b2b" className="relative bg-stone-2 scroll-mt-24">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28 grid md:grid-cols-[1fr_1.1fr] gap-12 md:gap-20">
        <div>
          <h2 className="font-serif text-4xl md:text-5xl font-bold leading-tight">רכישה מוסדית ומתנות הוקרה</h2>
          <p className="mt-6 text-[17px] leading-8 text-soil/85 max-w-[46ch]">
            מחפשים תשורת הוקרה שמדברת בשפה של ערכים, שליחות ותקווה? היצירות מותאמות ליחידות צבאיות, מפקדים, רשויות מקומיות, משרדי ממשלה, ארגונים ומשלחות מחו״ל.
          </p>
          <dl className="mt-10 space-y-6">
            {[
              ["התאמה אישית", "הטבעת סמל יחידה, לוגו ארגון או הקדשה אישית על גבי המסגרת."],
              ["מחיר לכמויות", "מחירים מיוחדים בהזמנה מרוכזת של 10 יחידות ומעלה."],
              ["אספקה מרוכזת", "משלוח ישיר לבסיס, ליחידה או למשרדי הארגון בכל הארץ."],
            ].map(([t, d]) => (
              <div key={t} className="border-r-2 border-bronze pr-4">
                <dt className="font-serif text-xl font-medium">{t}</dt>
                <dd className="mt-1 text-[15px] text-soil/75">{d}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-stone rounded-md p-6 md:p-8 shadow-[0_1px_0_rgba(43,31,23,.08)] ring-1 ring-soil/10">
          {state === "sent" ? (
            <div className="py-16 text-center">
              <p className="font-serif text-3xl font-bold">הפרטים התקבלו</p>
              <p className="mt-3 text-soil/80">נחזור אליכם עם הצעת מחיר בהקדם, בדרך כלל תוך יום עסקים.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              <p className="font-serif text-xl">לקבלת הצעת מחיר מוסדית השאירו פרטים ונחזור אליכם בהקדם</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {field("contactName", "שם איש קשר", { autoComplete: "name", required: true })}
                {field("phone", "טלפון נייד", { type: "tel", inputMode: "tel", autoComplete: "tel", required: true, dir: "ltr" })}
              </div>
              {field("organization", "שם היחידה / הגוף / הרשות", { required: true })}
              <div className="grid sm:grid-cols-2 gap-4">
                {field("quantity", "כמות מבוקשת", { type: "number", min: 1, inputMode: "numeric", required: true })}
                <label className="block">
                  <span className="block text-[14px] mb-1.5">דגם</span>
                  <select name="model" className="field-input" defaultValue="רחמים">
                    {MODELS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="block text-[14px] mb-1.5">הערות והקדשות</span>
                <textarea name="notes" rows={3} className="field-input" />
              </label>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <button disabled={state === "sending"} className="w-full h-12 rounded-md bg-soil text-stone font-medium hover:bg-furrow disabled:opacity-60">
                {state === "sending" ? "שולח…" : "שליחה לקבלת הצעת מחיר"}
              </button>
              {state === "error" && Object.keys(errors).length === 0 && <p className="text-warn text-[14px]">השליחה נכשלה. נסו שוב או כתבו לנו בוואטסאפ.</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
