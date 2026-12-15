"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyReminderOptOutToken } from "@/lib/email-preferences";

export async function optOutRemindersAction(formData: FormData): Promise<void> {
  const leadId = String(formData.get("lead") ?? "");
  const token = String(formData.get("token") ?? "");
  if (
    leadId.length > 64 ||
    token.length > 200 ||
    !verifyReminderOptOutToken(leadId, token)
  ) {
    redirect("/email-preferences/opt-out?status=invalid");
  }

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.lead.updateMany({
      where: { id: leadId },
      data: { remindersOptedOutAt: now, remindersPaused: true },
    });
    await tx.emailEvent.updateMany({
      where: {
        leadId,
        type: {
          in: [
            "CLIENT_REMINDER_1",
            "CLIENT_REMINDER_2",
            "CLIENT_REMINDER_3",
          ],
        },
        status: { in: ["PENDING", "SCHEDULED", "FAILED"] },
      },
      data: {
        status: "CANCELLED",
        cancelledAt: now,
        nextAttemptAt: null,
        lastError: "Client opted out of automatic reminders.",
      },
    });
  });
  redirect("/email-preferences/opt-out?status=success");
}
