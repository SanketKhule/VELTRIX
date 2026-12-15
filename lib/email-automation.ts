import "server-only";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { sendTransactionalEmail } from "@/lib/email";
import {
  inquiryEmailSubject,
  renderInquiryEmail,
  type InquiryEmailType,
} from "@/lib/email-templates";
import {
  cancelQstashMessage,
  isQstashEnabled,
  publishQstashJob,
} from "@/lib/qstash";

const CLIENT_REMINDER_TYPES: InquiryEmailType[] = [
  "CLIENT_REMINDER_1",
  "CLIENT_REMINDER_2",
  "CLIENT_REMINDER_3",
];
const MAX_ATTEMPTS = 3;

function hoursFromEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 1 && value <= 24 * 30
    ? value
    : fallback;
}

export function reminderScheduleHours() {
  return {
    first: hoursFromEnv("EMAIL_REMINDER_1_HOURS", 24),
    second: hoursFromEnv("EMAIL_REMINDER_2_HOURS", 72),
    third: hoursFromEnv("EMAIL_REMINDER_3_HOURS", 168),
    admin: hoursFromEnv("ADMIN_REMINDER_HOURS", 24),
  };
}

export function remindersEnabled(): boolean {
  return process.env.EMAIL_REMINDERS_ENABLED?.trim().toLowerCase() !== "false";
}

function plusHours(value: Date, hours: number): Date {
  return new Date(value.getTime() + hours * 3_600_000);
}

export function inquiryEmailEventRows(input: {
  leadId: string;
  leadName: string;
  leadEmail: string;
  createdAt: Date;
}): Prisma.EmailEventCreateManyInput[] {
  const schedule = reminderScheduleHours();
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "";
  const row = (
    type: InquiryEmailType,
    recipient: string,
    scheduledFor: Date,
    status: "PENDING" | "SCHEDULED",
  ): Prisma.EmailEventCreateManyInput => ({
    leadId: input.leadId,
    type,
    recipient,
    subject: inquiryEmailSubject(type, input.leadName),
    status,
    scheduledFor,
  });

  return [
    row("CLIENT_ACKNOWLEDGEMENT", input.leadEmail, input.createdAt, "PENDING"),
    row("ADMIN_NOTIFICATION", adminEmail, input.createdAt, "PENDING"),
    row(
      "CLIENT_REMINDER_1",
      input.leadEmail,
      plusHours(input.createdAt, schedule.first),
      "SCHEDULED",
    ),
    row(
      "CLIENT_REMINDER_2",
      input.leadEmail,
      plusHours(input.createdAt, schedule.second),
      "SCHEDULED",
    ),
    row(
      "CLIENT_REMINDER_3",
      input.leadEmail,
      plusHours(input.createdAt, schedule.third),
      "SCHEDULED",
    ),
    row(
      "ADMIN_PENDING_REMINDER",
      adminEmail,
      plusHours(input.createdAt, schedule.admin),
      "SCHEDULED",
    ),
  ];
}

function retryAt(attemptNumber: number): Date | null {
  if (attemptNumber >= MAX_ATTEMPTS) return null;
  const delayMinutes = attemptNumber === 1 ? 15 : 120;
  return new Date(Date.now() + delayMinutes * 60_000);
}

function isClientReminder(type: string): type is InquiryEmailType {
  return CLIENT_REMINDER_TYPES.includes(type as InquiryEmailType);
}

async function endEvent(
  id: string,
  status: "CANCELLED" | "SKIPPED",
  reason: string,
) {
  const now = new Date();
  await prisma.emailEvent.update({
    where: { id },
    data: {
      status,
      lastError: reason,
      nextAttemptAt: null,
      ...(status === "CANCELLED"
        ? { cancelledAt: now }
        : { skippedAt: now }),
    },
  });
}

export type EmailProcessResult = {
  id: string;
  outcome: "sent" | "failed" | "skipped" | "cancelled" | "deferred" | "ignored";
};

