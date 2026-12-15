"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { requireAdmin, requireRecentReauth } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { checkPasswordPolicy } from "@/lib/security/passwords";
import { setReauthCookie } from "@/lib/security/reauth";
import {
  createTotpEnrollment,
  generateRecoveryCodeSet,
  verifyRecoveryCode,
  verifyTotpCode,
} from "@/lib/security/totp";
import { encryptSecret } from "@/lib/security/token";
import type { SecurityActionState } from "@/lib/security/action-types";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import {
  mfaCodeSchema,
  passwordChangeSchema,
  reauthSchema,
  totpCodeSchema,
} from "@/lib/validation";

const PASSWORD_COST = 12;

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

function fail(reason: string): SecurityActionState {
  return { error: reason };
}

export async function reauthAction(
  _previous: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  const headersList = await headers();
  const ip = clientIpFromHeaders(headersList);

  const parsed = reauthSchema.safeParse({
    password: formData.get("password"),
  });
  if (!parsed.success) return fail("Enter your current password.");

  const codeRaw = String(formData.get("code") ?? "").trim();
  if (codeRaw) {
    const codeParsed = mfaCodeSchema.safeParse({ code: codeRaw });
    if (!codeParsed.success) return fail("Enter a valid authenticator code.");
  }

  const limit = await rateLimit(
    `reauth:${admin.id}:${ip}`,
    5,
    15 * 60 * 1000,
  );
  if (!limit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      actor: admin,
      headers: headersList,
      metadata: { scope: "reauth" },
    });
    return fail("Too many attempts. Wait a few minutes and try again.");
  }

  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user) redirect("/admin/login");

  const passwordValid = await bcrypt.compare(
    parsed.data.password,
    user.passwordHash,
  );
  if (!passwordValid) {
    await recordAuditEvent({
      type: AUDIT_TYPES.REAUTH_FAILED,
      severity: "WARNING",
      actor: admin,
      headers: headersList,
      metadata: { reason: "invalid_password" },
    });
    return fail("Incorrect password.");
  }

  if (user.totpEnabledAt) {
    let valid = verifyTotpCode(user.totpSecret ?? "", codeRaw);
    let recoveryHashes = user.recoveryCodeHashes;

    if (!valid) {
      const recovery = verifyRecoveryCode(codeRaw, user.recoveryCodeHashes);
      if (recovery.ok) {
        valid = true;
        recoveryHashes = recovery.remaining;
      }
    }

    if (!valid) {
      await recordAuditEvent({
        type: AUDIT_TYPES.REAUTH_FAILED,
        severity: "WARNING",
        actor: admin,
        headers: headersList,
        metadata: { reason: "invalid_mfa" },
      });
      return fail("Enter a valid authenticator code or recovery code.");
    }

    if (recoveryHashes.length !== user.recoveryCodeHashes.length) {
      await prisma.user.update({
        where: { id: user.id },
        data: { recoveryCodeHashes: recoveryHashes },
      });
      await recordAuditEvent({
        type: AUDIT_TYPES.LOGIN_RECOVERY_CODE_USED,
        severity: "HIGH",
        actor: admin,
        headers: headersList,
        metadata: { scope: "reauth", remainingRecoveryCodes: recoveryHashes.length },
      });
    }
  }

  await setReauthCookie(admin.id);
  await recordAuditEvent({
    type: AUDIT_TYPES.REAUTH_SUCCESS,
    severity: "INFO",
    actor: admin,
    headers: headersList,
  });
  revalidatePath("/admin/security");
  return {
    success:
      "Recent authentication confirmed for 15 minutes. Destructive actions are unlocked.",
  };
}

export async function beginMfaEnrollmentAction(): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  const headersList = await headers();
  const email = admin.email ?? "admin";

  const limit = await rateLimit(
    `mfa-enroll:${admin.id}`,
    10,
    60 * 60 * 1000,
  );
  if (!limit.ok) return fail("Too many attempts. Try again later.");

  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user) redirect("/admin/login");
  if (user.totpEnabledAt) {
    return fail("Two-factor authentication is already enabled.");
  }

  const enrollment = createTotpEnrollment(email);

  await prisma.user.update({
    where: { id: user.id },
    data: { totpSecret: encryptSecret(enrollment.secret), totpEnabledAt: null },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.MFA_ENROLLMENT_STARTED,
    severity: "INFO",
    actor: admin,
    headers: headersList,
  });

  return {
    success:
      "Add this account to your authenticator app, then confirm with the current 6-digit code.",
    enrollment,
  };
}

