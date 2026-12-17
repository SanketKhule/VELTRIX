"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { requireAdmin, requireRecentReauth, type AdminUser } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { contentTags } from "@/lib/content/loaders";
import { cancelPendingRemindersForLead } from "@/lib/email-automation";
import { parseAmountToMinor } from "@/lib/business/format";
import {
  clientFormSchema,
  documentFormSchema,
  engagementFormSchema,
  leadNotesSchema,
  leadStatusSchema,
  paymentFormSchema,
  pricingFormSchema,
  projectFormSchema,
  serviceFormSchema,
  settingsFormSchema,
  slugSchema,
  slugify,
  taskFormSchema,
  timeEntryFormSchema,
  toList,
  toProcess,
} from "@/lib/validation";

export type AdminActionState = {
  error?: string;
  success?: string;
} | null;

function firstIssue(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined>; formErrors: string[] } }): string {
  const flattened = error.flatten();
  const fieldMessage = Object.values(flattened.fieldErrors).flat().find((m): m is string => Boolean(m));
  return fieldMessage ?? flattened.formErrors[0] ?? "Please check the form and try again.";
}

function isUniqueError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

function buildSlug(input: string | undefined, fallback: string): string | null {
  const candidate = slugify(input?.trim() || fallback);
  return slugSchema.safeParse(candidate).success ? candidate : null;
}

async function auditAdminAction(admin: AdminUser, action: string, entity: string, result: { ok: boolean; targetId?: string; reason?: string }): Promise<void> {
  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: result.ok ? "INFO" : "WARNING",
    actor: admin,
    metadata: { action, entity, targetId: result.targetId, result: result.ok ? "success" : "failure", reason: result.reason },
  });
}

function parseDate(value?: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function revalidateBusiness() {
  revalidatePath("/admin");
  revalidatePath("/admin/clients");
  revalidatePath("/admin/engagements");
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/time");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/documents");
  revalidatePath("/admin/reports");
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}

export async function saveProjectAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = projectFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data;
  const slug = buildSlug(data.slug, data.title);
  if (!slug) return { error: "Slug must use lowercase letters, numbers, and dashes." };
  const payload = { slug, title: data.title, category: data.category, summary: data.summary, overview: data.overview, problem: data.problem, solution: data.solution, features: toList(data.features), technologies: toList(data.technologies), process: toProcess(data.process), liveUrl: data.liveUrl || null, githubUrl: data.githubUrl || null, year: data.year, featured: data.featured, isConcept: data.isConcept, status: data.status, accent: data.accent, sortOrder: data.sortOrder };
  const isUpdate = Boolean(data.id);
  try {
    if (data.id) await prisma.project.update({ where: { id: data.id }, data: payload });
    else data.id = (await prisma.project.create({ data: payload })).id;
    await auditAdminAction(admin, isUpdate ? "update" : "create", "project", { ok: true, targetId: data.id });
  } catch (error) {
    if (isUniqueError(error)) return { error: "A project with this slug already exists." };
    console.error("[admin] Failed to save project.", error);
    return { error: "The project could not be saved. Check the database." };
  }
  updateTag(contentTags.projects); revalidatePath("/"); revalidatePath("/projects"); revalidatePath(`/projects/${slug}`); redirect("/admin/projects?saved=1");
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.project.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "project", { ok, targetId: id, reason: ok ? undefined : "database_error" });
  updateTag(contentTags.projects); revalidatePath("/"); revalidatePath("/projects"); redirect("/admin/projects?deleted=1");
}

