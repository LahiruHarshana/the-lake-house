import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getServerEnv } from "@/config/env";

export const SESSION_COOKIE = "lhk_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string) {
  const secret = getServerEnv().AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is required before sessions can be created.");
  }
  return createHash("sha256").update(`${token}.${secret}`).digest("hex");
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function readSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}
