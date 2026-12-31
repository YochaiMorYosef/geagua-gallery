import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "gg_admin";
const LANG_COOKIE = "gg_lang";
const YEAR = 60 * 60 * 24 * 365;

/**
 * First visit only (no saved choice): English when the browser asks for no Hebrew and the visitor
 * is outside Israel, so an Israeli with an English-language browser still gets Hebrew.
 */
function guessLocale(req: NextRequest): "he" | "en" {
  const langs = (req.headers.get("accept-language") || "").toLowerCase();
  const country = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  if (!langs || /(^|,)\s*(he|iw)\b/.test(langs) || country === "IL") return "he";
  return "en";
}

/** Serve `path` with the request cookie set to `locale`, and remember it for later visits. */
function withLocale(req: NextRequest, url: URL, locale: "he" | "en", rewrite: boolean) {
  const headers = new Headers(req.headers);
  const others = (req.headers.get("cookie") || "").split(/;\s*/).filter((c) => c && !c.startsWith(`${LANG_COOKIE}=`));
  headers.set("cookie", [...others, `${LANG_COOKIE}=${locale}`].join("; "));
  const res = rewrite ? NextResponse.rewrite(url, { request: { headers } }) : NextResponse.next({ request: { headers } });
  res.cookies.set(LANG_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  return res;
}

/** The site's home is www.gaagua-gallery.com; earlier addresses forward there (path and query kept). */
const MAIN_HOST = "www.gaagua-gallery.com";
const OLD_HOSTS = new Set(["gaagua-gallery.26automation.com", "geagua.26automation.com", "gaagua.26automation.com"]);

async function isAuthed(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-secret-change-me-please-32chars");
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

/**
 * - old 26automation addresses → 308 to www.gaagua-gallery.com
 * - admin.<domain>/...  → served from /admin/...
 * - if ADMIN_HOST is set, /admin on the public host redirects to the admin host
 * - every /admin page except /admin/login requires a valid session
 */
export async function proxy(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  const url = req.nextUrl.clone();

  // API calls (payment webhooks, checkout) keep working on any address; pages move to the main one
  if (OLD_HOSTS.has(host) && !url.pathname.startsWith("/api")) {
    return NextResponse.redirect(`https://${MAIN_HOST}${url.pathname}${url.search}`, 308);
  }
  const onAdminHost = host.startsWith("admin.");
  const adminHost = process.env.ADMIN_HOST?.toLowerCase();

  if (!onAdminHost && adminHost && url.pathname.startsWith("/admin")) {
    return NextResponse.redirect(`https://${adminHost}${url.pathname.replace(/^\/admin/, "") || "/"}${url.search}`);
  }

  let path = url.pathname;
  if (onAdminHost && !path.startsWith("/admin") && !path.startsWith("/api")) path = `/admin${path === "/" ? "" : path}`;

  if (path.startsWith("/admin") && !path.startsWith("/admin/login") && !(await isAuthed(req))) {
    url.pathname = "/admin/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (path !== url.pathname) {
    url.pathname = path;
    return NextResponse.rewrite(url);
  }

  // Store pages: a permanent English link (/en, /en/...) for sending abroad, /he for Hebrew,
  // and a first-visit guess from the browser language.
  if (!path.startsWith("/admin") && !path.startsWith("/api")) {
    const m = path.match(/^\/(en|he)(\/.*)?$/);
    if (m) {
      url.pathname = m[2] || "/";
      return withLocale(req, url, m[1] as "he" | "en", true);
    }
    if (!req.cookies.get(LANG_COOKIE)) return withLocale(req, url, guessLocale(req), false);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|textures/|media/|manifest|.*\\.(?:png|jpg|webp|svg|ico|mp4|woff2|webmanifest)$).*)"],
};