export async function saveServiceAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = serviceFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data; const slug = buildSlug(data.slug, data.title);
  if (!slug) return { error: "Slug must use lowercase letters, numbers, and dashes." };
  const payload = { slug, title: data.title, tagline: data.tagline, description: data.description, icon: data.icon, benefits: toList(data.benefits), deliverables: toList(data.deliverables), technologies: toList(data.technologies), process: toProcess(data.process), startingPrice: data.startingPrice, priceNote: data.priceNote || null, published: data.published, sortOrder: data.sortOrder };
  const isUpdate = Boolean(data.id);
  try { if (data.id) await prisma.service.update({ where: { id: data.id }, data: payload }); else data.id = (await prisma.service.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "service", { ok: true, targetId: data.id }); }
  catch (error) { if (isUniqueError(error)) return { error: "A service with this slug already exists." }; console.error(error); return { error: "The service could not be saved. Check the database." }; }
  updateTag(contentTags.services); revalidatePath("/"); revalidatePath("/services"); revalidatePath("/contact"); revalidatePath(`/services/${slug}`); redirect("/admin/services?saved=1");
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.service.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "service", { ok, targetId: id, reason: ok ? undefined : "database_error" });
  updateTag(contentTags.services); revalidatePath("/"); revalidatePath("/services"); redirect("/admin/services?deleted=1");
}

export async function savePricingAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = pricingFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data; const slug = buildSlug(data.slug, data.name);
  if (!slug) return { error: "Slug must use lowercase letters, numbers, and dashes." };
  const payload = { slug, name: data.name, description: data.description, price: data.price, currency: data.currency, timeline: data.timeline, features: toList(data.features), highlighted: data.highlighted, published: data.published, sortOrder: data.sortOrder };
  const isUpdate = Boolean(data.id);
  try { if (data.id) await prisma.pricingPackage.update({ where: { id: data.id }, data: payload }); else data.id = (await prisma.pricingPackage.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "pricing_package", { ok: true, targetId: data.id }); }
  catch (error) { if (isUniqueError(error)) return { error: "A package with this slug already exists." }; console.error(error); return { error: "The package could not be saved. Check the database." }; }
  updateTag(contentTags.pricing); revalidatePath("/"); revalidatePath("/pricing"); redirect("/admin/pricing?saved=1");
}

export async function deletePricingAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.pricingPackage.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "pricing_package", { ok, targetId: id, reason: ok ? undefined : "database_error" });
  updateTag(contentTags.pricing); revalidatePath("/"); revalidatePath("/pricing"); redirect("/admin/pricing?deleted=1");
}

export async function updateLeadStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const parsed = leadStatusSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return;
  let ok = true; try { await prisma.lead.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } }); if (["CONTACTED","QUALIFIED","PROPOSAL_SENT","NEGOTIATING","ACCEPTED","REJECTED","COMPLETED","CLOSED"].includes(parsed.data.status)) await cancelPendingRemindersForLead(parsed.data.id); }
  catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "update_status", "lead", { ok, targetId: parsed.data.id, reason: ok ? undefined : "database_error" });
  revalidatePath("/admin"); revalidatePath("/admin/leads"); revalidatePath(`/admin/leads/${parsed.data.id}`);
}

export async function saveLeadNotesAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = leadNotesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  try { await prisma.lead.update({ where: { id: parsed.data.id }, data: { notes: parsed.data.notes || null } }); await auditAdminAction(admin, "update_notes", "lead", { ok: true, targetId: parsed.data.id }); }
  catch (e) { console.error(e); await auditAdminAction(admin, "update_notes", "lead", { ok: false, targetId: parsed.data.id, reason: "database_error" }); return { error: "Notes could not be saved." }; }
  revalidatePath(`/admin/leads/${parsed.data.id}`); return { success: "Notes saved." };
}

