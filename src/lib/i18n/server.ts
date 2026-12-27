import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "./dict";

import {
  B2B_COOKIE, BODY_COOKIE, FONT_COOKIE, THEME_COOKIE, VERSE_COOKIE,
  isB2BLayout, isBodyFont, isConcept, isFont, isVerseFont,
  type B2BLayout, type BodyFontId, type Concept, type FontId, type VerseFontId, type Version,
} from "../theme";

export async function getConcept(): Promise<Concept> {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return isConcept(v) ? v : "gallery";
}

/** The first design ("before") was retired; the site always shows the current version. */
export async function getVersion(): Promise<Version> {
  return "after";
}

export async function getFonts(): Promise<{ display: FontId; body: BodyFontId; verse: VerseFontId }> {
  const c = await cookies();
  const d = c.get(FONT_COOKIE)?.value;
  const b = c.get(BODY_COOKIE)?.value;
  const v = c.get(VERSE_COOKIE)?.value;
  return { display: isFont(d) ? d : "classic", body: isBodyFont(b) ? b : "heebo", verse: isVerseFont(v) ? v : "frank" };
}



export async function getB2BLayout(): Promise<B2BLayout> {
  const v = (await cookies()).get(B2B_COOKIE)?.value;
  return isB2BLayout(v) ? v : "seals";
}

/** What the page actually renders with: the "after" version is the light concept. */
export async function getView() {
  const [version, concept, fonts, b2b] = await Promise.all([getVersion(), getConcept(), getFonts(), getB2BLayout()]);
  return { version, concept: version === "after" ? ("light" as Concept) : concept, savedConcept: concept, fonts, b2b };
}

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "he";
}
