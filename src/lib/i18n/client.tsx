"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, dicts, dirOf, type Dict, type Locale } from "./dict";

const Ctx = createContext<{ locale: Locale; t: Dict }>({ locale: "he", t: dicts.he });

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, t: dicts[locale] }}>{children}</Ctx.Provider>;
}
export const useT = () => useContext(Ctx);

export function useSetLocale() {
  const router = useRouter();
  return (l: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l;
    document.documentElement.dir = dirOf(l);
    // on the /en or /he links the address itself sets the language, so step off it
    const m = window.location.pathname.match(/^\/(en|he)(\/.*)?$/);
    if (m) router.replace((m[2] || "/") + window.location.search + window.location.hash);
    else router.refresh();
  };
}
