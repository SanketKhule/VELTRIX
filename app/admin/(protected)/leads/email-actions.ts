"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import {
  retryFailedEmail,
  sendNextReminderNow,
} from "@/lib/email-automation";
import { emailControlSchema } from "@/lib/validation";

export async function manageLeadEmailAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = emailControlSchema.safeParse({
    ...raw,
    eventId: raw.eventId || undefined,
  });
  if (!parsed.success) return;

  const { leadId, action, eventId } = parsed.data;
  let ok = false;
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      select: { id: true },
    });
    if (!lead) return;

    if (action === "PAUSE") {
      await prisma.lead.update({
        where: { id: leadId },
        data: { remindersPaused: true },
      });
      ok = true;
    } else if (action === "RESUME") {
      const result = await prisma.lead.updateMany({
        where: { id: leadId, remindersOptedOutAt: null },
        data: { remindersPaused: false },
      });
      ok = result.count === 1;
    } else if (action === "SEND_REMINDER") {
      ok = Boolean(await sendNextReminderNow(leadId));
    } else if (action === "RETRY" && eventId) {
      ok = Boolean(await retryFailedEmail(eventId, leadId));
    }
  } catch (error) {
    console.error("[email-admin] Email control failed.", error);
  }

  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: ok ? "INFO" : "WARNING",
    actor: admin,
    metadata: {
      action: `email-${action.toLowerCase()}`,
      entity: "lead",
      targetId: leadId,
      emailEventId: eventId,
      result: ok ? "success" : "failure",
    },
  });
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin/leads");
}
