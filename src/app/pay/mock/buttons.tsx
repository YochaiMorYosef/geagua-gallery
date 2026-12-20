"use client";
import { useState } from "react";

export function MockPayButtons({ o, s, en }: { o: string; s: string; en?: boolean }) {
  const [busy, setBusy] = useState(false);
  const go = async (outcome: "paid" | "cancel") => {
    setBusy(true);
    await fetch("/api/mock-pay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ o, s, outcome }) });
    window.location.href = outcome === "paid" ? `/order/${o}?s=${s}` : `/checkout?cancelled=${o}`;
  };
  return (
    <div className="mt-6 space-y-2">
      <button disabled={busy} onClick={() => go("paid")} className="w-full h-12 rounded-lg bg-emerald-600 text-white font-semibold disabled:opacity-60">{en ? "Approve payment (simulation)" : "אישור תשלום (סימולציה)"}</button>
      <button disabled={busy} onClick={() => go("cancel")} className="w-full h-11 rounded-lg text-slate-600 hover:bg-slate-50">{en ? "Cancel and return to site" : "ביטול וחזרה לאתר"}</button>
    </div>
  );
}
