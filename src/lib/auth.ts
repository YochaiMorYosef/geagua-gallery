import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual, createHash } from "crypto";
import { env } from "./env";

export const SESSION_COOKIE = "gg_admin";
const key = () => {
  const s = env.sessionSecret();
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ chars)");
  return new TextEncoder().encode(s);
};

const sha = (s: string) => createHash("sha256").update(s).digest();
export function checkCredentials(user: string, pass: string) {
  const expected = env.adminPassword();
  if (!expected) return false;
  return timingSafeEqual(sha(user), sha(env.adminUser())) && timingSafeEqual(sha(pass), sha(expected));
}

export async function createSession(user: string) {
  const token = await new SignJWT({ sub: user, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function verifyToken(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export async function getAdmin() {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Call at the top of every admin page / action. */
export async function requireAdmin() {
  const u = await getAdmin();
  if (!u) redirect("/admin/login");
  return u;
}
