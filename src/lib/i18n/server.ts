import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "./dict";

import { THEME_COOKIE, isConcept, type Concept } from "../theme";

export async function getConcept(): Promise<Concept> {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return isConcept(v) ? v : "gallery";
}

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "he";
}
