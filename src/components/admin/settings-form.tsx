"use client";
import { useActionState } from "react";
import type { Settings } from "@/lib/types";
import { updateSettingsAction } from "@/app/admin/actions";

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const [state, action, pending] = useActionState(updateSettingsAction, null);
  return (
    <form action={action} className="px-5 pb-5 grid sm:grid-cols-2 gap-3 text-[13.5px]">
      <label>דמי משלוח (₪)<input name="shippingFee" type="number" min={0} defaultValue={s.shippingFee} className="field-input mt-1" /></label>
      <label>משלוח חינם מ- (יחידות)<input name="freeShippingMinUnits" type="number" min={1} defaultValue={s.freeShippingMinUnits} className="field-input mt-1" /></label>
      <label>זמן אספקה (ימי עסקים)<input name="leadTimeDays" type="number" min={1} defaultValue={s.leadTimeDays} className="field-input mt-1" /></label>
      <label>שמירת מלאי בתשלום (דקות)<input name="reservationMinutes" type="number" min={5} max={240} defaultValue={s.reservationMinutes} className="field-input mt-1" /></label>
      <label className="sm:col-span-2 flex items-center gap-2"><input type="checkbox" name="pickupEnabled" defaultChecked={s.pickupEnabled} /> לאפשר איסוף עצמי</label>
      <label className="sm:col-span-2">תיאור איסוף עצמי<input name="pickupLabel" defaultValue={s.pickupLabel} className="field-input mt-1" /></label>
      <label>וואטסאפ (972…)<input name="whatsappNumber" defaultValue={s.whatsappNumber} dir="ltr" className="field-input mt-1" /></label>
      <label>מייל ליצירת קשר<input name="contactEmail" type="email" defaultValue={s.contactEmail} dir="ltr" className="field-input mt-1" /></label>
      <label className="sm:col-span-2">פס הודעה בראש האתר<input name="announcement" defaultValue={s.announcement} className="field-input mt-1" /></label>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button disabled={pending} className="h-10 px-5 rounded-md bg-soil text-stone disabled:opacity-60">{pending ? "שומר…" : "שמירת הגדרות"}</button>
        {state?.ok && <span className="text-emerald-700">נשמר</span>}
        {state?.error && <span className="text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
