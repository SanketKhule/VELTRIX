import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import { assertRuntimeEnv } from "@/lib/security/env";
import {
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
} from "@/lib/security/login-throttle";
import { verifyTotpCode, verifyRecoveryCode } from "@/lib/security/totp";
import { loginSchema } from "@/lib/validation";

assertRuntimeEnv();

const PASSWORD_COST = 12;
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

let dummyHashPromise: Promise<string> | null = null;

function dummyPasswordHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = bcrypt.hash(
      "veltrix-timing-placeholder-not-a-real-password",
      PASSWORD_COST,
    );
  }
  return dummyHashPromise;
}

async function auditLoginFailure(
  type: (typeof AUDIT_TYPES)[keyof typeof AUDIT_TYPES],
  email: string,
  headers: Headers,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  await recordAuditEvent({
    type,
    severity: "WARNING",
    headers,
    metadata: { email, ...metadata },
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
    updateAge: 30 * 60,
  },
  jwt: {
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    Credentials({
      name: "Administrator",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        code: { label: "Authenticator code", type: "text" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const headers = request?.headers instanceof Headers ? request.headers : new Headers();
        const ip = clientIpFromHeaders(headers);
        const email = parsed.data.email;

        const attemptLimit = await rateLimit(
          `login-attempt:${ip}`,
          30,
          15 * 60 * 1000,
        );
        if (!attemptLimit.ok) {
          await recordAuditEvent({
            type: AUDIT_TYPES.LOGIN_BLOCKED,
            severity: "WARNING",
            headers,
            metadata: {
              email,
              scope: "ip_attempts",
              retryAfterSeconds: attemptLimit.retryAfterSeconds,
            },
          });
          return null;
        }

        const throttle = await checkLoginThrottle(email, ip);
        if (throttle.limited) {
          await recordAuditEvent({
            type: AUDIT_TYPES.LOGIN_BLOCKED,
            severity: "WARNING",
            headers,
            metadata: {
              email,
              retryAfterSeconds: throttle.retryAfterSeconds,
            },
          });
          return null;
        }

        try {
          const user = await prisma.user.findUnique({ where: { email } });

          if (!user) {
            await bcrypt.compare(parsed.data.password, await dummyPasswordHash());
            await recordLoginFailure(email, ip);
            await auditLoginFailure(AUDIT_TYPES.LOGIN_FAILED, email, headers, {
              reason: "invalid_credentials",
            });
            return null;
          }

          const valid = await bcrypt.compare(
            parsed.data.password,
            user.passwordHash,
          );
          if (!valid) {
            await recordLoginFailure(email, ip);
            await auditLoginFailure(AUDIT_TYPES.LOGIN_FAILED, email, headers, {
              reason: "invalid_credentials",
            });
            return null;
          }

          if (user.totpEnabledAt) {
            const code = parsed.data.code?.trim();
            if (!code) {
              await recordLoginFailure(email, ip);
              await auditLoginFailure(
                AUDIT_TYPES.LOGIN_MFA_FAILED,
                email,
                headers,
                { reason: "missing_code" },
              );
              return null;
            }

            let recoveryHashes = user.recoveryCodeHashes;
            let usedRecoveryCode = false;
            let secondFactorValid = verifyTotpCode(
              user.totpSecret ?? "",
              code,
            );

            if (!secondFactorValid) {
              const recovery = verifyRecoveryCode(code, user.recoveryCodeHashes);
              if (recovery.ok) {
                secondFactorValid = true;
                usedRecoveryCode = true;
                recoveryHashes = recovery.remaining;
              }
            }

            if (!secondFactorValid) {
              await recordLoginFailure(email, ip);
              await auditLoginFailure(
                AUDIT_TYPES.LOGIN_MFA_FAILED,
                email,
                headers,
                { reason: "invalid_code" },
              );
              return null;
            }

            if (usedRecoveryCode) {
              await prisma.user.update({
                where: { id: user.id },
                data: { recoveryCodeHashes: recoveryHashes },
              });
              await recordAuditEvent({
                type: AUDIT_TYPES.LOGIN_RECOVERY_CODE_USED,
                severity: "HIGH",
                actor: { id: user.id, email: user.email },
                headers,
                metadata: {
                  remainingRecoveryCodes: recoveryHashes.length,
                },
              });
            }
          }

          await clearLoginFailures(email, ip);

          const upgradedHash =
            typeof bcrypt.getRounds === "function" &&
            bcrypt.getRounds(user.passwordHash) < PASSWORD_COST;
          const passwordHash = upgradedHash
            ? await bcrypt.hash(parsed.data.password, PASSWORD_COST)
            : undefined;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              lastLoginAt: new Date(),
              ...(passwordHash ? { passwordHash } : {}),
            },
          });

          await recordAuditEvent({
            type: AUDIT_TYPES.LOGIN_SUCCESS,
            severity: "INFO",
            actor: { id: user.id, email: user.email },
            headers,
            metadata: { mfa: Boolean(user.totpEnabledAt), hashUpgraded: upgradedHash },
          });

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            sessionVersion: user.sessionVersion,
          };
        } catch (error) {
          console.error(
            "[auth] Credential verification failed.",
            error instanceof Error ? error.message : "",
          );
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "ADMIN";
        token.sessionVersion =
          (user as { sessionVersion?: number }).sessionVersion ?? 0;
        token.authTime = Math.floor(Date.now() / 1000);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as string) ?? "ADMIN";
        session.user.sessionVersion = (token.sessionVersion as number) ?? 0;
      }
      return session;
    },
  },
  events: {
    async signOut(message) {
      const token =
        "token" in message && message.token
          ? (message.token as { id?: string; email?: string })
          : null;
      await recordAuditEvent({
        type: AUDIT_TYPES.SIGN_OUT,
        severity: "INFO",
        actor: token ? { id: token.id, email: token.email } : undefined,
      });
    },
  },
});
