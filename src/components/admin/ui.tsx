import type { LucideIcon } from "lucide-react";
import { fulfillmentLabel, paymentLabel } from "@/lib/labels";
import type { FulfillmentStatus, PaymentStatus } from "@/lib/types";

export type TileColor = "orange" | "purple" | "green" | "yellow" | "blue" | "red" | "gray";

export function Tile({ icon: Icon, color, size = 40 }: { icon: LucideIcon; color: TileColor; size?: number }) {
  return (
    <span className={`tile tile-${color} shrink-0`} style={{ width: size, height: size }}>
      <Icon size={Math.round(size * 0.45)} strokeWidth={1.9} />
    </span>
  );
}

const today = () =>
  new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", weekday: "long", day: "numeric", month: "long" }).format(new Date());

export function PageHead({ title, children, date = true }: { title: string; children?: React.ReactNode; date?: boolean }) {
  return (
    <div className="px-4 md:px-8 pt-6 md:pt-8 pb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        {date && <div className="text-[14px] text-[#6b7685]">{today()}</div>}
        <h1 className="mt-1 text-[1.9rem] md:text-[2.4rem] font-bold tracking-tight text-[#141c27]">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className = "", action, icon, color = "gray" }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode; icon?: LucideIcon; color?: TileColor }) {
  return (
    <section className={`adm-card ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-center gap-3">
            {icon && <Tile icon={icon} color={color} size={34} />}
            <h2 className="font-semibold text-[16px] text-[#141c27]">{title}</h2>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, sub, icon, color }: { label: string; value: string; sub?: React.ReactNode; icon: LucideIcon; color: TileColor }) {
  return (
    <section className="adm-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="text-[14.5px] text-[#4a5565]">{label}</div>
        <Tile icon={icon} color={color} size={36} />
      </div>
      <div className="mt-3 text-[1.85rem] md:text-[2.1rem] font-bold tabular-nums text-[#141c27] leading-none">{value}</div>
      {sub && <div className="mt-3 text-[13px] text-[#6b7685]">{sub}</div>}
    </section>
  );
}

const payTone: Record<PaymentStatus, string> = {
  paid: "bg-[#e5f4ea] text-[#22703c]",
  pending: "bg-[#fdf3d6] text-[#8a6205]",
  failed: "bg-[#fde7ea] text-[#b42a3e]",
  expired: "bg-[#eef1f4] text-[#5b6676]",
  cancelled: "bg-[#eef1f4] text-[#5b6676]",
  refunded: "bg-[#e7effc] text-[#2e5cb8]",
};
const fulTone: Record<FulfillmentStatus, string> = {
  new: "bg-[#fdeee4] text-[#b85a18]",
  in_production: "bg-[#efeafd] text-[#5a3fc0]",
  ready: "bg-[#e7effc] text-[#2e5cb8]",
  shipped: "bg-[#e3f4f6] text-[#1f7380]",
  delivered: "bg-[#e5f4ea] text-[#22703c]",
  cancelled: "bg-[#eef1f4] text-[#5b6676]",
};

export const PayBadge = ({ s }: { s: PaymentStatus }) => <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap ${payTone[s]}`}>{paymentLabel[s]}</span>;
export const FulBadge = ({ s }: { s: FulfillmentStatus }) => <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap ${fulTone[s]}`}>{fulfillmentLabel[s]}</span>;
