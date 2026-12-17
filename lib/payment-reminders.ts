import "server-only";
import { prisma } from "@/lib/db";
import { formatDate, formatMinor } from "@/lib/business/format";
import { sendTransactionalEmail } from "@/lib/email";
import {
  paymentReminderSubject,
  renderPaymentReminderEmail,
} from "@/lib/email-templates";
import {
  cancelQstashMessage,
  isQstashEnabled,
  publishQstashJob,
} from "@/lib/qstash";
import { notifyPendingPayment } from "@/lib/telegram";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const DUE_SOON = "DUE_SOON";
const OVERDUE = "OVERDUE";

function daysFromEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 1 && value <= 30 ? value : fallback;
}

export function paymentRemindersEnabled(): boolean {
  return (
    process.env.PAYMENT_REMINDERS_ENABLED?.trim().toLowerCase() !== "false"
  );
}

function retryAt(attemptNumber: number): Date | null {
  if (attemptNumber >= MAX_ATTEMPTS) return null;
  return new Date(Date.now() + (attemptNumber === 1 ? 6 : 24) * 60 * 60 * 1000);
}

async function publishReminder(
  reminderId: string,
  scheduledFor: Date,
): Promise<string | null> {
  if (!isQstashEnabled()) return null;
  const delaySeconds = Math.max(
    0,
    Math.ceil((scheduledFor.getTime() - Date.now()) / 1000),
  );
  const result = await publishQstashJob(
    { kind: "payment-reminder", reminderId },
    {
      path: "/api/qstash/payment-reminder",
      delaySeconds,
      deduplicationId: `veltrix-payment-${reminderId}`,
    },
  );
  if (!result.messageId) return null;
  return result.messageId;
}

export async function schedulePaymentReminders() {
  if (!paymentRemindersEnabled()) {
    return { created: 0, scheduled: 0, disabled: true };
  }

  const now = new Date();
  const soonUntil = new Date(
    now.getTime() + daysFromEnv("PAYMENT_REMINDER_DAYS", 3) * DAY_MS,
  );
  const overdueBefore = new Date(
    now.getTime() - daysFromEnv("PAYMENT_OVERDUE_REMINDER_DAYS", 7) * DAY_MS,
  );

  const [upcoming, overdue] = await Promise.all([
    prisma.payment.findMany({
      where: {
        direction: "INCOME",
        status: "PENDING",
        dueDate: { gte: now, lte: soonUntil },
      },
      include: { client: { select: { name: true, email: true } } },
    }),
    prisma.payment.findMany({
      where: {
        direction: "INCOME",
        status: "PENDING",
        dueDate: { lt: overdueBefore },
      },
      include: { client: { select: { name: true, email: true } } },
    }),
  ]);

  let created = 0;
  let scheduled = 0;

  for (const [payments, type] of [
    [upcoming, DUE_SOON],
    [overdue, OVERDUE],
  ] as const) {
    for (const payment of payments) {
      if (!payment.client.email.trim() || !payment.dueDate) continue;
      const existing = await prisma.paymentReminder.findUnique({
        where: { paymentId_type: { paymentId: payment.id, type } },
        select: { id: true },
      });
      if (existing) continue;

      const scheduledFor =
        type === DUE_SOON
          ? new Date(
              Math.max(
                payment.dueDate.getTime() -
                  daysFromEnv("PAYMENT_REMINDER_DAYS", 3) * DAY_MS,
                Date.now(),
              ),
            )
          : now;
      const subject = paymentReminderSubject(type === OVERDUE);
      let reminder;
      try {
        reminder = await prisma.paymentReminder.create({
          data: {
            paymentId: payment.id,
            type,
            recipient: payment.client.email,
            subject,
            scheduledFor,
          },
          select: { id: true },
        });
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === "P2002"
        ) {
          continue;
        }
        throw error;
      }
      created += 1;

      const messageId = await publishReminder(reminder.id, scheduledFor);
      if (messageId) {
        const claimed = await prisma.paymentReminder.updateMany({
          where: { id: reminder.id, qstashMessageId: null },
          data: { qstashMessageId: messageId },
        });
        if (claimed.count !== 1) await cancelQstashMessage(messageId);
        else scheduled += 1;
      }

      try {
        await notifyPendingPayment({
          id: payment.id,
          client: payment.client.name,
          description: payment.title,
          amount: formatMinor(payment.amountMinor, payment.currency),
          dueDate: formatDate(payment.dueDate),
          status: type === OVERDUE ? "OVERDUE" : "DUE SOON",
          direction: payment.direction,
        });
      } catch (error) {
        console.error("[payments] Telegram notification failed.", error);
      }
    }
  }

  return { created, scheduled, disabled: false };
}

