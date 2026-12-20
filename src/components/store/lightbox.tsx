"use client";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n/client";

/** Full-screen image viewer: tap the backdrop, the ✕ or press Esc to close. */
export function Lightbox({ src, alt, open, onClose }: { src?: string | null; alt: string; open: boolean; onClose: () => void }) {
  const { locale } = useT();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (typeof document === "undefined" || !src) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-sm grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
        >
          <motion.img
            src={src}
            alt={alt}
            className="max-w-full max-h-[85svh] object-contain shadow-[0_40px_80px_rgba(0,0,0,.8)]"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={onClose}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] end-4 w-11 h-11 rounded-full grid place-items-center bg-white/10 text-white hover:bg-white/20"
            aria-label={locale === "en" ? "Close" : "סגירה"}
          >
            <X size={22} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
