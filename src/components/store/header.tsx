"use client";
import { useHydrated } from "./use-hydrated";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./cart-store";
import { useT } from "@/lib/i18n/client";
import { LangSwitch } from "./lang-switch";

export function Header({ announcement, solid = false }: { announcement: string; solid?: boolean }) {
  const { t, locale } = useT();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const mounted = useHydrated();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const count = mounted ? lines.reduce((s, l) => s + l.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 text-parchment">
      <div className="bg-black/60 text-gold-2/90 text-center text-[12.5px] h-8 leading-8 px-4 truncate">{announcement}</div>
      <div className={`transition-[background,border-color,backdrop-filter] duration-500 border-b ${scrolled || solid ? "bg-night/95 backdrop-blur-md border-gold/15" : "bg-transparent border-transparent"}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          <Link href="/" className={`font-display leading-none gold-text whitespace-nowrap ${locale === "en" ? "text-[1.45rem] sm:text-[1.6rem]" : "text-[1.55rem] sm:text-[1.75rem]"}`}>
            {locale === "en" ? "Geagua Gallery" : "גלריית געגוע"}
          </Link>
          <nav className="hidden lg:flex items-center gap-8 text-[15px] text-parchment/75">
            <Link href="/#collection" className="hover:text-gold-2 transition-colors">{t.nav.collection}</Link>
            <Link href="/#story" className="hover:text-gold-2 transition-colors">{t.nav.story}</Link>
            <Link href="/#b2b" className="hover:text-gold-2 transition-colors">{t.nav.b2b}</Link>
            <Link href="/#faq" className="hover:text-gold-2 transition-colors">{t.nav.faq}</Link>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LangSwitch />
            <button onClick={() => setOpen(true)} className="relative inline-flex items-center gap-2 rounded-full btn-ghost px-3 sm:px-4 h-10 text-[14.5px]" aria-label={t.nav.cartAria(count)}>
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              {count > 0 && <span className="absolute -top-1.5 -end-1.5 min-w-5 h-5 px-1 rounded-full bg-gold text-night text-xs font-semibold grid place-items-center tabular-nums">{count}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
