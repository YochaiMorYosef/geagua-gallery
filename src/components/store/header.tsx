"use client";
import { useHydrated } from "./use-hydrated";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./cart-store";

export function Header({ announcement, solid = false }: { announcement: string; solid?: boolean }) {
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
        <div className="mx-auto max-w-7xl px-6 h-18 flex items-center justify-between gap-4">
          <Link href="/" className="font-display text-[1.75rem] leading-none gold-text">גלריית געגוע</Link>
          <nav className="hidden md:flex items-center gap-9 text-[15px] text-parchment/75">
            <Link href="/#collection" className="hover:text-gold-2 transition-colors">הקולקציה</Link>
            <Link href="/#story" className="hover:text-gold-2 transition-colors">הסיפור</Link>
            <Link href="/#b2b" className="hover:text-gold-2 transition-colors">לארגונים</Link>
            <Link href="/#faq" className="hover:text-gold-2 transition-colors">שאלות</Link>
          </nav>
          <button onClick={() => setOpen(true)} className="relative inline-flex items-center gap-2 rounded-full btn-ghost px-4 h-10 text-[14.5px]" aria-label={`סל הקניות, ${count} פריטים`}>
            <ShoppingBag size={17} />
            <span className="hidden sm:inline">הסל שלי</span>
            {count > 0 && <span className="absolute -top-1.5 -left-1.5 min-w-5 h-5 px-1 rounded-full bg-gold text-night text-xs font-semibold grid place-items-center tabular-nums">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