export async function confirmMfaEnrollmentAction(
  _previous: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  const headersList = await headers();

  const parsed = totpCodeSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const limit = await rateLimit(
    `mfa-confirm:${admin.id}`,
    10,
    15 * 60 * 1000,
  );
  if (!limit.ok) return fail("Too many attempts. Try again later.");

  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user) redirect("/admin/login");
  if (user.totpEnabledAt) return fail("Two-factor authentication is already enabled.");
  if (!user.totpSecret) {
    return fail("Start the enrollment again to generate a new secret.");
  }

  if (!verifyTotpCode(user.totpSecret, parsed.data.code)) {
    await recordAuditEvent({
      type: AUDIT_TYPES.MFA_ENROLLMENT_STARTED,
      severity: "WARNING",
      actor: admin,
      headers: headersList,
      metadata: { reason: "invalid_confirmation_code" },
    });
    return fail("That code is not valid. Check your device clock and try again.");
  }

  const recovery = generateRecoveryCodeSet();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      totpEnabledAt: new Date(),
      recoveryCodeHashes: recovery.hashes,
    },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.MFA_ENABLED,
    severity: "HIGH",
    actor: admin,
    headers: headersList,
  });
  revalidatePath("/admin/security");

  return {
    success:
      "Two-factor authentication is now required at every sign-in. Store these recovery codes somewhere safe — they are shown once.",
    recoveryCodes: recovery.codes,
  };
}

export async function regenerateRecoveryCodesAction(): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const headersList = await headers();

  const limit = await rateLimit(
    `mfa-recovery:${admin.id}`,
    5,
    60 * 60 * 1000,
  );
  if (!limit.ok) return fail("Too many attempts. Try again later.");

  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user) redirect("/admin/login");
  if (!user.totpEnabledAt) {
    return fail("Enable two-factor authentication first.");
  }

  const recovery = generateRecoveryCodeSet();
  await prisma.user.update({
    where: { id: user.id },
    data: { recoveryCodeHashes: recovery.hashes },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.MFA_RECOVERY_REGENERATED,
    severity: "HIGH",
    actor: admin,
    headers: headersList,
  });
  revalidatePath("/admin/security");

  return {
    success:
      "New recovery codes generated. Previous codes no longer work. Store these somewhere safe — they are shown once.",
    recoveryCodes: recovery.codes,
  };
}

export async function disableMfaAction(): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const headersList = await headers();

  const limit = await rateLimit(`mfa-disable:${admin.id}`, 5, 60 * 60 * 1000);
  if (!limit.ok) return fail("Too many attempts. Try again later.");

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      totpSecret: null,
      totpEnabledAt: null,
      recoveryCodeHashes: [],
    },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.MFA_DISABLED,
    severity: "HIGH",
    actor: admin,
    headers: headersList,
  });
  revalidatePath("/admin/security");
  return { success: "Two-factor authentication disabled." };
}

export async function changePasswordAction(
  _previous: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const admin = await requireAdmin();
  const headersList = await headers();

  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const limit = await rateLimit(
    `password-change:${admin.id}`,
    5,
    60 * 60 * 1000,
  );
  if (!limit.ok) return fail("Too many attempts. Try again later.");

  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user) redirect("/admin/login");

  const passwordValid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );
  if (!passwordValid) {
    await recordAuditEvent({
      type: AUDIT_TYPES.PASSWORD_CHANGED,
      severity: "WARNING",
      actor: admin,
      headers: headersList,
      metadata: { result: "invalid_current_password" },
    });
    return fail("Your current password is incorrect.");
  }

  const policy = checkPasswordPolicy(parsed.data.newPassword, {
    email: user.email,
    name: user.name,
  });
  if (!policy.ok) return fail(policy.message);

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, PASSWORD_COST);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordChangedAt: new Date(),
      sessionVersion: { increment: 1 },
    },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.PASSWORD_CHANGED,
    severity: "HIGH",
    actor: admin,
    headers: headersList,
    metadata: { result: "success" },
  });

  await signOut({ redirectTo: "/admin/login?password=changed" });
  return null;
}

export async function logoutAllDevicesAction(): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const headersList = await headers();

  const limit = await rateLimit(
    `logout-all:${admin.id}`,
    5,
    60 * 60 * 1000,
  );
  if (!limit.ok) {
    redirect("/admin/security?reauth=limited");
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: { sessionVersion: { increment: 1 } },
  });
  await recordAuditEvent({
    type: AUDIT_TYPES.LOGOUT_ALL_DEVICES,
    severity: "HIGH",
    actor: admin,
    headers: headersList,
  });

  await signOut({ redirectTo: "/admin/login?signedout=1" });
}
