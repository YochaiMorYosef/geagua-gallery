import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "./dict";

import {
  BODY_COOKIE, FONT_COOKIE, STYLE_COOKIE, THEME_COOKIE, VERSION_COOKIE,
  isAfterStyle, isBodyFont, isConcept, isFont, isVersion,
  type AfterStyle, type BodyFontId, type Concept, type FontId, type Version,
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

/** Default: the flowing style, which answers the notes on the sand seams and motion. */
export async function getAfterStyle(): Promise<AfterStyle> {
  const v = (await cookies()).get(STYLE_COOKIE)?.value;
  return isAfterStyle(v) ? v : "b";
}

/** What the page actually renders with: the "after" version is the light concept. */
export async function getView() {
  const [version, concept, fonts, style] = await Promise.all([getVersion(), getConcept(), getFonts(), getAfterStyle()]);
  return { version, concept: version === "after" ? ("light" as Concept) : concept, savedConcept: concept, fonts, style };
}

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "he";
}
