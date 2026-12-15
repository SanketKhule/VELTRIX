import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { siteConfig } from "@/lib/site";

function signingSecret(): string | null {
  return process.env.AUTH_SECRET?.trim() || null;
}

function signature(leadId: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`veltrix-reminder-opt-out:${leadId}`)
    .digest("base64url");
}

export function reminderOptOutUrl(leadId: string): string | null {
  const secret = signingSecret();
  if (!secret) return null;
  const url = new URL("/email-preferences/opt-out", siteConfig.url);
  url.searchParams.set("lead", leadId);
  url.searchParams.set("token", signature(leadId, secret));
  return url.toString();
}

export function verifyReminderOptOutToken(
  leadId: string,
  token: string,
): boolean {
  const secret = signingSecret();
  if (!secret || !leadId || !token) return false;
  const expected = signature(leadId, secret);
  const actualBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);
  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}
