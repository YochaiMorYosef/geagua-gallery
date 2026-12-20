import type { Metadata } from "next";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "כניסה – ניהול גלריית געגוע", manifest: "/admin.webmanifest", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main dir="rtl" lang="he" className="min-h-dvh grid place-items-center bg-soil px-5 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30 bg-[url('/textures/furrow.webp')] bg-cover" aria-hidden />
      <div className="relative w-full max-w-sm rounded-lg bg-stone p-8 shadow-2xl">
        <div className="font-serif text-3xl font-bold">גלריית געגוע</div>
        <div className="text-furrow/80 mt-1">כניסה למערכת הניהול</div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
