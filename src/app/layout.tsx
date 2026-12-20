import type { Metadata, Viewport } from "next";
import "@fontsource/frank-ruhl-libre/400.css";
import "@fontsource/frank-ruhl-libre/500.css";
import "@fontsource/frank-ruhl-libre/700.css";
import "@fontsource-variable/heebo";
import "@fontsource/bellefair/400.css";
import "@fontsource-variable/rubik";
import "./globals.css";
import { getConcept, getLocale } from "@/lib/i18n/server";
import { dirOf } from "@/lib/i18n/dict";

export async function generateMetadata(): Promise<Metadata> {
  const l = await getLocale();
  return l === "en"
    ? {
        title: "Geagua Gallery – A piece of the Land of Israel on your wall",
        description: "Handmade artworks pairing verses of comfort with vials of real sand from the Temple Mount, Jerusalem, Gush Katif and Kfar Aza.",
        openGraph: { title: "Geagua Gallery", description: "A piece of the Land of Israel on your wall", locale: "en_US", type: "website" },
      }
    : {
        title: "גלריית געגוע – פיסת אדמת ארץ ישראל אצלכם על הקיר",
        description: "יצירות אמנות בעבודת יד המשלבות פסוקי נחמה ומבחנות חול אמיתי מהר הבית, ירושלים, גוש קטיף וכפר עזה.",
        openGraph: { title: "גלריית געגוע", description: "פיסת אדמת ארץ ישראל אצלכם על הקיר", locale: "he_IL", type: "website" },
      };
}

export const viewport: Viewport = { themeColor: "#120d09" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [l, concept] = await Promise.all([getLocale(), getConcept()]);
  return (
    <html lang={l} dir={dirOf(l)} data-theme={concept}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
