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
  appleWebApp: { capable: true, title: "געגוע ניהול", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/admin-192.png" },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const mock = dataMode() === "mock" || env.paymentProvider() === "mock";
  return (
    <div dir="rtl" lang="he" className="min-h-dvh bg-[#f6f3ee] text-soil md:flex">
      <AdminNav user={user} />
      <div className="flex-1 min-w-0 pb-24 md:pb-10">
        {mock && (
          <div className="bg-amber-100 text-amber-900 text-[13px] px-5 py-1.5">
            מצב הדגמה: {dataMode() === "mock" ? "נתונים מקומיים עם היסטוריית דמו" : "Supabase"} • תשלום {env.paymentProvider() === "mock" ? "מדומה" : "Grow"}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
