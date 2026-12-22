"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import { useT } from "@/lib/i18n/client";

export function Footer({ settings }: { settings: Settings }) {
  const { t, locale } = useT();
  const link = "hover:text-gold-2 py-1";
  return (
    // extra bottom room on phones so the floating buttons never cover the details
    <footer className="site-footer bg-black text-parchment/55 pb-36 md:pb-0 border-t border-gold/15">
      <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col items-center text-center md:text-start md:flex-row gap-8 md:items-center md:justify-between text-[14px]">
        <div>
          <div className="font-display text-3xl gold-text">{locale === "en" ? "Gaagua Gallery" : "גלריית געגוע"}</div>
          <div className="mt-2 leading-6 max-w-[34ch] md:max-w-none">{t.footer.rights}</div>
        </div>
        <nav className="flex flex-col items-center gap-1 md:flex-row md:flex-wrap md:gap-x-6 md:gap-y-2">
          <a href={`https://wa.me/${settings.whatsappNumber}`} className={link}>{t.footer.whatsapp}</a>
          <a href={`mailto:${settings.contactEmail}`} className={link} dir="ltr">{settings.contactEmail}</a>
          <Link href="/terms" className={link}>{t.footer.terms}</Link>
          <Link href="/accessibility" className={link}>{t.footer.a11y}</Link>
        </nav>
      </div>
    </footer>
  );
}

/**
 * WhatsApp button: green, set in a rim of real sand, with light from above and a warm shadow so it
 * reads slightly 3D. On desktop it waits for a little scrolling, so it never covers the film's sound button.
 */
export function WhatsAppFab({ number }: { number: string }) {
  const { t } = useT();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const on = () => setShown(window.scrollY > 140);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(t.footer.waText)}`}
      target="_blank"
      rel="noopener"
      aria-label={t.footer.waAria}
      className={`wa-fab group fixed z-30 bottom-20 md:bottom-6 end-4 md:end-6 w-[3.6rem] h-[3.6rem] rounded-full p-[3px] bg-[url('/textures/shore-sm.webp')] bg-cover bg-center shadow-[0_14px_28px_-10px_rgba(60,40,20,.65),0_3px_6px_rgba(60,40,20,.25)] transition-[opacity,transform] duration-300 hover:-translate-y-0.5 ${shown ? "" : "md:opacity-0 md:pointer-events-none md:translate-y-3"}`}
    >
      {/* sand rim: a fine gold line on the inside edge */}
      <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-[#a07832]/50" aria-hidden />
      <span className="relative grid w-full h-full place-items-center rounded-full text-white bg-[radial-gradient(circle_at_35%_28%,#5fe79a_0%,#25d366_42%,#14975a_100%)] shadow-[inset_0_2px_3px_rgba(255,255,255,.55),inset_0_-4px_8px_rgba(8,70,40,.45)]">
        {/* soft highlight, like light on a glazed stone */}
        <span className="absolute top-[12%] left-1/2 -translate-x-1/2 w-[58%] h-[30%] rounded-full bg-gradient-to-b from-white/45 to-transparent" aria-hidden />
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden className="relative drop-shadow-[0_1px_1.5px_rgba(0,60,30,.55)] transition-transform group-hover:scale-110">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
        </svg>
      </span>
    </a>
  );
}