export async function processEmailEvent(
  eventId: string,
  options: { force?: boolean } = {},
): Promise<EmailProcessResult> {
  const event = await prisma.emailEvent.findUnique({
    where: { id: eventId },
    include: { lead: true },
  });
  if (!event) return { id: eventId, outcome: "ignored" };
  if (["SENT", "DELIVERED", "CANCELLED", "SKIPPED"].includes(event.status)) {
    return { id: event.id, outcome: "ignored" };
  }
  if (event.attemptCount >= MAX_ATTEMPTS && !options.force) {
    return { id: event.id, outcome: "ignored" };
  }

  const now = new Date();
  if (!options.force) {
    if (event.scheduledFor > now) return { id: event.id, outcome: "deferred" };
    if (event.status === "FAILED" && (!event.nextAttemptAt || event.nextAttemptAt > now)) {
      return { id: event.id, outcome: "deferred" };
    }
  }

  if (isClientReminder(event.type)) {
    if (!remindersEnabled()) return { id: event.id, outcome: "deferred" };
    if (event.lead.remindersOptedOutAt) {
      await endEvent(event.id, "CANCELLED", "Client opted out of reminders.");
      return { id: event.id, outcome: "cancelled" };
    }
    if (!event.lead.emailConsentAt) {
      await endEvent(event.id, "SKIPPED", "No recorded email follow-up consent.");
      return { id: event.id, outcome: "skipped" };
    }
    if (event.lead.remindersPaused) return { id: event.id, outcome: "deferred" };
    if (event.lead.status !== "NEW") {
      await endEvent(event.id, "CANCELLED", "Inquiry is already being handled.");
      return { id: event.id, outcome: "cancelled" };
    }
  }

  if (event.type === "ADMIN_PENDING_REMINDER" && event.lead.status !== "NEW") {
    await endEvent(event.id, "CANCELLED", "Inquiry is already being handled.");
    return { id: event.id, outcome: "cancelled" };
  }

  const attemptNumber = event.attemptCount + 1;
  const claimed = await prisma.emailEvent.updateMany({
    where: {
      id: event.id,
      status: event.status,
      attemptCount: event.attemptCount,
    },
    data: {
      status: "PENDING",
      attemptCount: attemptNumber,
      lastAttemptAt: now,
      nextAttemptAt: null,
    },
  });
  if (claimed.count !== 1) return { id: event.id, outcome: "ignored" };

  const type = event.type as InquiryEmailType;
  const rendered = renderInquiryEmail(type, event.lead);
  const missingRecipient = !event.recipient.trim();
  const result = missingRecipient
    ? { ok: false as const, error: "Email recipient is not configured." }
    : await sendTransactionalEmail({
        to: event.recipient,
        email: rendered,
        idempotencyKey: `veltrix-inquiry-${event.id}`,
      });

  if (result.ok) {
    await prisma.$transaction([
      prisma.emailEvent.update({
        where: { id: event.id },
        data: {
          status: "SENT",
          subject: rendered.subject,
          providerEmailId: result.id,
          sentAt: new Date(),
          failedAt: null,
          lastError: null,
        },
      }),
      prisma.emailDeliveryAttempt.create({
        data: {
          emailEventId: event.id,
          attemptNumber,
          status: "SENT",
          providerEmailId: result.id,
        },
      }),
    ]);
    return { id: event.id, outcome: "sent" };
  }

  const nextAttemptAt = retryAt(attemptNumber);
  await prisma.$transaction([
    prisma.emailEvent.update({
      where: { id: event.id },
      data: {
        status: "FAILED",
        failedAt: new Date(),
        nextAttemptAt,
        lastError: result.error.slice(0, 500),
      },
    }),
    prisma.emailDeliveryAttempt.create({
      data: {
        emailEventId: event.id,
        attemptNumber,
        status: "FAILED",
        errorMessage: result.error.slice(0, 500),
      },
    }),
  ]);
  return { id: event.id, outcome: "failed" };
}

export async function processImmediateInquiryEmails(leadId: string) {
  const events = await prisma.emailEvent.findMany({
    where: {
      leadId,
      type: { in: ["CLIENT_ACKNOWLEDGEMENT", "ADMIN_NOTIFICATION"] },
      status: "PENDING",
    },
    select: { id: true },
  });
  return Promise.all(events.map((event) => processEmailEvent(event.id)));
}

