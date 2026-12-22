import type { Metadata, Viewport } from "next";
import "@fontsource/frank-ruhl-libre/400.css";
import "@fontsource/frank-ruhl-libre/500.css";
import "@fontsource/frank-ruhl-libre/700.css";
import "@fontsource-variable/heebo";
import "@fontsource/bellefair/400.css";
import "@fontsource-variable/rubik";
import "@fontsource-variable/assistant";
import "@fontsource-variable/noto-serif-hebrew";
import "@fontsource/david-libre/400.css";
import "@fontsource/david-libre/500.css";
import "@fontsource/bona-nova/400.css";
import "@fontsource/bona-nova/700.css";
import "@fontsource/miriam-libre/400.css";
import "@fontsource/miriam-libre/600.css";
import "@fontsource/suez-one/400.css";
import "@fontsource/secular-one/400.css";
import "@fontsource/karantina/400.css";
import "@fontsource/karantina/700.css";
import "@fontsource/amatic-sc/700.css";
import "./globals.css";
import { getLocale, getView } from "@/lib/i18n/server";
import { dirOf } from "@/lib/i18n/dict";

export async function generateMetadata(): Promise<Metadata> {
  const l = await getLocale();
  return l === "en"
    ? {
        title: "Gaagua Gallery – A piece of the Land of Israel on your wall",
        description: "Handmade artworks pairing verses of comfort with vials of real sand from the Temple Mount, Jerusalem, Gush Katif and Kfar Aza.",
        openGraph: { title: "Gaagua Gallery", description: "A piece of the Land of Israel on your wall", locale: "en_US", type: "website" },
      }
    : {
        title: "גלריית געגוע – פיסת אדמת ארץ ישראל אצלכם על הקיר",
        description: "יצירות אמנות בעבודת יד המשלבות פסוקי נחמה ומבחנות חול אמיתי מהר הבית, ירושלים, גוש קטיף וכפר עזה.",
        openGraph: { title: "גלריית געגוע", description: "פיסת אדמת ארץ ישראל אצלכם על הקיר", locale: "he_IL", type: "website" },
      };
}

export const viewport: Viewport = { themeColor: "#120d09" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [l, view] = await Promise.all([getLocale(), getView()]);
  return (
    <html lang={l} dir={dirOf(l)} data-theme={view.concept} data-version={view.version} data-font={view.fonts.display} data-body={view.fonts.body}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
