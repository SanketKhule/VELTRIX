"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { sendPasswordResetEmail } from "@/lib/email";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import type { PasswordFlowState } from "@/lib/security/action-types";
import { checkPasswordPolicy } from "@/lib/security/passwords";
import {
  createPasswordResetToken,
  findValidResetToken,
  passwordResetUrl,
} from "@/lib/security/password-reset";
import { sha256Hex } from "@/lib/security/token";
import {
  passwordResetRequestSchema,
  passwordResetSchema,
} from "@/lib/validation";

const PASSWORD_COST = 12;
const GENERIC_SUCCESS =
  "If an account exists for that email, a reset link has been sent. Check the inbox and spam folder.";

function firstIssue(error: {
  flatten: () => {
    fieldErrors: Record<string, string[] | undefined>;
    formErrors: string[];
  };
}): string {
  const flattened = error.flatten();
  const fieldMessage = Object.values(flattened.fieldErrors)
    .flat()
    .find((message): message is string => Boolean(message));
  return (
    fieldMessage ??
    flattened.formErrors[0] ??
    "Please check the form and try again."
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function requestPasswordResetAction(
  _previous: PasswordFlowState,
  formData: FormData,
): Promise<PasswordFlowState> {
  const parsed = passwordResetRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const headersList = await headers();
  const ip = clientIpFromHeaders(headersList);
  const email = parsed.data.email;
  const emailKey = sha256Hex(email).slice(0, 32);

  const [ipLimit, emailLimit] = await Promise.all([
    rateLimit(`password-reset:ip:${ip}`, 10, 60 * 60 * 1000),
    rateLimit(`password-reset:email:${emailKey}`, 3, 60 * 60 * 1000),
  ]);

  if (!ipLimit.ok || !emailLimit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: headersList,
      metadata: { scope: "password-reset" },
    });
    return { success: GENERIC_SUCCESS };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const rawToken = await createPasswordResetToken(user.id);
    const url = passwordResetUrl(rawToken);
    let delivered = false;

    if (url) {
      delivered = await sendPasswordResetEmail(
        user.email,
        url,
        user.name,
      );
    }

    await recordAuditEvent({
      type: AUDIT_TYPES.PASSWORD_RESET_REQUESTED,
      severity: "INFO",
      actor: { id: user.id, email: user.email },
      headers: headersList,
      metadata: {
        accountExists: true,
        emailDelivered: delivered,
        reason: url ? undefined : "site_url_unavailable",
      },
    });
  } else {
    await recordAuditEvent({
      type: AUDIT_TYPES.PASSWORD_RESET_REQUESTED,
      severity: "INFO",
      headers: headersList,
      metadata: { accountExists: false },
    });
  }

  await delay(300);
  return { success: GENERIC_SUCCESS };
}

export async function resetPasswordAction(
  _previous: PasswordFlowState,
  formData: FormData,
): Promise<PasswordFlowState> {
  const parsed = passwordResetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const headersList = await headers();
  const ip = clientIpFromHeaders(headersList);
  const limit = await rateLimit(
    `password-reset-submit:${ip}`,
    5,
    15 * 60 * 1000,
  );
  if (!limit.ok) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }

  const record = await findValidResetToken(parsed.data.token);
  if (!record) {
    return {
      error:
        "This reset link is invalid or has expired. Request a new link and try again.",
    };
  }

  const policy = checkPasswordPolicy(parsed.data.password, {
    email: record.user.email,
    name: record.user.name,
  });
  if (!policy.ok) return { error: policy.message };

  const passwordHash = await bcrypt.hash(parsed.data.password, PASSWORD_COST);

  try {
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: {
          id: record.id,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });
      if (claimed.count !== 1) {
        throw new Error("Reset token already used.");
      }
      await tx.user.update({
        where: { id: record.userId },
        data: {
          passwordHash,
          passwordChangedAt: new Date(),
          sessionVersion: { increment: 1 },
        },
      });
      await tx.passwordResetToken.deleteMany({
        where: { userId: record.userId, usedAt: null },
      });
    });
  } catch {
    return {
      error:
        "This reset link is invalid or has expired. Request a new link and try again.",
    };
  }

  await recordAuditEvent({
    type: AUDIT_TYPES.PASSWORD_RESET_COMPLETED,
    severity: "HIGH",
    actor: { id: record.userId, email: record.user.email },
    headers: headersList,
  });

  redirect("/admin/login?reset=1");
}
