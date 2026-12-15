"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin, requireRecentReauth } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { contentTags } from "@/lib/content/loaders";
import { feedbackModerationSchema } from "@/lib/validation";

function refreshFeedback() {
  updateTag(contentTags.feedback);
  revalidatePath("/admin/feedback");
  revalidatePath("/");
}

export async function moderateFeedbackAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const parsed = feedbackModerationSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) return;

  const { id, action } = parsed.data;
  let updated = 0;
  try {
    if (action === "APPROVE" || action === "REJECT") {
      const result = await prisma.feedback.updateMany({
        where: { id },
        data: {
          status: action === "APPROVE" ? "APPROVED" : "REJECTED",
          featured: action === "REJECT" ? false : undefined,
          reviewedAt: new Date(),
          reviewedById: admin.id,
        },
      });
      updated = result.count;
    } else {
      const result = await prisma.feedback.updateMany({
        where: { id, status: "APPROVED" },
        data: {
          featured: action === "FEATURE",
          reviewedAt: new Date(),
          reviewedById: admin.id,
        },
      });
      updated = result.count;
    }
  } catch (error) {
    console.error("[feedback] Moderation failed.", error);
  }

  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: updated ? "INFO" : "WARNING",
    actor: admin,
    metadata: {
      action: action.toLowerCase(),
      entity: "feedback",
      targetId: id,
      result: updated ? "success" : "failure",
    },
  });
  if (updated) refreshFeedback();
}

export async function deleteFeedbackAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? "");
  if (!id || id.length > 64) return;

  let deleted = false;
  try {
    const result = await prisma.feedback.deleteMany({ where: { id } });
    deleted = result.count === 1;
  } catch (error) {
    console.error("[feedback] Delete failed.", error);
  }
  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: deleted ? "INFO" : "WARNING",
    actor: admin,
    metadata: {
      action: "delete",
      entity: "feedback",
      targetId: id,
      result: deleted ? "success" : "failure",
    },
  });
  if (deleted) refreshFeedback();
}
