import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "gg_admin";

/** The site's home is gaagua-gallery.26automation.com; earlier addresses forward there (path and query kept). */
const MAIN_HOST = "gaagua-gallery.26automation.com";
const OLD_HOSTS = new Set(["geagua.26automation.com", "gaagua.26automation.com"]);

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
 * - old addresses (geagua / gaagua) → 308 to gaagua-gallery.26automation.com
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
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|textures/|media/|manifest|.*\\.(?:png|jpg|webp|svg|ico|mp4|woff2|webmanifest)$).*)"],
};
