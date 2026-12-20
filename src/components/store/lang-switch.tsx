"use client";
import { useSetLocale, useT } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/dict";

export function FlagIL({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 16" className={className} aria-hidden>
      <rect width="22" height="16" fill="#fff" />
      <rect y="1.6" width="22" height="2.2" fill="#0038b8" />
      <rect y="12.2" width="22" height="2.2" fill="#0038b8" />
      <g fill="none" stroke="#0038b8" strokeWidth=".9">
        <path d="M11 4.6 L13.9 9.6 H8.1 Z" />
        <path d="M11 11.4 L8.1 6.4 H13.9 Z" />
      </g>
    </svg>
  );
}

export function FlagUS({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 16" className={className} aria-hidden>
      <rect width="22" height="16" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * (16 / 6.5)} width="22" height={16 / 13} fill="#b22234" />)}
      <rect width="9.6" height="8.6" fill="#3c3b6e" />
      <g fill="#fff">
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={1.3 + (i % 4) * 2.3 + (Math.floor(i / 4) % 2) * 1.1} cy={1.4 + Math.floor(i / 4) * 2.7} r=".55" />)}
      </g>
    </svg>
  );
}

const OPTIONS: { l: Locale; label: string; Flag: typeof FlagIL }[] = [
  { l: "he", label: "עברית", Flag: FlagIL },
  { l: "en", label: "English", Flag: FlagUS },
];

/** Two flag buttons, always visible, so the language choice is obvious. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { locale, t } = useT();
  const set = useSetLocale();
  return (
    <div role="group" aria-label={t.nav.lang} className={`inline-flex items-center gap-1 rounded-full border border-gold/30 p-1 ${className}`}>
      {OPTIONS.map(({ l, label, Flag }) => {
        const active = l === locale;
        return (
          <button
            key={l}
            onClick={() => !active && set(l)}
            aria-pressed={active}
            lang={l}
            title={label}
            className={`inline-flex items-center gap-1.5 h-8 rounded-full px-2.5 text-[13px] transition-colors ${active ? "bg-gold/20 text-gold-2" : "text-parchment/60 hover:text-parchment hover:bg-parchment/5"}`}
          >
            <Flag className="w-[22px] h-4 rounded-[2px] shadow-[0_0_0_1px_rgba(255,255,255,.25)]" />
            <span className="hidden sm:inline">{l === "he" ? "עב" : "EN"}</span>
          </button>
        );
      })}
    </div>
  );
}
