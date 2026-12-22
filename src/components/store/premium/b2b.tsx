"use client";
import { useState } from "react";
import { useCatalog } from "../catalog-context";
import { useT } from "@/lib/i18n/client";
import { Reveal } from "./sections";

// API values stay Hebrew; labels follow the active language.
const MODEL_IDS: { value: string; id?: string }[] = [
  { value: "געגוע", id: "rachamim" },
  { value: "מקדש", id: "mikdash" },
  { value: "הלב", id: "halev" },
  { value: "התקווה", id: "hatikva" },
  { value: "משולב" },
];

export type B2BLabels = { formTitle: string; contactName: string; phone: string; org: string; qty: string; model: string; notes: string; send: string };

/** The quote-request form, shared by both versions of the page. */
export function B2BForm({ labels, light = false }: { labels: B2BLabels; light?: boolean }) {
  const { t } = useT();
  const { products } = useCatalog();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) return setState("sent");
    const j = await res.json().catch(() => ({}));
    const fe: Record<string, string> = {};
    for (const k of Object.keys(j.fieldErrors ?? {})) fe[k] = t.b2b.errors[k] ?? j.fieldErrors[k];
    setErrors(fe);
    setState("error");
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="block text-[13.5px] mb-2 text-parchment/60">{label}</span>
      <input name={name} className="field-dark" aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <span className="block mt-1 text-[13px] text-alert">{errors[name]}</span>}
    </label>
  );

  if (state === "sent")
    return (
      <div className="py-20 text-center">
        <p className="font-display text-4xl gold-text">{t.b2b.sentTitle}</p>
        <p className="mt-4 text-parchment/65">{t.b2b.sentSub}</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <p className={light ? "font-serif text-xl leading-8" : "font-serif text-2xl"}>{labels.formTitle}</p>
      <div className="grid sm:grid-cols-2 gap-5">
        {field("contactName", labels.contactName, { autoComplete: "name", required: true })}
        {field("phone", labels.phone, { type: "tel", inputMode: "tel", autoComplete: "tel", required: true, dir: "ltr" })}
      </div>
      {field("organization", labels.org, { required: true })}
      <div className="grid sm:grid-cols-2 gap-5">
        {field("quantity", labels.qty, { type: "number", min: 1, inputMode: "numeric", required: true })}
        <label className="block">
          <span className="block text-[13.5px] mb-2 text-parchment/60">{labels.model}</span>
          <select name="model" className="field-dark" defaultValue="געגוע">
            {MODEL_IDS.map((m) => (
              <option key={m.value} value={m.value}>{m.id ? products.find((p) => p.id === m.id)?.name ?? m.value : t.b2b.combined}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="block text-[13.5px] mb-2 text-parchment/60">{labels.notes}</span>
        <textarea name="notes" rows={3} className="field-dark" />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button disabled={state === "sending"} className="btn-gold w-full h-13 rounded-sm font-medium text-[16px]">{state === "sending" ? t.b2b.sending : labels.send}</button>
      {state === "error" && Object.keys(errors).length === 0 && <p className="text-alert text-[14px]">{t.b2b.fail}</p>}
    </form>
  );
}

export function B2BPremium() {
  const { t } = useT();
  return (
    <section id="b2b" className="relative bg-night text-parchment scroll-mt-20 border-t border-parchment/5">
      <div className="absolute inset-0 spotlight opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 grid lg:grid-cols-[1fr_1.05fr] gap-16 lg:gap-24">
        <Reveal>
          <p className="text-gold-2/75 text-[15px]">{t.b2b.eyebrow}</p>
          <h2 className="mt-4 font-display text-5xl md:text-7xl leading-[1.05]">{t.b2b.title}</h2>
          <p className="mt-8 text-[17px] leading-9 text-parchment/70 font-light max-w-[46ch]">{t.b2b.sub}</p>
          <dl className="mt-12 space-y-8">
            {t.b2b.perks.map(([title, d]) => (
              <div key={title} className="flex gap-5">
                <span className="mt-3 w-8 h-px bg-gold shrink-0" />
                <div>
                  <dt className="font-serif text-2xl">{title}</dt>
                  <dd className="mt-1.5 text-parchment/55 font-light">{d}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative border border-gold/25 bg-night-2/80 backdrop-blur p-7 md:p-10">
            <B2BForm labels={t.b2b} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
