"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { RANGE_LABEL, type RangeKey } from "@/lib/stats";

export function RangeFilter({ current, from, to }: { current: RangeKey; from: string; to: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [custom, setCustom] = useState(current === "custom");
  const go = (q: Record<string, string>) => {
    const p = new URLSearchParams(sp.toString());
    p.delete("from"); p.delete("to");
    Object.entries(q).forEach(([k, v]) => p.set(k, v));
    start(() => router.push(`?${p.toString()}`));
  };
  return (
    <div className={`flex flex-wrap items-center gap-2 ${pending ? "opacity-60" : ""}`}>
      <div className="inline-flex rounded-full bg-white p-1 shadow-[0_1px_2px_rgba(16,24,40,.05)] ring-1 ring-[#e3e7ec] overflow-x-auto max-w-full">
        {(Object.keys(RANGE_LABEL) as RangeKey[]).map((k) => (
          <button
            key={k}
            onClick={() => (k === "custom" ? setCustom(true) : (setCustom(false), go({ range: k })))}
            className={`px-3.5 h-9 rounded-full text-[13.5px] whitespace-nowrap ${(custom ? "custom" : current) === k ? "bg-[#e0782f] text-white font-medium" : "text-[#4a5565] hover:bg-[#f3f5f7]"}`}
          >
            {RANGE_LABEL[k]}
          </button>
        ))}
      </div>
      {custom && (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            go({ range: "custom", from: String(f.get("from")), to: String(f.get("to")) });
          }}
        >
          <input type="date" name="from" defaultValue={from} className="h-9 rounded-full border border-[#e3e7ec] bg-white px-3 text-[13.5px]" aria-label="מתאריך" />
          <span className="text-[#8a94a3]">עד</span>
          <input type="date" name="to" defaultValue={to} className="h-9 rounded-full border border-[#e3e7ec] bg-white px-3 text-[13.5px]" aria-label="עד תאריך" />
          <button className="adm-btn !h-9 !px-4 text-[13.5px]">הצג</button>
        </form>
      )}
    </div>
  );
}
