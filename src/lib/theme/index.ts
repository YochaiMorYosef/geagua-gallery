export type Concept = "gallery" | "light" | "stone";
export const CONCEPTS: Concept[] = ["gallery", "light", "stone"];
export const THEME_COOKIE = "gg_theme";
export const isConcept = (v: unknown): v is Concept => v === "gallery" || v === "light" || v === "stone";
export const THEME_COLOR: Record<Concept, string> = { gallery: "#120d09", light: "#f8f3ea", stone: "#ebe5d9" };

/** Review mode: "before" = the first design, "after" = the version with Avishai's notes (light concept). */
export type Version = "before" | "after";
export const VERSION_COOKIE = "gg_ver";
export const isVersion = (v: unknown): v is Version => v === "before" || v === "after";


/** Corporate-orders layout (same words): "simple" = question + framed tags, "seals" = speech bubble + gold seals. */
export type B2BLayout = "simple" | "seals";
export const B2B_COOKIE = "gg_b2b";
export const isB2BLayout = (v: unknown): v is B2BLayout => v === "simple" || v === "seals";

/**
 * Headings + the name beside the logo. Open-licence stand-ins for FB Tako (a thin, delicate
 * serif) until a web licence is sorted; "classic" (Bellefair) is the closest and the default.
 */
export const FONT_COOKIE = "gg_font";
export const FONTS = [
  { id: "classic", he: "בלפייר (הכי דומה)", en: "Bellefair (closest)", family: "Bellefair", weight: 400 },
  { id: "frank", he: "פרנק רוהל דק", en: "Frank Ruhl light", family: "Frank Ruhl Libre Variable", weight: 350 },
  { id: "bona", he: "בונה נובה", en: "Bona Nova", family: "Bona Nova", weight: 400 },
  { id: "david", he: "דוד", en: "David Libre", family: "David Libre", weight: 400 },
  { id: "noto", he: "נוטו סריף דק", en: "Noto Serif light", family: "Noto Serif Hebrew Variable", weight: 300 },
] as const;
export type FontId = (typeof FONTS)[number]["id"];
export const isFont = (v: unknown): v is FontId => FONTS.some((f) => f.id === v);

/** Quoted verses. Stand-ins for FB Livorna (a bold traditional serif); Frank Ruhl 800 is the closest. */
export const VERSE_COOKIE = "gg_verse";
export const VERSE_FONTS = [
  { id: "frank", he: "פרנק רוהל עבה (הכי דומה)", en: "Frank Ruhl bold (closest)", family: "Frank Ruhl Libre Variable", weight: 800 },
  { id: "david", he: "דוד עבה", en: "David Libre bold", family: "David Libre", weight: 700 },
  { id: "noto", he: "נוטו סריף עבה", en: "Noto Serif bold", family: "Noto Serif Hebrew Variable", weight: 700 },
  { id: "bona", he: "בונה נובה עבה", en: "Bona Nova bold", family: "Bona Nova", weight: 700 },
  { id: "suez", he: "סואץ", en: "Suez One", family: "Suez One", weight: 400 },
] as const;
export type VerseFontId = (typeof VERSE_FONTS)[number]["id"];
export const isVerseFont = (v: unknown): v is VerseFontId => VERSE_FONTS.some((f) => f.id === v);

/** Body-text font options. */
export const BODY_COOKIE = "gg_body";
export const BODY_FONTS = [
  { id: "heebo", he: "חיבו (המקורי)", en: "Heebo (original)", family: "Heebo Variable" },
  { id: "assistant", he: "אסיסטנט", en: "Assistant", family: "Assistant Variable" },
  { id: "rubik", he: "רוביק", en: "Rubik", family: "Rubik Variable" },
] as const;
export type BodyFontId = (typeof BODY_FONTS)[number]["id"];
export const isBodyFont = (v: unknown): v is BodyFontId => BODY_FONTS.some((f) => f.id === v);
