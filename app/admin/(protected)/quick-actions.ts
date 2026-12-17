"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireRecentReauth } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { parseAmountToMinor } from "@/lib/business/format";
import { documentFormSchema, engagementFormSchema, paymentFormSchema, taskFormSchema, timeEntryFormSchema } from "@/lib/validation";
import { recordAuditEvent, AUDIT_TYPES } from "@/lib/audit";

function parseDate(value?: string): Date | null { if (!value) return null; const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d; }
function revalidateBusiness() { for (const p of ["/admin","/admin/clients","/admin/engagements","/admin/tasks","/admin/time","/admin/payments","/admin/documents","/admin/reports"]) revalidatePath(p); }

export async function quickSaveTaskAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); const parsed = taskFormSchema.safeParse(Object.fromEntries(formData.entries())); if (!parsed.success) return;
  const d = parsed.data; await prisma.task.create({ data: { engagementId: d.engagementId, title: d.title, description: d.description ?? null, status: d.status, priority: d.priority, dueDate: parseDate(d.dueDate) } });
  await recordAuditEvent({ type: AUDIT_TYPES.ADMIN_ACTION, severity: "INFO", actor: admin, metadata: { action: "create", entity: "task", result: "success" } }); revalidateBusiness(); redirect("/admin/tasks?saved=1");
}
export async function quickSaveTimeEntryAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); const parsed = timeEntryFormSchema.safeParse(Object.fromEntries(formData.entries())); if (!parsed.success) return;
  const d = parsed.data; const startedAt = parseDate(d.startedAt); const endedAt = parseDate(d.endedAt); if (!startedAt || !endedAt || endedAt <= startedAt) return;
  await prisma.timeEntry.create({ data: { engagementId: d.engagementId, taskId: d.taskId ?? null, description: d.description ?? null, startedAt, endedAt, durationMinutes: Math.max(1, Math.round((endedAt.getTime()-startedAt.getTime())/60000)) } });
  await recordAuditEvent({ type: AUDIT_TYPES.ADMIN_ACTION, severity: "INFO", actor: admin, metadata: { action: "create", entity: "time_entry", result: "success" } }); revalidateBusiness(); redirect("/admin/time?saved=1");
}
export async function quickSavePaymentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); const parsed = paymentFormSchema.safeParse(Object.fromEntries(formData.entries())); if (!parsed.success) return;
  const d = parsed.data; const amountMinor = parseAmountToMinor(d.amount); if (amountMinor === null) return;
  await prisma.payment.create({ data: { clientId: d.clientId, engagementId: d.engagementId ?? null, direction: d.direction, title: d.title, category: d.category ?? null, amountMinor, currency: d.currency, status: d.status, method: d.method, reference: d.reference ?? null, upiId: d.upiId ?? null, dueDate: parseDate(d.dueDate), paidAt: parseDate(d.paidAt), verifiedAt: d.status === "VERIFIED" ? new Date() : null, verifiedById: d.status === "VERIFIED" ? admin.id : null } });
  await recordAuditEvent({ type: AUDIT_TYPES.ADMIN_ACTION, severity: "INFO", actor: admin, metadata: { action: "create", entity: "payment", result: "success" } }); revalidateBusiness(); redirect("/admin/payments?saved=1");
}
export async function quickCreateDocumentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); const parsed = documentFormSchema.safeParse(Object.fromEntries(formData.entries())); if (!parsed.success) return;
  const d = parsed.data; const amountMinor = d.amount ? parseAmountToMinor(d.amount) : null; if (d.amount && amountMinor === null) return;
  const client = await prisma.client.findUnique({ where: { id: d.clientId }, select: { id: true, name: true, email: true, company: true } }); if (!client) return;
  const engagement = d.engagementId ? await prisma.engagement.findUnique({ where: { id: d.engagementId }, select: { id: true, title: true } }) : null;
  const prefix = d.kind === "QUOTATION" ? "QT" : d.kind === "INVOICE" ? "INV" : "CTR";
  const number = `${prefix}-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
  await prisma.document.create({ data: { kind: d.kind, number, clientId: client.id, engagementId: engagement?.id ?? null, title: d.title, recipient: client.email, data: { notes: d.notes ?? "", amountMinor, currency: d.currency, dueDate: d.dueDate ?? "", clientName: client.name, clientCompany: client.company ?? "", engagementTitle: engagement?.title ?? "" } } });
  await recordAuditEvent({ type: AUDIT_TYPES.ADMIN_ACTION, severity: "INFO", actor: admin, metadata: { action: "create", entity: "document", result: "success" } }); revalidateBusiness(); redirect("/admin/documents?created=1");
}
