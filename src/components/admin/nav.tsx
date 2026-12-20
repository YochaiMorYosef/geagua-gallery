"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Package, Receipt, Settings, Users } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "דשבורד", icon: LayoutDashboard },
  { href: "/admin/orders", label: "הזמנות", icon: Receipt },
  { href: "/admin/products", label: "מוצרים ומלאי", short: "מלאי", icon: Package },
  { href: "/admin/leads", label: "פניות מוסדיות", short: "פניות", icon: Users },
  { href: "/admin/settings", label: "הגדרות", icon: Settings },
];

export function AdminNav({ user }: { user: string }) {
  const raw = usePathname();
  const path = raw.startsWith("/admin") ? raw : `/admin${raw === "/" ? "" : raw}`;
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <>
      {/* desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-soil text-stone/80 min-h-dvh sticky top-0 h-dvh">
        <div className="px-6 h-16 flex items-center font-serif text-xl font-bold text-shore">גלריית געגוע</div>
        <nav className="flex-1 px-3 space-y-1">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-md px-3 h-11 text-[15px] ${active(href) ? "bg-stone/10 text-stone" : "hover:bg-stone/5"}`}>
              <Icon size={18} /> {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone/10 text-[13px] flex items-center justify-between">
          <span>{user}</span>
          <form action={logoutAction}><button className="inline-flex items-center gap-1.5 hover:text-stone"><LogOut size={15} /> יציאה</button></form>
        </div>
        <a href="/" target="_blank" className="px-6 pb-5 text-[13px] hover:text-stone">לאתר החנות ↗</a>
      </aside>

      {/* mobile: top bar + app-style bottom tabs */}
      <div className="md:hidden sticky top-0 z-30 bg-soil text-stone h-14 px-4 flex items-center justify-between pt-[env(safe-area-inset-top)]">
        <span className="font-serif text-lg font-bold text-shore">גלריית געגוע</span>
        <form action={logoutAction}><button aria-label="יציאה" className="p-2"><LogOut size={18} /></button></form>
      </div>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-soil/10 grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map(({ href, label, short, icon: Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] ${active(href) ? "text-bronze font-semibold" : "text-soil/60"}`}>
            <Icon size={21} />
            {short ?? label}
          </Link>
        ))}
      </nav>
    </>
  );
}
