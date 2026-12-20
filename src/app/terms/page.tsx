import Link from "next/link";
export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-serif text-4xl font-bold">תקנון ומדיניות ביטולים</h1>
      <p className="mt-6 leading-8 text-soil/80">
        טיוטה: התוכן המשפטי יתווסף כאן לפני העלייה לאוויר. כולל זהות העוסק, מדיניות ביטולים לפי חוק הגנת הצרכן (כולל מוצרים בהתאמה אישית), זמני אספקה, אחריות ופרטיות.
      </p>
      <Link href="/" className="mt-8 inline-block underline">חזרה לגלריה</Link>
    </main>
  );
}
