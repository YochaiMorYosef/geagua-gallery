"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import { useT } from "@/lib/i18n/client";
import { BUSINESS, hasRealEmail } from "@/lib/business";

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
          <div className="mt-2 leading-6 flex flex-wrap justify-center md:justify-start gap-x-3">
            <span>{locale === "en" ? BUSINESS.address.en : BUSINESS.address.he}</span>
            {BUSINESS.phones.map((ph) => (
              <a key={ph.tel} href={`tel:${ph.tel}`} className="hover:text-gold-2 whitespace-nowrap tabular-nums" dir="ltr">{ph.display}</a>
            ))}
          </div>
        </div>
        <nav className="flex flex-col items-center gap-1 md:flex-row md:flex-wrap md:gap-x-6 md:gap-y-2">
          <a href={`https://wa.me/${settings.whatsappNumber}`} className={link}>{t.footer.whatsapp}</a>
          {hasRealEmail(settings.contactEmail) && <a href={`mailto:${settings.contactEmail}`} className={link} dir="ltr">{settings.contactEmail}</a>}
          <Link href="/terms" className={link}>{t.footer.terms}</Link>
          <Link href="/accessibility" className={link}>{t.footer.a11y}</Link>
        </nav>
      </div>
    </footer>
  );
}

const WA_PATH = "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z";

/** The WhatsApp glyph (ring + phone), in the current text colour. */
export function WhatsAppIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden className={className}>
      <path d={WA_PATH} />
    </svg>
  );
}

/**
 * WhatsApp button: small and quiet, in the site's bronze rather than WhatsApp green.
 * On desktop it waits for a little scrolling, so it never covers the film's sound button.
 */
export function WhatsAppFab({ number, green = false }: { number: string; green?: boolean }) {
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
      className={`wa-fab fixed z-30 bottom-20 md:bottom-6 end-4 md:end-6 grid place-items-center w-11 h-11 rounded-full ${green ? "bg-[#25d366] text-white ring-1 ring-white/70 shadow-[0_8px_18px_-6px_rgba(18,140,74,.7)] hover:bg-[#1ebe5b]" : "bg-[#a0805a] text-[#f8f3ea] ring-1 ring-[#f8f3ea]/50 shadow-[0_6px_16px_-6px_rgba(60,40,20,.55)] hover:bg-[#8c6a34]"} hover:-translate-y-0.5 transition-[opacity,transform,background-color] duration-300 ${shown ? "" : "md:opacity-0 md:pointer-events-none md:translate-y-3"}`}
    >
      <WhatsAppIcon size={20} />
    </a>
  );
}