export async function saveSettingsAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = settingsFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data;
  const socials = { github: data.github || undefined, linkedin: data.linkedin || undefined, x: data.x || undefined, instagram: data.instagram || undefined };
  try {
    await prisma.websiteSettings.upsert({ where: { id: "site" }, create: { id: "site", siteName: data.siteName, tagline: data.tagline, contactEmail: data.contactEmail || null, whatsapp: data.whatsapp || null, bookingUrl: data.bookingUrl || null, availability: data.availability, socials }, update: { siteName: data.siteName, tagline: data.tagline, contactEmail: data.contactEmail || null, whatsapp: data.whatsapp || null, bookingUrl: data.bookingUrl || null, availability: data.availability, socials } });
    await auditAdminAction(admin, "update", "settings", { ok: true, targetId: "site" });
  } catch (e) { console.error(e); await auditAdminAction(admin, "update", "settings", { ok: false, targetId: "site", reason: "database_error" }); return { error: "Settings could not be saved. Check the database." }; }
  updateTag(contentTags.settings); revalidatePath("/"); revalidatePath("/contact"); revalidatePath("/admin/settings"); return { success: "Settings saved." };
}
export async function saveClientAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = clientFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const isUpdate = Boolean(d.id);
  try { if (d.id) await prisma.client.update({ where: { id: d.id }, data: { name: d.name, email: d.email, phone: d.phone ?? null, company: d.company ?? null, currency: d.currency, notes: d.notes ?? null } }); else d.id = (await prisma.client.create({ data: { name: d.name, email: d.email, phone: d.phone ?? null, company: d.company ?? null, currency: d.currency, notes: d.notes ?? null } })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "client", { ok: true, targetId: d.id }); }
  catch (e) { console.error(e); return { error: "Client could not be saved." }; }
  revalidateBusiness(); redirect("/admin/clients?saved=1");
}

export async function deleteClientAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.client.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "client", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/clients?deleted=1");
}

export async function saveEngagementAction(_previous: AdminActionState | FormData, maybeFormData?: FormData): Promise<AdminActionState> { const formData = maybeFormData ?? (_previous as FormData);
  const admin = await requireAdmin();
  const parsed = engagementFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const isUpdate = Boolean(d.id);
  const budgetMinor = d.budget ? parseAmountToMinor(d.budget) : null;
  if (d.budget && budgetMinor === null) return { error: "Enter a valid budget amount." };
  const payload = { clientId: d.clientId, title: d.title, description: d.description ?? null, status: d.status, budgetMinor, currency: d.currency, startDate: parseDate(d.startDate), dueDate: parseDate(d.dueDate), completedAt: d.status === "COMPLETED" ? new Date() : null };
  try { if (d.id) await prisma.engagement.update({ where: { id: d.id }, data: payload }); else d.id = (await prisma.engagement.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "engagement", { ok: true, targetId: d.id }); }
  catch (e) { console.error(e); return { error: "Project could not be saved." }; }
  revalidateBusiness(); redirect("/admin/engagements?saved=1");
}

export async function deleteEngagementAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.engagement.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "engagement", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/engagements?deleted=1");
}

export async function saveTaskAction(_previous: AdminActionState | FormData, maybeFormData?: FormData): Promise<AdminActionState> { const formData = maybeFormData ?? (_previous as FormData);
  const admin = await requireAdmin();
  const parsed = taskFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const isUpdate = Boolean(d.id);
  const payload = { engagementId: d.engagementId, title: d.title, description: d.description ?? null, status: d.status, priority: d.priority, dueDate: parseDate(d.dueDate) };
  try { if (d.id) await prisma.task.update({ where: { id: d.id }, data: payload }); else d.id = (await prisma.task.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "task", { ok: true, targetId: d.id }); }
  catch (e) { console.error(e); return { error: "Task could not be saved." }; }
  revalidateBusiness(); redirect("/admin/tasks?saved=1");
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.task.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "task", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/tasks?deleted=1");
}

export async function saveTimeEntryAction(_previous: AdminActionState | FormData, maybeFormData?: FormData): Promise<AdminActionState> { const formData = maybeFormData ?? (_previous as FormData);
  const admin = await requireAdmin();
  const parsed = timeEntryFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const startedAt = parseDate(d.startedAt); const endedAt = parseDate(d.endedAt);
  if (!startedAt || !endedAt || endedAt <= startedAt) return { error: "End time must be after start time." };
  const durationMinutes = Math.max(1, Math.round((endedAt.getTime() - startedAt.getTime()) / 60000));
  const isUpdate = Boolean(d.id);
  const payload = { engagementId: d.engagementId, taskId: d.taskId ?? null, description: d.description ?? null, startedAt, endedAt, durationMinutes };
  try { if (d.id) await prisma.timeEntry.update({ where: { id: d.id }, data: payload }); else d.id = (await prisma.timeEntry.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "time_entry", { ok: true, targetId: d.id }); }
  catch (e) { console.error(e); return { error: "Time entry could not be saved." }; }
  revalidateBusiness(); redirect("/admin/time?saved=1");
}