export async function processDueEmailEvents(limit = 25) {
  if (!remindersEnabled()) {
    return { processed: 0, results: [] as EmailProcessResult[], disabled: true };
  }
  const now = new Date();
  const events = await prisma.emailEvent.findMany({
    where: {
      OR: [
        {
          status: { in: ["PENDING", "SCHEDULED"] },
          scheduledFor: { lte: now },
        },
        {
          status: "FAILED",
          nextAttemptAt: { lte: now },
          attemptCount: { lt: MAX_ATTEMPTS },
        },
      ],
    },
    orderBy: { scheduledFor: "asc" },
    take: Math.min(Math.max(limit, 1), 50),
    select: { id: true },
  });
  const results = await Promise.all(
    events.map((event) => processEmailEvent(event.id)),
  );
  return { processed: results.length, results, disabled: false };
}

/**
 * Schedules durable delivery through QStash. Without QStash configuration the
 * existing cron-based processor remains the fallback, so no reminder is lost.
 */
export async function scheduleQstashRemindersForLead(leadId: string) {
  if (!isQstashEnabled()) return { enabled: false, scheduled: 0 };
  const events = await prisma.emailEvent.findMany({
    where: {
      leadId,
      status: "SCHEDULED",
      qstashMessageId: null,
      type: { in: [...CLIENT_REMINDER_TYPES, "ADMIN_PENDING_REMINDER"] },
    },
    select: { id: true, scheduledFor: true },
  });

  let scheduled = 0;
  for (const event of events) {
    const delaySeconds = Math.max(
      0,
      Math.ceil((event.scheduledFor.getTime() - Date.now()) / 1000),
    );
    const result = await publishQstashJob(
      { kind: "email", eventId: event.id },
      {
        path: "/api/qstash/email",
        delaySeconds,
        deduplicationId: `veltrix-email-${event.id}`,
      },
    );
    if (!result.messageId) continue;

    const claimed = await prisma.emailEvent.updateMany({
      where: { id: event.id, qstashMessageId: null },
      data: { qstashMessageId: result.messageId },
    });
    if (claimed.count === 1) {
      scheduled += 1;
    } else {
      await cancelQstashMessage(result.messageId);
    }
  }
  return { enabled: true, scheduled };
}

export async function cancelPendingRemindersForLead(leadId: string) {
  const messageIds = await prisma.emailEvent.findMany({
    where: {
      leadId,
      type: {
        in: [
          "CLIENT_REMINDER_1",
          "CLIENT_REMINDER_2",
          "CLIENT_REMINDER_3",
          "ADMIN_PENDING_REMINDER",
        ],
      },
      status: { in: ["PENDING", "SCHEDULED", "FAILED"] },
      qstashMessageId: { not: null },
    },
    select: { qstashMessageId: true },
  });
  await Promise.all(
    messageIds.map((row) => cancelQstashMessage(row.qstashMessageId)),
  );

  await prisma.emailEvent.updateMany({
    where: {
      leadId,
      type: {
        in: [
          "CLIENT_REMINDER_1",
          "CLIENT_REMINDER_2",
          "CLIENT_REMINDER_3",
          "ADMIN_PENDING_REMINDER",
        ],
      },
      status: { in: ["PENDING", "SCHEDULED", "FAILED"] },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      nextAttemptAt: null,
      lastError: "Inquiry is already being handled.",
    },
  });
}

export async function sendNextReminderNow(leadId: string) {
  const event = await prisma.emailEvent.findFirst({
    where: {
      leadId,
      type: { in: CLIENT_REMINDER_TYPES },
      status: { in: ["SCHEDULED", "PENDING", "FAILED"] },
    },
    orderBy: { scheduledFor: "asc" },
    select: { id: true },
  });
  if (!event) return null;
  await prisma.emailEvent.update({
    where: { id: event.id },
    data: { scheduledFor: new Date(), nextAttemptAt: new Date(), status: "SCHEDULED" },
  });
  return processEmailEvent(event.id, { force: true });
}

export async function retryFailedEmail(eventId: string, leadId: string) {
  const event = await prisma.emailEvent.findFirst({
    where: { id: eventId, leadId, status: "FAILED" },
    select: { id: true },
  });
  if (!event) return null;
  await prisma.emailEvent.update({
    where: { id: event.id },
    data: { status: "SCHEDULED", scheduledFor: new Date(), nextAttemptAt: new Date() },
  });
  return processEmailEvent(event.id, { force: true });
}
