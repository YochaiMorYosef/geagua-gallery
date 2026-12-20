import type { Metadata } from "next";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "כניסה – ניהול גלריית געגוע", manifest: "/admin.webmanifest", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main dir="rtl" lang="he" className="adm min-h-dvh grid place-items-center px-5">
      <div className="adm-card w-full max-w-sm p-8">
        <span className="tile tile-orange w-12 h-12 font-display text-2xl">ג</span>
        <div className="mt-5 text-[1.7rem] font-bold tracking-tight text-[#141c27]">גלריית געגוע</div>
        <div className="text-[#6b7685] mt-1">כניסה למערכת הניהול</div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
