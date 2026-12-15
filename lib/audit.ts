import "server-only";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { clientIpFromHeaders } from "@/lib/rate-limit";

export const AUDIT_TYPES = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILED: "LOGIN_FAILED",
  LOGIN_BLOCKED: "LOGIN_BLOCKED",
  LOGIN_MFA_FAILED: "LOGIN_MFA_FAILED",
  LOGIN_RECOVERY_CODE_USED: "LOGIN_RECOVERY_CODE_USED",
  SIGN_OUT: "SIGN_OUT",
  LOGOUT_ALL_DEVICES: "LOGOUT_ALL_DEVICES",
  REAUTH_SUCCESS: "REAUTH_SUCCESS",
  REAUTH_FAILED: "REAUTH_FAILED",
  PASSWORD_CHANGED: "PASSWORD_CHANGED",
  PASSWORD_RESET_REQUESTED: "PASSWORD_RESET_REQUESTED",
  PASSWORD_RESET_COMPLETED: "PASSWORD_RESET_COMPLETED",
  MFA_ENROLLMENT_STARTED: "MFA_ENROLLMENT_STARTED",
  MFA_ENABLED: "MFA_ENABLED",
  MFA_DISABLED: "MFA_DISABLED",
  MFA_RECOVERY_REGENERATED: "MFA_RECOVERY_REGENERATED",
  AUTHORIZATION_FAILURE: "AUTHORIZATION_FAILURE",
  ADMIN_ACTION: "ADMIN_ACTION",
  RATE_LIMITED: "RATE_LIMITED",
  DUPLICATE_INQUIRY: "DUPLICATE_INQUIRY",
  SUSPICIOUS_REQUEST: "SUSPICIOUS_REQUEST",
  APPLICATION_ERROR: "APPLICATION_ERROR",
} as const;

export type AuditType = (typeof AUDIT_TYPES)[keyof typeof AUDIT_TYPES];
export type AuditSeverity = "INFO" | "WARNING" | "HIGH" | "CRITICAL";

const SENSITIVE_KEY = /pass(word)?|secret|token|code|authorization|cookie|api[-_]?key|otp|hash/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 3) return "[truncated]";
  if (typeof value === "string") {
    return value.length > 300 ? `${value.slice(0, 300)}…` : value;
  }
  if (typeof value === "number" || typeof value === "boolean" || value === null) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object" && value !== null) {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value).slice(0, 30)) {
      result[key] = SENSITIVE_KEY.test(key) ? "[redacted]" : sanitizeValue(entry, depth + 1);
    }
    return result;
  }
  return undefined;
}

export function sanitizeAuditMetadata(
  metadata: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!metadata) return undefined;
  return sanitizeValue(metadata) as Record<string, unknown>;
}

export type AuditActor = {
  id?: string | null;
  email?: string | null;
};

export type AuditInput = {
  type: AuditType;
  severity?: AuditSeverity;
  actor?: AuditActor;
  headers?: Headers;
  metadata?: Record<string, unknown>;
};

export async function recordAuditEvent(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        type: input.type,
        severity: input.severity ?? "INFO",
        actorId: input.actor?.id ?? null,
        actorEmail: input.actor?.email ?? null,
        ip: input.headers ? clientIpFromHeaders(input.headers) : null,
        userAgent: input.headers?.get("user-agent")?.slice(0, 300) ?? null,
        metadata: (sanitizeAuditMetadata(input.metadata) ?? undefined) as
          | Prisma.InputJsonValue
          | undefined,
      },
    });
  } catch (error) {
    console.error(
      "[audit] Failed to persist audit event.",
      input.type,
      error instanceof Error ? error.message : "",
    );
  }
}
