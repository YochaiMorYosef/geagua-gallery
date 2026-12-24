import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { dataMode } from "@/lib/db";
import { env } from "@/lib/env";
import { AdminNav } from "@/components/admin/nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "ניהול – גלריית געגוע",
  manifest: "/admin.webmanifest",
  robots: { index: false },
  appleWebApp: { capable: true, title: "געגוע ניהול", statusBarStyle: "default" },
  icons: { apple: "/icons/admin-192.png" },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const mock = dataMode() === "mock" || env.paymentProvider() === "mock";
  return (
    <div dir="rtl" lang="he" className="adm min-h-dvh md:flex">
      <AdminNav user={user} />
      <div className="flex-1 min-w-0 pb-28 md:pb-10">
        {mock && (
          <div className="mx-4 md:mx-8 mt-4 rounded-full bg-[#fdf3d6] text-[#8a6205] text-[12.5px] px-4 py-1.5 inline-flex">
            מצב הדגמה: {dataMode() === "mock" ? "נתונים מקומיים עם היסטוריית דמו" : "Supabase"} • תשלום {env.paymentProvider() === "mock" ? "מדומה" : env.paymentProvider() === "morning" ? "מורנינג" : "Grow"}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
