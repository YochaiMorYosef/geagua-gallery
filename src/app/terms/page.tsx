import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";

export default async function Page() {
  const en = (await getLocale()) === "en";
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-serif text-4xl font-bold">{en ? "Terms & cancellation policy" : "תקנון ומדיניות ביטולים"}</h1>
      <p className="mt-6 leading-8 text-soil/80">
        {en
          ? "Draft: the legal text will be added here before launch, including business details, cancellation policy under Israeli consumer law (including personalized items), delivery times, warranty and privacy."
          : "טיוטה: התוכן המשפטי יתווסף כאן לפני העלייה לאוויר. כולל זהות העוסק, מדיניות ביטולים לפי חוק הגנת הצרכן (כולל מוצרים בהתאמה אישית), זמני אספקה, אחריות ופרטיות."}
      </p>
      <Link href="/" className="mt-8 inline-block underline">{en ? "Back to the gallery" : "חזרה לגלריה"}</Link>
    </main>
  );
}
