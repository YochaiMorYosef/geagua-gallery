import { repo, dataMode } from "@/lib/db";
import { env } from "@/lib/env";
import { PageHead, Panel } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function SettingsPage() {
  const s = await repo().getSettings();
  const grow = env.paymentProvider() === "grow";
  return (
    <>
      <PageHead title="הגדרות" />
      <div className="px-4 md:px-8 grid lg:grid-cols-[1.3fr_1fr] gap-4 items-start max-w-5xl">
        <Panel title="חנות ומשלוחים"><SettingsForm settings={s} /></Panel>
        <Panel title="חיבורים">
          <dl className="px-5 pb-5 text-[14px] space-y-2">
            <div className="flex justify-between"><dt>מסד נתונים</dt><dd>{dataMode() === "supabase" ? "Supabase ✓" : "מקומי (הדגמה)"}</dd></div>
            <div className="flex justify-between"><dt>סליקה</dt><dd>{process.env.PAYMENT_PROVIDER === "morning" ? `מורנינג (${process.env.MORNING_ENV === "sandbox" ? "Sandbox" : "ייצור"}) ✓` : grow ? `Grow (${process.env.GROW_ENV === "production" ? "ייצור" : "Sandbox"}) ✓` : "מדומה (הדגמה)"}</dd></div>
            <p className="pt-2 text-[13px] text-[#6b7685]">החיבורים מוגדרים במשתני הסביבה ב-Vercel (ראו README).</p>
          </dl>
        </Panel>
      </div>
    </>
  );
}
