import "server-only";

export const env = {
  siteUrl: () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  adminUser: () => process.env.ADMIN_USERNAME || "admin",
  adminPassword: () => process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "demo1234"),
  sessionSecret: () => process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-secret-change-me-please-32chars"),
  webhookSecret: () => process.env.WEBHOOK_SECRET || process.env.SESSION_SECRET || "dev-webhook-secret",
  paymentProvider: (): "mock" | "grow" | "morning" => {
    const p = process.env.PAYMENT_PROVIDER;
    return p === "grow" || p === "morning" ? p : "mock";
  },
};