export type PaymentReminderResult = {
  reminderId: string;
  outcome: "sent" | "failed" | "skipped" | "deferred" | "ignored";
};

export async function sendPaymentReminder(
  reminderId: string,
  options: { force?: boolean } = {},
): Promise<PaymentReminderResult> {
  const reminder = await prisma.paymentReminder.findUnique({
    where: { id: reminderId },
    include: {
      payment: {
        include: { client: { select: { name: true, email: true } } },
      },
    },
  });
  if (!reminder) return { reminderId, outcome: "ignored" };
  if (reminder.sentAt) return { reminderId, outcome: "ignored" };
  if (!paymentRemindersEnabled()) return { reminderId, outcome: "deferred" };
  if (reminder.attemptCount >= MAX_ATTEMPTS && !options.force) {
    return { reminderId, outcome: "ignored" };
  }
  if (!options.force && reminder.scheduledFor > new Date()) {
    return { reminderId, outcome: "deferred" };
  }
  if (
    reminder.payment.status !== "PENDING" ||
    reminder.payment.direction !== "INCOME"
  ) {
    await prisma.paymentReminder.update({
      where: { id: reminder.id },
      data: { status: "CANCELLED", lastError: "Payment is no longer pending." },
    });
    return { reminderId, outcome: "skipped" };
  }

  const attemptNumber = reminder.attemptCount + 1;
  const claimed = await prisma.paymentReminder.updateMany({
    where: { id: reminder.id, attemptCount: reminder.attemptCount, sentAt: null },
    data: { attemptCount: attemptNumber, status: "PENDING" },
  });
  if (claimed.count !== 1) return { reminderId, outcome: "ignored" };

  const daysUntilDue = reminder.payment.dueDate
    ? Math.ceil(
        (reminder.payment.dueDate.getTime() - Date.now()) / DAY_MS,
      )
    : 0;
  const rendered = renderPaymentReminderEmail({
    clientName: reminder.payment.client.name,
    title: reminder.payment.title,
    amountMinor: reminder.payment.amountMinor,
    currency: reminder.payment.currency,
    dueDate: reminder.payment.dueDate,
    daysUntilDue,
    overdue: reminder.type === OVERDUE || daysUntilDue < 0,
  });
  const result = reminder.recipient.trim()
    ? await sendTransactionalEmail({
        to: reminder.recipient,
        email: rendered,
        idempotencyKey: `veltrix-payment-reminder-${reminder.id}`,
      })
    : { ok: false as const, error: "Recipient is not configured." };

  if (result.ok) {
    await prisma.paymentReminder.update({
      where: { id: reminder.id },
      data: {
        status: "SENT",
        sentAt: new Date(),
        subject: rendered.subject,
        providerEmailId: result.id,
        lastError: null,
      },
    });
    return { reminderId, outcome: "sent" };
  }

  const nextAttemptAt = retryAt(attemptNumber);
  await prisma.paymentReminder.update({
    where: { id: reminder.id },
    data: {
      status: "FAILED",
      ...(nextAttemptAt ? { scheduledFor: nextAttemptAt } : {}),
      lastError: result.error.slice(0, 500),
    },
  });
  return { reminderId, outcome: "failed" };
}

export async function processDuePaymentReminders(limit = 20) {
  if (!paymentRemindersEnabled()) {
    return { processed: 0, results: [] as PaymentReminderResult[], disabled: true };
  }
  const reminders = await prisma.paymentReminder.findMany({
    where: {
      sentAt: null,
      status: { in: ["PENDING", "FAILED"] },
      scheduledFor: { lte: new Date() },
      attemptCount: { lt: MAX_ATTEMPTS },
    },
    orderBy: { scheduledFor: "asc" },
    take: Math.min(Math.max(limit, 1), 50),
    select: { id: true },
  });
  const results = await Promise.all(
    reminders.map((reminder) => sendPaymentReminder(reminder.id)),
  );
  return { processed: results.length, results, disabled: false };
}
