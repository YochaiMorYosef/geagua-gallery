"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LayoutGrid, LogOut, Package, Receipt, Settings, Users, type LucideIcon } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import type { TileColor } from "./ui";

const ITEMS: { href: string; label: string; short?: string; icon: LucideIcon; color: TileColor }[] = [
  { href: "/admin", label: "דשבורד", icon: LayoutGrid, color: "orange" },
  { href: "/admin/orders", label: "עסקאות והזמנות", short: "הזמנות", icon: Receipt, color: "blue" },
  { href: "/admin/products", label: "מוצרים ומלאי", short: "מלאי", icon: Package, color: "green" },
  { href: "/admin/leads", label: "פניות מוסדיות", short: "פניות", icon: Users, color: "purple" },
  { href: "/admin/settings", label: "הגדרות", icon: Settings, color: "gray" },
];

export function AdminNav({ user }: { user: string }) {
  const raw = usePathname();
  const path = raw.startsWith("/admin") ? raw : `/admin${raw === "/" ? "" : raw}`;
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <>
      {/* desktop: floating icon rail */}
      <aside className="hidden md:flex sticky top-4 m-4 me-0 h-[calc(100dvh-2rem)] w-[76px] shrink-0 flex-col items-center rounded-[26px] bg-white py-5 shadow-[0_1px_2px_rgba(16,24,40,.04),0_8px_24px_-12px_rgba(16,24,40,.1)]">
        <Link href="/admin" className="font-display text-[1.35rem] leading-none text-[#b07d06]" title="גלריית געגוע">געגוע</Link>
        <div className="mt-1 text-[9px] tracking-wide text-[#98a2b0]">GALLERY</div>
        <nav className="mt-6 flex flex-col items-center gap-2.5">
          {ITEMS.map(({ href, label, icon: Icon, color }) => {
            const on = active(href);
            return (
              <Link key={href} href={href} title={label} aria-label={label} className="group relative">
                <span className={`tile ${on ? "bg-[#e0782f] text-white shadow-[0_8px_18px_-8px_rgba(224,120,47,.9)]" : `tile-${color}`} w-11 h-11 transition-transform group-hover:scale-105`}>
                  <Icon size={20} strokeWidth={1.9} />
                </span>
                <span className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-[calc(100%+12px)] whitespace-nowrap rounded-lg bg-[#141c27] px-2.5 py-1.5 text-[12.5px] text-white opacity-0 group-hover:opacity-100 transition-opacity">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-2.5">
          <a href="/" target="_blank" title="לאתר החנות" aria-label="לאתר החנות" className="tile tile-yellow w-11 h-11"><ExternalLink size={18} /></a>
          <form action={logoutAction}>
            <button title={`יציאה (${user})`} aria-label="יציאה" className="tile tile-gray w-11 h-11 hover:bg-[#e3e7ec]"><LogOut size={18} /></button>
          </form>
        </div>
      </aside>

      {/* mobile: top bar + app-style bottom tabs */}
      <div className="md:hidden sticky top-0 z-30 bg-[#f3f5f7]/90 backdrop-blur h-14 px-4 flex items-center justify-between pt-[env(safe-area-inset-top)]">
        <span className="font-display text-xl text-[#b07d06]">גלריית געגוע</span>
        <form action={logoutAction}><button aria-label="יציאה" className="tile tile-gray w-9 h-9"><LogOut size={16} /></button></form>
      </div>
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-30 rounded-[22px] bg-white shadow-[0_10px_30px_-10px_rgba(16,24,40,.25)] grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map(({ href, label, short, icon: Icon, color }) => {
          const on = active(href);
          return (
            <Link key={href} href={href} className="flex flex-col items-center justify-center gap-1 h-[68px] text-[11px]">
              <span className={`tile w-9 h-9 ${on ? "bg-[#e0782f] text-white" : `tile-${color}`}`}><Icon size={18} strokeWidth={1.9} /></span>
              <span className={on ? "text-[#141c27] font-semibold" : "text-[#6b7685]"}>{short ?? label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
