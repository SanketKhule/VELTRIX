import type { Metadata } from "next";
import {
  Fingerprint,
  KeyRound,
  Laptop,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import {
  MfaManager,
  PasswordChangeForm,
  ReauthForm,
  SessionsCard,
} from "@/components/admin/security-forms";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { hasRecentReauth } from "@/lib/security/reauth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Security" };

export const instant = false;

function formatTimestamp(value: Date | null | undefined): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

const severityStyles: Record<string, string> = {
  INFO: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  WARNING:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  HIGH: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  CRITICAL:
    "border-red-600/40 bg-red-600/15 text-red-700 dark:text-red-300",
};

function Card({
  icon,
  title,
  description,
  children,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border p-5 sm:p-6",
        accent
          ? "border-primary/30 bg-primary/[0.04]"
          : "border-border bg-card/40",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-background/50 text-primary">
          {icon}
        </span>
        <div>
          <h2 className="font-heading text-[15px] font-medium">{title}</h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function AdminSecurityPage({
  searchParams,
}: {
  searchParams: Promise<{ reauth?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const reauthNotice = params.reauth;

  let data:
    | {
        totpEnabledAt: Date | null;
        recoveryCodeCount: number;
        lastLoginAt: Date | null;
        passwordChangedAt: Date | null;
        sessionVersion: number;
        logs: {
          id: string;
          type: string;
          severity: string;
          actorEmail: string | null;
          ip: string | null;
          createdAt: Date;
        }[];
        reauthActive: boolean;
      }
    | null = null;

  try {
    const [user, logs, reauthActive] = await Promise.all([
      prisma.user.findUnique({
        where: { id: admin.id },
        select: {
          totpEnabledAt: true,
          recoveryCodeHashes: true,
          lastLoginAt: true,
          passwordChangedAt: true,
          sessionVersion: true,
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
          id: true,
          type: true,
          severity: true,
          actorEmail: true,
          ip: true,
          createdAt: true,
        },
      }),
      hasRecentReauth(admin.id),
    ]);

    if (user) {
      data = {
        totpEnabledAt: user.totpEnabledAt,
        recoveryCodeCount: user.recoveryCodeHashes.length,
        lastLoginAt: user.lastLoginAt,
        passwordChangedAt: user.passwordChangedAt,
        sessionVersion: user.sessionVersion,
        logs,
        reauthActive,
      };
    }
  } catch {
    data = null;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Protection"
        title="Security"
        description="Account credentials, two-factor authentication, session revocation, and the administrative audit trail."
      />

      {!data && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5 text-[13px] leading-relaxed text-muted-foreground">
          The security controls could not read their current state because the
          database is unreachable. Actions below will fail safely until it
          recovers.
        </div>
      )}

      {reauthNotice === "required" && (
        <p
          role="alert"
          className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-amber-700 dark:text-amber-300"
        >
          That action needs a recent authentication confirmation. Confirm below
          and retry the action.
        </p>
      )}

      {reauthNotice === "limited" && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
        >
          Too many sensitive actions. Wait a few minutes before trying again.
        </p>
      )}

      {data && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Two-factor",
              value: data.totpEnabledAt ? "Enabled" : "Not enabled",
              hint: data.totpEnabledAt
                ? `${data.recoveryCodeCount} recovery codes left`
                : "Password-only sign-in",
              accent: Boolean(data.totpEnabledAt),
            },
            {
              label: "Recent auth",
              value: data.reauthActive ? "Confirmed" : "Required",
              hint: "15-minute reauthentication window",
              accent: data.reauthActive,
            },
            {
              label: "Last sign-in",
              value: formatTimestamp(data.lastLoginAt),
              hint: "Successful credential sign-in",
            },
            {
              label: "Password set",
              value: formatTimestamp(data.passwordChangedAt),
              hint: `Session revision ${data.sessionVersion}`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className={cn(
                "rounded-2xl border p-4",
                item.accent
                  ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                  : "border-border bg-card/40",
              )}
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-2 text-[15px] font-medium">{item.value}</p>
              <p className="mt-1 text-[10.5px] text-muted-foreground">
                {item.hint}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card
          icon={<Fingerprint className="size-4" />}
          title="Recent authentication"
          description="Re-prove possession of your password and second factor before destructive changes."
          accent={Boolean(data && !data.reauthActive)}
        >
          <ReauthForm mfaEnabled={Boolean(data?.totpEnabledAt)} />
        </Card>

        <Card
          icon={<ShieldCheck className="size-4" />}
          title="Two-factor authentication"
          description="TOTP authenticator app with single-use recovery codes."
        >
          <MfaManager enabled={Boolean(data?.totpEnabledAt)} />
        </Card>

        <Card
          icon={<KeyRound className="size-4" />}
          title="Password"
          description="Changing the password revokes every session and reset link."
        >
          <PasswordChangeForm />
        </Card>

        <Card
          icon={<Laptop className="size-4" />}
          title="Sessions"
          description="JWT sessions honour a database-backed revision so revocation is immediate."
        >
          <SessionsCard reauthActive={Boolean(data?.reauthActive)} />
        </Card>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card/40">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <ScrollText className="size-4 text-muted-foreground" />
          <h2 className="font-heading text-[15px] font-medium">
            Recent security events
          </h2>
        </div>
        {!data || data.logs.length === 0 ? (
          <p className="px-5 py-8 text-center text-[12px] text-muted-foreground">
            {data ? "No security events recorded yet." : "Audit log unavailable."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-normal">Event</th>
                  <th className="px-3 py-3 font-normal">Severity</th>
                  <th className="px-3 py-3 font-normal">Actor</th>
                  <th className="px-3 py-3 font-normal">IP</th>
                  <th className="px-5 py-3 font-normal">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.06em]">
                      {log.type.replaceAll("_", " ")}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em]",
                          severityStyles[log.severity] ??
                            "border-border bg-card text-muted-foreground",
                        )}
                      >
                        {log.severity}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-2.5 text-muted-foreground">
                      {log.actorEmail ?? "system"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">
                      {log.ip ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-[9.5px] text-muted-foreground">
                      {formatTimestamp(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
