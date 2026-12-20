import { fulfillmentLabel, paymentLabel } from "@/lib/labels";
import type { FulfillmentStatus, PaymentStatus } from "@/lib/types";

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="px-4 md:px-8 pt-6 md:pt-8 pb-4 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-serif text-3xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export function Panel({ title, children, className = "", action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`bg-white rounded-lg ring-1 ring-soil/8 ${className}`}>
      {title && (
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="font-semibold text-[15px]">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const payTone: Record<PaymentStatus, string> = {
  paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  failed: "bg-red-50 text-red-800 ring-red-200",
  expired: "bg-stone-100 text-stone-600 ring-stone-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
  refunded: "bg-sky-50 text-sky-800 ring-sky-200",
};
const fulTone: Record<FulfillmentStatus, string> = {
  new: "bg-orange-50 text-orange-800 ring-orange-200",
  in_production: "bg-violet-50 text-violet-800 ring-violet-200",
  ready: "bg-sky-50 text-sky-800 ring-sky-200",
  shipped: "bg-blue-50 text-blue-800 ring-blue-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
};

export const PayBadge = ({ s }: { s: PaymentStatus }) => <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] ring-1 whitespace-nowrap ${payTone[s]}`}>{paymentLabel[s]}</span>;
export const FulBadge = ({ s }: { s: FulfillmentStatus }) => <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] ring-1 whitespace-nowrap ${fulTone[s]}`}>{fulfillmentLabel[s]}</span>;