export async function deleteTimeEntryAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.timeEntry.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "time_entry", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/time?deleted=1");
}

export async function savePaymentAction(_previous: AdminActionState | FormData, maybeFormData?: FormData): Promise<AdminActionState> { const formData = maybeFormData ?? (_previous as FormData);
  const admin = await requireAdmin();
  const parsed = paymentFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const amountMinor = parseAmountToMinor(d.amount);
  if (amountMinor === null) return { error: "Enter a valid amount (e.g. 15000 or 15000.50)." };
  const isUpdate = Boolean(d.id);
  const payload = { clientId: d.clientId, engagementId: d.engagementId ?? null, direction: d.direction, title: d.title, category: d.category ?? null, amountMinor, currency: d.currency, status: d.status, method: d.method, reference: d.reference ?? null, upiId: d.upiId ?? null, dueDate: parseDate(d.dueDate), paidAt: parseDate(d.paidAt), verifiedAt: d.status === "VERIFIED" ? new Date() : null, verifiedById: d.status === "VERIFIED" ? admin.id : null };
  try { if (d.id) await prisma.payment.update({ where: { id: d.id }, data: payload }); else d.id = (await prisma.payment.create({ data: payload })).id; await auditAdminAction(admin, isUpdate ? "update" : "create", "payment", { ok: true, targetId: d.id }); }
  catch (e) { console.error(e); return { error: "Payment could not be saved." }; }
  revalidateBusiness(); redirect("/admin/payments?saved=1");
}

export async function markPaymentStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? ""); const status = String(formData.get("status") ?? "");
  if (!id || !["PENDING","VERIFIED","REJECTED"].includes(status)) return;
  let ok = true; try { await prisma.payment.update({ where: { id }, data: { status: status as "PENDING"|"VERIFIED"|"REJECTED", verifiedAt: status === "VERIFIED" ? new Date() : null, verifiedById: status === "VERIFIED" ? admin.id : null } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "update_status", "payment", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness();
}

export async function deletePaymentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.payment.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "payment", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/payments?deleted=1");
}

export async function createDocumentAction(_previous: AdminActionState | FormData, maybeFormData?: FormData): Promise<AdminActionState> { const formData = maybeFormData ?? (_previous as FormData);
  const admin = await requireAdmin();
  const parsed = documentFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const d = parsed.data; const amountMinor = d.amount ? parseAmountToMinor(d.amount) : null;
  if (d.amount && amountMinor === null) return { error: "Enter a valid amount." };
  const client = await prisma.client.findUnique({ where: { id: d.clientId }, select: { id: true, name: true, email: true, company: true } });
  if (!client) return { error: "Client not found." };
  const engagement = d.engagementId ? await prisma.engagement.findUnique({ where: { id: d.engagementId }, select: { id: true, title: true } }) : null;
  const prefix = d.kind === "QUOTATION" ? "QT" : d.kind === "INVOICE" ? "INV" : "CTR";
  const stamp = Date.now().toString().slice(-6);
  const number = `${prefix}-${new Date().getFullYear()}-${stamp}`;
  const doc = await prisma.document.create({ data: { kind: d.kind, number, clientId: client.id, engagementId: engagement?.id ?? null, title: d.title, recipient: client.email, data: { notes: d.notes ?? "", amountMinor, currency: d.currency, dueDate: d.dueDate ?? "", clientName: client.name, clientCompany: client.company ?? "", engagementTitle: engagement?.title ?? "" } } });
  await auditAdminAction(admin, "create", "document", { ok: true, targetId: doc.id });
  revalidateBusiness(); redirect(`/admin/documents?created=1#${doc.id}`);
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin(); await requireRecentReauth(admin); const id = String(formData.get("id") ?? ""); if (!id) return;
  let ok = true; try { await prisma.document.delete({ where: { id } }); } catch (e) { ok = false; console.error(e); }
  await auditAdminAction(admin, "delete", "document", { ok, targetId: id, reason: ok ? undefined : "database_error" }); revalidateBusiness(); redirect("/admin/documents?deleted=1");
}


