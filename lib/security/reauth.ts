import "server-only";
import { cookies } from "next/headers";
import {
  createReauthToken,
  reauthCookieName,
  reauthTtlMs,
  verifyReauthToken,
} from "@/lib/security/token";

export async function hasRecentReauth(userId: string): Promise<boolean> {
  const store = await cookies();
  return verifyReauthToken(store.get(reauthCookieName)?.value, userId);
}

export async function setReauthCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(reauthCookieName, createReauthToken(userId), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: Math.floor(reauthTtlMs / 1000),
  });
}
