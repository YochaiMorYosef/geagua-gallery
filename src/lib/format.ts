const fmt = {
  he: new Intl.NumberFormat("he-IL", { style: "currency", currency: "ILS", maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat("en-IL", { style: "currency", currency: "ILS", maximumFractionDigits: 0 }),
};
export const money = (n: number, locale: "he" | "en" = "he") => fmt[locale].format(n);

const dt = new Intl.DateTimeFormat("he-IL", {
  timeZone: "Asia/Jerusalem",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const d = new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", day: "2-digit", month: "2-digit", year: "numeric" });
export const dateTime = (iso: string) => dt.format(new Date(iso));
export const dateOnly = (iso: string) => d.format(new Date(iso));

export const orderNo = (n: number) => `GG-${n}`;

/** Normalize an Israeli phone to digits only, e.g. 050-1234567 -> 0501234567 */
export const normalizePhone = (p: string) => p.replace(/[^\d+]/g, "");
