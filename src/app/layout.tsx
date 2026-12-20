import type { Metadata, Viewport } from "next";
import "@fontsource/frank-ruhl-libre/400.css";
import "@fontsource/frank-ruhl-libre/500.css";
import "@fontsource/frank-ruhl-libre/700.css";
import "@fontsource-variable/heebo";
import "@fontsource/bellefair/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "גלריית געגוע – פיסת אדמת ארץ ישראל אצלכם על הקיר",
  description: "יצירות אמנות בעבודת יד המשלבות פסוקי נחמה ומבחנות חול אמיתי מהר הבית, ירושלים, גוש קטיף וכפר עזה.",
  openGraph: { title: "גלריית געגוע", description: "פיסת אדמת ארץ ישראל אצלכם על הקיר", locale: "he_IL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#120d09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
