import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "./dict";

import {
  BODY_COOKIE, FONT_COOKIE, PLATE_COOKIE, PLATE_DEFAULT, THEME_COOKIE, VERSION_COOKIE,
  isBodyFont, isConcept, isFont, isVersion,
  type BodyFontId, type Concept, type FontId, type Version,
} from "../theme";

export async function getConcept(): Promise<Concept> {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return isConcept(v) ? v : "gallery";
}

/** Default is the new version; the first design stays one click away. */
export async function getVersion(): Promise<Version> {
  const v = (await cookies()).get(VERSION_COOKIE)?.value;
  return isVersion(v) ? v : "after";
}

export async function getFonts(): Promise<{ display: FontId; body: BodyFontId }> {
  const c = await cookies();
  const d = c.get(FONT_COOKIE)?.value;
  const b = c.get(BODY_COOKIE)?.value;
  return { display: isFont(d) ? d : "classic", body: isBodyFont(b) ? b : "heebo" };
}

/** Where the review slider for the corporate-orders plate was left (0–100). */
export async function getPlate(): Promise<number> {
  const n = Number((await cookies()).get(PLATE_COOKIE)?.value);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n) : PLATE_DEFAULT;
}

/** What the page actually renders with: the "after" version is the light concept. */
export async function getView() {
  const [version, concept, fonts, plate] = await Promise.all([getVersion(), getConcept(), getFonts(), getPlate()]);
  return { version, concept: version === "after" ? ("light" as Concept) : concept, savedConcept: concept, fonts, plate };
}

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "he";
}
