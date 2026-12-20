"use client";
import { useActionState } from "react";
import type { Product } from "@/lib/types";
import { adjustStockAction, updateProductAction } from "@/app/admin/actions";
import { Artwork } from "@/components/store/artwork";

export function ProductEditor({ product: p, reserved }: { product: Product; reserved: number }) {
  const [state, action, pending] = useActionState(updateProductAction, null);
  return (
    <section className="bg-white rounded-lg ring-1 ring-soil/8 p-5">
      <div className="flex gap-4">
        <div className="w-20 shrink-0"><Artwork product={p} className="w-full" /></div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">{p.name}</h2>
            {!p.active && <span className="text-[12px] rounded-full bg-stone-100 px-2 py-0.5 ring-1 ring-stone-200">מוסתר מהאתר</span>}
          </div>
          <div className="mt-2 flex items-end gap-6">
            <div>
              <div className="text-[12.5px] text-soil/55">זמין למכירה</div>
              <div className={`text-3xl font-semibold tabular-nums ${p.stock === 0 ? "text-red-700" : p.stock <= 5 ? "text-amber-700" : ""}`}>{p.stock}</div>
            </div>
            {reserved > 0 && (
              <div>
                <div className="text-[12.5px] text-soil/55">שמור בתשלום</div>
                <div className="text-xl tabular-nums text-soil/70">{reserved}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="עדכון מלאי מהיר">
        {[-1, 1, 5, 10].map((d) => (
          <form key={d} action={adjustStockAction}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="delta" value={d} />
            <button className="h-9 min-w-12 px-3 rounded-md ring-1 ring-soil/15 text-[14px] tabular-nums hover:bg-soil/5" disabled={d < 0 && p.stock === 0}>{d > 0 ? `+${d}` : d}</button>
          </form>
        ))}
        <span className="text-[12.5px] text-soil/50">או מספר מדויק בטופס למטה</span>
      </div>

      <form action={action} className="mt-4 grid grid-cols-2 gap-3 text-[13.5px]">
        <input type="hidden" name="id" value={p.id} />
        <label>מחיר (₪, כולל מע״מ)<input name="price" type="number" min={0} defaultValue={p.price} className="field-input mt-1" /></label>
        <label>מלאי זמין<input name="stock" type="number" min={0} defaultValue={p.stock} className="field-input mt-1" /></label>
        <label className="col-span-2">שם הדגם<input name="name" defaultValue={p.name} className="field-input mt-1" /></label>
        <label className="col-span-2">פסוק<input name="verse" defaultValue={p.verse} className="field-input mt-1 font-serif" /></label>
        <label className="col-span-2">מקור הפסוק<input name="verseSource" defaultValue={p.verseSource} className="field-input mt-1" /></label>
        <label className="col-span-2">תיאור<textarea name="description" defaultValue={p.description} rows={3} className="field-input mt-1" /></label>
        <label className="col-span-2">קישור לתמונת מוצר (אם ריק, יוצג איור)<input name="imageUrl" defaultValue={p.imageUrl ?? ""} dir="ltr" placeholder="https://…" className="field-input mt-1" /></label>
        <label className="col-span-2 flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={p.active} /> מוצג באתר</label>
        <div className="col-span-2 flex items-center gap-3">
          <button disabled={pending} className="h-10 px-5 rounded-md bg-soil text-stone disabled:opacity-60">{pending ? "שומר…" : "שמירה"}</button>
          {state?.ok && <span className="text-emerald-700">נשמר</span>}
          {state?.error && <span className="text-red-700">{state.error}</span>}
        </div>
      </form>
    </section>
  );
}
