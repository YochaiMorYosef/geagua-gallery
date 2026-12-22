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

/** Heading-font options for the client to compare. "classic" = what the site shipped with. */
export const FONT_COOKIE = "gg_font";
export const FONTS = [
  { id: "classic", he: "בלפייר (המקורי)", en: "Bellefair (original)", family: "Bellefair" },
  { id: "frank", he: "פרנק רוהל", en: "Frank Ruhl", family: "Frank Ruhl Libre" },
  { id: "noto", he: "נוטו סריף", en: "Noto Serif", family: "Noto Serif Hebrew Variable" },
  { id: "david", he: "דוד", en: "David Libre", family: "David Libre" },
  { id: "bona", he: "בונה נובה", en: "Bona Nova", family: "Bona Nova" },
  { id: "miriam", he: "מרים", en: "Miriam Libre", family: "Miriam Libre" },
  { id: "suez", he: "סואץ", en: "Suez One", family: "Suez One" },
  { id: "secular", he: "סקולר", en: "Secular One", family: "Secular One" },
  { id: "karantina", he: "קרנטינה", en: "Karantina", family: "Karantina" },
  { id: "amatic", he: "אמטיק (כתב יד)", en: "Amatic (hand)", family: "Amatic SC" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];
export const isFont = (v: unknown): v is FontId => FONTS.some((f) => f.id === v);

/** Body-text font options. */
export const BODY_COOKIE = "gg_body";
export const BODY_FONTS = [
  { id: "heebo", he: "חיבו (המקורי)", en: "Heebo (original)", family: "Heebo Variable" },
  { id: "assistant", he: "אסיסטנט", en: "Assistant", family: "Assistant Variable" },
  { id: "rubik", he: "רוביק", en: "Rubik", family: "Rubik Variable" },
] as const;
export type BodyFontId = (typeof BODY_FONTS)[number]["id"];
export const isBodyFont = (v: unknown): v is BodyFontId => BODY_FONTS.some((f) => f.id === v);
