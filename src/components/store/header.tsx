"use client";
import { useHydrated } from "./use-hydrated";
import { BookOpenText, Images, Landmark, Menu, MessagesSquare, Phone, ShoppingBag, X, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./cart-store";
import { useT } from "@/lib/i18n/client";
import { LangSwitch } from "./lang-switch";
import { afterDicts } from "@/lib/i18n/after";

const MENU_ICONS: Record<string, LucideIcon> = {
  "/#collection": Images,
  "/#story": BookOpenText,
  "/#b2b": Landmark,
  "/#faq": MessagesSquare,
  "/#contact": Phone,
};

/** Gold medallion icon for the mobile menu: spins in once, then glows when the row is touched. */
function MenuIcon({ href, i }: { href: string; i: number }) {
  const Icon = MENU_ICONS[href];
  if (!Icon) return null;
  return (
    <motion.span
      aria-hidden
      className="relative shrink-0 w-12 h-12 rounded-full grid place-items-center text-gold-2 bg-gradient-to-br from-gold/25 to-gold/5 ring-1 ring-gold/50 shadow-[0_6px_18px_-8px_rgba(160,120,50,.8)] transition-transform group-active:scale-95"
      initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
      animate={{ rotate: 0, scale: 1, opacity: 1 }}
      transition={{ delay: 0.12 + i * 0.07, type: "spring", stiffness: 260, damping: 16 }}
    >
      <span className="absolute inset-1 rounded-full border border-dashed border-gold/35" />
      <Icon size={21} strokeWidth={1.6} />
    </motion.span>
  );
}

/** Logo mark + name, side by side. */
function Brand({ big = false }: { big?: boolean }) {
  const { locale } = useT();
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark.webp" alt="" width={250} height={242} className={big ? "h-12 w-auto" : "h-10 sm:h-12 w-auto"} />
      <span className={`font-display leading-none gold-text whitespace-nowrap ${locale === "en" ? "text-[1.35rem] sm:text-[1.6rem]" : "text-[1.55rem] sm:text-[1.85rem]"}`}>
        {locale === "en" ? "Gaagua Gallery" : "גלריית געגוע"}
      </span>
    </span>
  );
}

export function Header({ announcement, solid = false, after = false }: { announcement: string; solid?: boolean; after?: boolean }) {
  const { t, locale } = useT();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const mounted = useHydrated();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.documentElement.classList.remove("menu-open");
    };
  }, [menuOpen]);
  // Close the menu first (it locks page scroll), then scroll to the section.
  const goTo = (e: React.MouseEvent, href: string) => {
    setMenuOpen(false);
    if (window.location.pathname !== "/") return; // other pages: normal navigation to /#section
    e.preventDefault();
    const id = href.split("#")[1];
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
    }, 60);
  };
  const links = after ? afterDicts[locale].nav : [
    { href: "/#collection", label: t.nav.collection },
    { href: "/#film", label: locale === "en" ? "Film" : "הסרטון" },
    { href: "/#story", label: t.nav.story },
    { href: "/#b2b", label: t.nav.b2b },
    { href: "/#faq", label: t.nav.faq },
  ];
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const count = mounted ? lines.reduce((s, l) => s + l.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 text-parchment">
      <div className="ann-bar bg-black/60 text-gold-2/90 text-center text-[12.5px] h-8 leading-8 px-4 truncate">{announcement}</div>
      <div className={`transition-[background,border-color,backdrop-filter] duration-500 border-b ${scrolled || solid ? "bg-night/95 backdrop-blur-md border-gold/15" : "bg-transparent border-transparent"}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
          <button onClick={() => setMenuOpen(true)} className="lg:hidden -ms-2 w-10 h-10 grid place-items-center rounded-full text-gold-2 hover:bg-parchment/5" aria-label={locale === "en" ? "Open menu" : "פתיחת תפריט"} aria-expanded={menuOpen}>
            <Menu size={22} />
          </button>
          {after ? (
            <Link href="/" aria-label={locale === "en" ? "Gaagua Gallery – home" : "גלריית געגוע – לדף הבית"}><Brand /></Link>
          ) : (
            <Link href="/" className={`font-display leading-none gold-text whitespace-nowrap ${locale === "en" ? "text-[1.45rem] sm:text-[1.6rem]" : "text-[1.55rem] sm:text-[1.75rem]"}`}>
              {locale === "en" ? "Gaagua Gallery" : "גלריית געגוע"}
            </Link>
          )}
          </div>
          <nav className={`hidden lg:flex items-center text-parchment/75 ${after ? "gap-6 xl:gap-8 text-[15.5px]" : "gap-8 text-[15px]"}`}>
            {links.map((l) => <Link key={l.href} href={l.href} className="hover:text-gold-2 transition-colors">{l.label}</Link>)}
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
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-50 bg-night/98 backdrop-blur-md flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={locale === "en" ? "Menu" : "תפריט"}
          >
            <div className="absolute inset-0 spotlight opacity-60 pointer-events-none" aria-hidden />
            <div className="relative h-[104px] px-4 flex items-end pb-[16px] justify-between">
              {after ? <Brand big /> : <span className="font-display text-[1.55rem] leading-10 gold-text">{locale === "en" ? "Gaagua Gallery" : "גלריית געגוע"}</span>}
              <button onClick={() => setMenuOpen(false)} className="w-10 h-10 grid place-items-center rounded-full text-gold-2 hover:bg-parchment/5" aria-label={locale === "en" ? "Close menu" : "סגירת תפריט"}>
                <X size={24} />
              </button>
            </div>
            <nav className="relative flex-1 px-8 pt-8 flex flex-col gap-2">
              {links.map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.35 }}>
                  <Link href={l.href} onClick={(e) => goTo(e, l.href)} className={`group flex items-center gap-4 py-3 font-display text-parchment hover:text-gold-2 border-b border-parchment/10 ${after ? "text-[2rem]" : "text-4xl"}`}>
                    {after && <MenuIcon href={l.href} i={i} />}
                    {l.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="relative px-8 pb-[max(2rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-4">
              <LangSwitch />
              <button onClick={() => { setMenuOpen(false); setOpen(true); }} className="btn-gold h-12 px-6 rounded-sm inline-flex items-center gap-2 font-medium">
                <ShoppingBag size={17} /> {t.nav.cart}{count > 0 ? ` (${count})` : ""}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
