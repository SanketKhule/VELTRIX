import "server-only";
import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site";
import { isProduction } from "@/lib/security/env";
import { generateOpaqueToken, hashOpaqueToken } from "@/lib/security/token";

export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export async function createPasswordResetToken(userId: string): Promise<string> {
  await prisma.passwordResetToken.deleteMany({ where: { userId } });

  const rawToken = generateOpaqueToken(32);
  await prisma.passwordResetToken.create({
    data: {
      userId,
      tokenHash: hashOpaqueToken(rawToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });
  return rawToken;
}

export async function findValidResetToken(rawToken: string | null | undefined) {
  if (!rawToken || rawToken.length < 20 || rawToken.length > 200) return null;
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashOpaqueToken(rawToken) },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      usedAt: true,
      user: { select: { email: true, name: true } },
    },
  });
  if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
    return null;
  }
  return record;
}

export function passwordResetUrl(rawToken: string): string | null {
  let origin: URL;
  try {
    origin = new URL(siteConfig.url);
  } catch {
    return null;
  }
  if (
    isProduction &&
    (origin.hostname === "localhost" || origin.hostname === "127.0.0.1")
  ) {
    return null;
  }
  return `${origin.origin}/admin/reset-password?token=${encodeURIComponent(rawToken)}`;
}
