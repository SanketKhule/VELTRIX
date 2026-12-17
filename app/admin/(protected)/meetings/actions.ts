"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireRecentReauth } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { deleteMeetingEvent } from "@/lib/google-calendar";

export async function cancelMeetingAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? "");
  if (!id || id.length > 64) return;

  let updated = 0;
  let calendarCancelled = false;
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      select: { status: true, calendarEventId: true },
    });
    if (meeting?.status === "CONFIRMED") {
      if (meeting.calendarEventId) {
        const result = await deleteMeetingEvent(meeting.calendarEventId);
        calendarCancelled = result.ok;
      } else {
        calendarCancelled = true;
      }
      const result = await prisma.meeting.updateMany({
        where: { id, status: "CONFIRMED" },
        data: { status: "CANCELLED" },
      });
      updated = result.count;
    }
  } catch (error) {
    console.error("[meetings] Admin cancellation failed.", error);
  }

  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: updated ? "INFO" : "WARNING",
    actor: admin,
    metadata: {
      action: "cancel",
      entity: "meeting",
      targetId: id,
      result: updated ? "success" : "failure",
      calendarCancelled,
    },
  });
  if (updated) revalidatePath("/admin/meetings");
}
