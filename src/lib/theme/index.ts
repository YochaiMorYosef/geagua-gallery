export type Concept = "gallery" | "light" | "stone";
export const CONCEPTS: Concept[] = ["gallery", "light", "stone"];
export const THEME_COOKIE = "gg_theme";
export const isConcept = (v: unknown): v is Concept => v === "gallery" || v === "light" || v === "stone";
export const THEME_COLOR: Record<Concept, string> = { gallery: "#120d09", light: "#f8f3ea", stone: "#ebe5d9" };
