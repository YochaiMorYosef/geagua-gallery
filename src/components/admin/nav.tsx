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

/** text that fades in only while the rail is open */
function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`min-w-0 whitespace-nowrap text-[14.5px] opacity-0 translate-x-1 transition-[opacity,transform] duration-200 group-hover/rail:opacity-100 group-hover/rail:translate-x-0 group-hover/rail:delay-100 group-focus-within/rail:opacity-100 group-focus-within/rail:translate-x-0 motion-reduce:transition-none ${className}`}>
      {children}
    </span>
  );
}

export function AdminNav({ user }: { user: string }) {
  const raw = usePathname();
  const path = raw.startsWith("/admin") ? raw : `/admin${raw === "/" ? "" : raw}`;
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <>
      {/* desktop: icon rail that opens into a labeled menu on hover/focus.
          The outer box keeps 76px in the layout so the page never shifts; the panel overlays. */}
      <div className="hidden md:block sticky top-4 m-4 me-0 h-[calc(100dvh-2rem)] w-[76px] shrink-0 z-40">
        <aside className="group/rail absolute inset-y-0 start-0 flex w-[76px] flex-col overflow-hidden rounded-[26px] bg-white px-4 py-5 shadow-[0_1px_2px_rgba(16,24,40,.04),0_8px_24px_-12px_rgba(16,24,40,.1)] transition-[width,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:w-[244px] focus-within:w-[244px] hover:shadow-[0_1px_2px_rgba(16,24,40,.05),0_24px_48px_-16px_rgba(16,24,40,.28)] focus-within:shadow-[0_1px_2px_rgba(16,24,40,.05),0_24px_48px_-16px_rgba(16,24,40,.28)] motion-reduce:transition-none">
          <Link href="/admin" className="flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#e0782f]/50" aria-label="גלריית געגוע – דשבורד">
            <span className="flex w-11 shrink-0 flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/mark.webp" alt="" width={250} height={242} className="h-11 w-auto" />
            </span>
            <Label>
              <span className="block text-[15px] font-semibold text-[#141c27]">גלריית געגוע</span>
              <span className="block text-[12px] text-[#6b7685]">מערכת ניהול</span>
            </Label>
          </Link>
          <nav className="mt-6 flex flex-col gap-2.5">
            {ITEMS.map(({ href, label, icon: Icon, color }) => {
              const on = active(href);
              return (
                <Link key={href} href={href} aria-label={label} aria-current={on ? "page" : undefined}
                  className={`group/item flex items-center gap-3 rounded-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#e0782f]/50 ${on ? "bg-[#fdf1e8]" : "hover:bg-[#f3f5f7]"}`}>
                  <span className={`tile ${on ? "bg-[#e0782f] text-white shadow-[0_8px_18px_-8px_rgba(224,120,47,.9)]" : `tile-${color}`} h-11 w-11 shrink-0 transition-transform group-hover/item:scale-105`}>
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <Label className={on ? "font-semibold text-[#141c27]" : "text-[#3a4554]"}>{label}</Label>
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto flex flex-col gap-2.5">
            <a href="/" target="_blank" aria-label="לאתר החנות" className="group/item flex items-center gap-3 rounded-[14px] outline-none hover:bg-[#f3f5f7] focus-visible:ring-2 focus-visible:ring-[#e0782f]/50">
              <span className="tile tile-yellow h-11 w-11 shrink-0"><ExternalLink size={18} /></span>
              <Label className="text-[#3a4554]">לאתר החנות</Label>
            </a>
            <form action={logoutAction}>
              <button aria-label="יציאה" className="group/item flex w-full items-center gap-3 rounded-[14px] text-start outline-none hover:bg-[#f3f5f7] focus-visible:ring-2 focus-visible:ring-[#e0782f]/50">
                <span className="tile tile-gray h-11 w-11 shrink-0"><LogOut size={18} /></span>
                <Label className="text-[#3a4554]">יציאה <span className="text-[12px] text-[#98a2b0]">({user})</span></Label>
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* mobile: top bar + app-style bottom tabs */}
      <div className="md:hidden sticky top-0 z-30 bg-[#f3f5f7]/90 backdrop-blur h-14 px-4 flex items-center justify-between pt-[env(safe-area-inset-top)]">
        <span className="inline-flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.webp" alt="" width={250} height={242} className="h-9 w-auto" />
          <span className="font-display text-xl text-[#b07d06]">גלריית געגוע</span>
        </span>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" aria-label="לאתר החנות" className="tile tile-yellow w-9 h-9"><ExternalLink size={16} /></a>
          <form action={logoutAction}><button aria-label="יציאה" className="tile tile-gray w-9 h-9"><LogOut size={16} /></button></form>
        </div>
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
