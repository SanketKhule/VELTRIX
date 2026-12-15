import { Mail, Pause, Play, RefreshCw, Send } from "lucide-react";
import { manageLeadEmailAction } from "@/app/admin/(protected)/leads/email-actions";
import { StatusBadge } from "@/components/admin/admin-ui";

type EmailEventRow = {
  id: string;
  type: string;
  recipient: string;
  subject: string;
  status: string;
  scheduledFor: Date;
  lastAttemptAt: Date | null;
  sentAt: Date | null;
  deliveredAt: Date | null;
  failedAt: Date | null;
  attemptCount: number;
  lastError: string | null;
  createdAt: Date;
};

function formatDate(value: Date | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(value);
}

function label(type: string): string {
  const labels: Record<string, string> = {
    CLIENT_ACKNOWLEDGEMENT: "Thank You Email",
    ADMIN_NOTIFICATION: "Admin Notification",
    CLIENT_REMINDER_1: "Client Reminder 1",
    CLIENT_REMINDER_2: "Client Reminder 2",
    CLIENT_REMINDER_3: "Client Reminder 3",
    ADMIN_PENDING_REMINDER: "Admin Pending Reminder",
  };
  return labels[type] ?? type.replaceAll("_", " ");
}

export function EmailManagement({
  leadId,
  remindersPaused,
  optedOut,
  events,
}: {
  leadId: string;
  remindersPaused: boolean;
  optedOut: boolean;
  events: EmailEventRow[];
}) {
  const sorted = [...events].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
  const lastSent = sorted
    .filter((event) => event.sentAt)
    .sort((a, b) => (b.sentAt?.getTime() ?? 0) - (a.sentAt?.getTime() ?? 0))[0];
  const nextReminder = [...events]
    .filter(
      (event) =>
        event.type.startsWith("CLIENT_REMINDER") &&
        ["PENDING", "SCHEDULED", "FAILED"].includes(event.status),
    )
    .sort((a, b) => a.scheduledFor.getTime() - b.scheduledFor.getTime())[0];
  const acknowledgement = events.find(
    (event) => event.type === "CLIENT_ACKNOWLEDGEMENT",
  );
  const adminNotification = events.find(
    (event) => event.type === "ADMIN_NOTIFICATION",
  );

  return (
    <section className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6" aria-labelledby="email-management-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="size-4 text-muted-foreground" />
            <p id="email-management-heading" className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Email management</p>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Times are displayed in Asia/Kolkata.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={manageLeadEmailAction}>
            <input type="hidden" name="leadId" value={leadId} />
            <button type="submit" name="action" value="SEND_REMINDER" disabled={optedOut || remindersPaused} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-medium transition-colors hover:border-foreground/25 disabled:cursor-not-allowed disabled:opacity-45"><Send className="size-3" />Send Reminder Now</button>
          </form>
          <form action={manageLeadEmailAction}>
            <input type="hidden" name="leadId" value={leadId} />
            <button type="submit" name="action" value={remindersPaused ? "RESUME" : "PAUSE"} disabled={optedOut} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-medium transition-colors hover:border-foreground/25 disabled:cursor-not-allowed disabled:opacity-45">
              {remindersPaused ? <Play className="size-3" /> : <Pause className="size-3" />}
              {remindersPaused ? "Resume Reminders" : "Pause Reminders"}
            </button>
          </form>
        </div>
      </div>

      {optedOut && <p className="mt-4 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-[11.5px] text-amber-700 dark:text-amber-300">The client opted out. Automatic and manual client reminders are disabled.</p>}

      <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-background/30 p-3.5"><dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground">Thank You Email</dt><dd className="mt-2">{acknowledgement ? <StatusBadge status={acknowledgement.status} /> : "—"}</dd></div>
        <div className="rounded-xl border border-border bg-background/30 p-3.5"><dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground">Admin Notification</dt><dd className="mt-2">{adminNotification ? <StatusBadge status={adminNotification.status} /> : "—"}</dd></div>
        <div className="rounded-xl border border-border bg-background/30 p-3.5"><dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground">Last Email Sent</dt><dd className="mt-2 text-[11px]">{formatDate(lastSent?.sentAt ?? null)}</dd></div>
        <div className="rounded-xl border border-border bg-background/30 p-3.5"><dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground">Next Reminder</dt><dd className="mt-2 text-[11px]">{formatDate(nextReminder?.scheduledFor ?? null)}</dd></div>
      </dl>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-border bg-background/35 font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Delivery status</th><th className="px-4 py-3 font-medium">Scheduled</th><th className="px-4 py-3 font-medium">Last activity</th><th className="px-4 py-3 font-medium">Attempts</th><th className="px-4 py-3 font-medium"><span className="sr-only">Action</span></th></tr></thead>
          <tbody className="divide-y divide-border">
            {sorted.map((event) => (
              <tr key={event.id} className="text-[11px]">
                <td className="max-w-[240px] px-4 py-3"><p className="font-medium">{label(event.type)}</p><p className="mt-0.5 truncate text-[9.5px] text-muted-foreground" title={event.subject}>{event.subject}</p>{event.lastError && <p className="mt-1 line-clamp-2 text-[9.5px] text-red-600 dark:text-red-300">{event.lastError}</p>}</td>
                <td className="px-4 py-3"><StatusBadge status={event.status} /></td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(event.scheduledFor)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(event.deliveredAt ?? event.sentAt ?? event.failedAt ?? event.lastAttemptAt)}</td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">{event.attemptCount}</td>
                <td className="px-4 py-3 text-right">
                  {event.status === "FAILED" && (
                    <form action={manageLeadEmailAction}>
                      <input type="hidden" name="leadId" value={leadId} />
                      <input type="hidden" name="eventId" value={event.id} />
                      <button type="submit" name="action" value="RETRY" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[10px] transition-colors hover:border-foreground/25"><RefreshCw className="size-3" />Retry</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && <p className="py-8 text-center text-[12px] text-muted-foreground">No email history is available for this inquiry.</p>}
      </div>
    </section>
  );
}
