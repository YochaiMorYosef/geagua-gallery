import { repo } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { leadLabel } from "@/lib/labels";
import { PageHead } from "@/components/admin/ui";
import { updateLeadAction } from "../../actions";

export default async function LeadsPage() {
  const leads = await repo().listLeads();
  return (
    <>
      <PageHead title="פניות מוסדיות" />
      <div className="px-4 md:px-8 space-y-3 max-w-4xl">
        {leads.length === 0 && <p className="text-soil/60">עדיין אין פניות. הן יופיעו כאן אחרי שמישהו ימלא את טופס הרכישה המוסדית באתר.</p>}
        {leads.map((l) => {
          const intl = l.phone.replace(/\D/g, "").replace(/^0/, "972");
          return (
            <section key={l.id} className="bg-white rounded-lg ring-1 ring-soil/8 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold text-[17px]">{l.organization}</h2>
                <span className="text-[12.5px] text-soil/50 tabular-nums">{dateTime(l.createdAt)}</span>
              </div>
              <div className="mt-1 text-[14.5px]">{l.contactName} • <a href={`tel:${l.phone}`} className="tabular-nums" dir="ltr">{l.phone}</a>{l.email && <> • {l.email}</>}</div>
              <div className="mt-1 text-[14.5px]"><span className="text-soil/55">כמות:</span> <span className="tabular-nums">{l.quantity}</span> • <span className="text-soil/55">דגם:</span> {l.model}</div>
              {l.notes && <p className="mt-2 text-[14.5px] bg-[#faf8f4] rounded p-3">{l.notes}</p>}
              <form action={updateLeadAction} className="mt-3 flex flex-wrap gap-2 items-center">
                <input type="hidden" name="id" value={l.id} />
                <select name="status" defaultValue={l.status} className="h-10 rounded-md ring-1 ring-soil/15 bg-white px-2 text-[14px]" aria-label="סטטוס פנייה">
                  {Object.entries(leadLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input name="internalNotes" defaultValue={l.internalNotes ?? ""} placeholder="הערה פנימית" className="field-input !py-2 flex-1 min-w-[180px]" />
                <button className="h-10 px-4 rounded-md bg-soil text-stone text-[14px]">שמירה</button>
                <a href={`https://wa.me/${intl}`} target="_blank" className="h-10 px-3 inline-flex items-center rounded-md bg-[#25d366] text-white text-[14px]">וואטסאפ</a>
              </form>
            </section>
          );
        })}
      </div>
    </>
  );
}
