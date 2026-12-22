import type { Product } from "../types";
import type { Locale } from "./dict";

/** English copy for the catalog. Hebrew stays in the DB (editable in admin); English falls back to these. */
const EN: Record<string, Partial<Pick<Product, "name" | "verseSource" | "description" | "sandOrigins" | "dimensions" | "depth">> & { verseEn: string }> = {
  rachamim: {
    name: "Ga'agua · Longing",
    verseEn: "“For a small moment have I forsaken thee; but with great mercies will I gather thee.”",
    verseSource: "Isaiah 54:7",
    description: "Finely hand-cut white bristol over gold bristol, with a Temple gate motif. Holds three vials of real sand: from Jerusalem, Gush Katif and Kfar Aza. Set in a deep frame in antique bronze-gold.",
    sandOrigins: ["Jerusalem", "Gush Katif", "Kfar Aza"],
    dimensions: "26×26 cm", depth: "3 cm",
  },
  mikdash: {
    name: "Mikdash · Sanctuary",
    verseEn: "“And let them make me a sanctuary; that I may dwell among them.”",
    verseSource: "Exodus 25:8",
    description: "Hand-cut white bristol over gold bristol, with a Temple gate motif. Holds a vial of real sand from the Temple Mount, Jerusalem. Set in a deep frame in antique bronze-gold.",
    sandOrigins: ["Temple Mount"], dimensions: "23×28 cm", depth: "3 cm",
  },
  halev: {
    name: "HaLev · The Heart",
    verseEn: "“Everything has a heart, and the whole world too has a heart.”",
    verseSource: "Sippurei Ma'asiyot • Rebbe Nachman of Breslov",
    description: "Hand-cut white bristol over gold bristol, with a Temple gate motif. Holds a vial of real sand from the Temple Mount, Jerusalem. Set in a deep frame in antique bronze-gold.",
    sandOrigins: ["Temple Mount"], dimensions: "23×28 cm", depth: "3 cm",
  },
  hatikva: {
    name: "HaTikva · The Hope",
    verseEn: "“To be a free people in our land, the land of Zion and Jerusalem.”",
    verseSource: "Israel's national anthem • Naftali Herz Imber",
    description: "Hand-cut white bristol over sky-blue bristol, with an Israeli flag motif. Holds a vial of real sand from Jerusalem. Set in a deep frame in modern silver.",
    sandOrigins: ["Jerusalem"], dimensions: "22×28 cm", depth: "3 cm",
  },
};

export type LocalizedProduct = Product & { verseTranslation?: string };

export function localizeProduct(p: Product, l: Locale): LocalizedProduct {
  if (l === "he") return p;
  const e = EN[p.id];
  if (!e) return p;
  const { verseEn, ...rest } = e;
  return { ...p, ...rest, verseTranslation: verseEn };
}
