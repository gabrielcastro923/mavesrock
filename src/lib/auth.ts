import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "maverock_uid";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * Deliberately minimal auth: the cookie holds a user id, httpOnly so client JS
 * can't touch it. There are no passwords and nothing is emailed — this is an
 * MVP demo, and a real build would swap this file for a proper provider.
 */
export async function setSessionCookie(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

/** Cached per-request so a page rendering six components hits the DB once. */
export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;
  return db.user.findUnique({ where: { id } });
});

/** For server actions that must have a user. Throws rather than redirecting so
 *  the caller decides how to surface it. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("You need to be signed in to do that.");
  return user;
}
