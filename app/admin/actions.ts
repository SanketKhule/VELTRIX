"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { requireAdmin, requireRecentReauth, type AdminUser } from "@/lib/admin-auth";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import { contentTags } from "@/lib/content/loaders";
import { cancelPendingRemindersForLead } from "@/lib/email-automation";
import {
  leadNotesSchema,
  leadStatusSchema,
  pricingFormSchema,
  projectFormSchema,
  serviceFormSchema,
  settingsFormSchema,
  slugSchema,
  slugify,
  toList,
  toProcess,
} from "@/lib/validation";

export type AdminActionState = {
  error?: string;
  success?: string;
} | null;

function firstIssue(error: {
  flatten: () => {
    fieldErrors: Record<string, string[] | undefined>;
    formErrors: string[];
  };
}): string {
  const flattened = error.flatten();
  const fieldMessage = Object.values(flattened.fieldErrors)
    .flat()
    .find((message): message is string => Boolean(message));
  return (
    fieldMessage ??
    flattened.formErrors[0] ??
    "Please check the form and try again."
  );
}

function isUniqueError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "P2002"
  );
}

function buildSlug(input: string | undefined, fallback: string): string | null {
  const candidate = slugify(input?.trim() || fallback);
  return slugSchema.safeParse(candidate).success ? candidate : null;
}

async function auditAdminAction(
  admin: AdminUser,
  action: string,
  entity: string,
  result: {
    ok: boolean;
    targetId?: string;
    reason?: string;
  },
): Promise<void> {
  await recordAuditEvent({
    type: AUDIT_TYPES.ADMIN_ACTION,
    severity: result.ok ? "INFO" : "WARNING",
    actor: admin,
    metadata: {
      action,
      entity,
      targetId: result.targetId,
      result: result.ok ? "success" : "failure",
      reason: result.reason,
    },
  });
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}

export async function saveProjectAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = projectFormSchema.safeParse(raw);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const data = parsed.data;
  const slug = buildSlug(data.slug, data.title);
  if (!slug) {
    return { error: "Slug must use lowercase letters, numbers, and dashes." };
  }

  const payload = {
    slug,
    title: data.title,
    category: data.category,
    summary: data.summary,
    overview: data.overview,
    problem: data.problem,
    solution: data.solution,
    features: toList(data.features),
    technologies: toList(data.technologies),
    process: toProcess(data.process),
    liveUrl: data.liveUrl || null,
    githubUrl: data.githubUrl || null,
    year: data.year,
    featured: data.featured,
    isConcept: data.isConcept,
    status: data.status,
    accent: data.accent,
    sortOrder: data.sortOrder,
  };

  const isUpdate = Boolean(data.id);
  try {
    if (data.id) {
      await prisma.project.update({ where: { id: data.id }, data: payload });
    } else {
      const created = await prisma.project.create({ data: payload });
      data.id = created.id;
    }
    await auditAdminAction(admin, isUpdate ? "update" : "create", "project", {
      ok: true,
      targetId: data.id,
    });
  } catch (error) {
    if (isUniqueError(error)) {
      await auditAdminAction(admin, isUpdate ? "update" : "create", "project", {
        ok: false,
        targetId: data.id,
        reason: "duplicate_slug",
      });
      return { error: "A project with this slug already exists." };
    }
    console.error("[admin] Failed to save project.", error);
    await auditAdminAction(admin, isUpdate ? "update" : "create", "project", {
      ok: false,
      targetId: data.id,
      reason: "database_error",
    });
    return { error: "The project could not be saved. Check the database." };
  }

  updateTag(contentTags.projects);
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  redirect("/admin/projects?saved=1");
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  let ok = true;
  try {
    await prisma.project.delete({ where: { id } });
  } catch (error) {
    ok = false;
    console.error("[admin] Failed to delete project.", error);
  }
  await auditAdminAction(admin, "delete", "project", {
    ok,
    targetId: id,
    reason: ok ? undefined : "database_error",
  });
  updateTag(contentTags.projects);
  revalidatePath("/");
  revalidatePath("/projects");
  redirect("/admin/projects?deleted=1");
}

export async function saveServiceAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = serviceFormSchema.safeParse(raw);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const data = parsed.data;
  const slug = buildSlug(data.slug, data.title);
  if (!slug) {
    return { error: "Slug must use lowercase letters, numbers, and dashes." };
  }

  const payload = {
    slug,
    title: data.title,
    tagline: data.tagline,
    description: data.description,
    icon: data.icon,
    benefits: toList(data.benefits),
    deliverables: toList(data.deliverables),
    technologies: toList(data.technologies),
    process: toProcess(data.process),
    startingPrice: data.startingPrice,
    priceNote: data.priceNote || null,
    published: data.published,
    sortOrder: data.sortOrder,
  };

  const isUpdate = Boolean(data.id);
  try {
    if (data.id) {
      await prisma.service.update({ where: { id: data.id }, data: payload });
    } else {
      const created = await prisma.service.create({ data: payload });
      data.id = created.id;
    }
    await auditAdminAction(admin, isUpdate ? "update" : "create", "service", {
      ok: true,
      targetId: data.id,
    });
  } catch (error) {
    if (isUniqueError(error)) {
      await auditAdminAction(admin, isUpdate ? "update" : "create", "service", {
        ok: false,
        targetId: data.id,
        reason: "duplicate_slug",
      });
      return { error: "A service with this slug already exists." };
    }
    console.error("[admin] Failed to save service.", error);
    await auditAdminAction(admin, isUpdate ? "update" : "create", "service", {
      ok: false,
      targetId: data.id,
      reason: "database_error",
    });
    return { error: "The service could not be saved. Check the database." };
  }

  updateTag(contentTags.services);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/contact");
  revalidatePath(`/services/${slug}`);
  redirect("/admin/services?saved=1");
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  let ok = true;
  try {
    await prisma.service.delete({ where: { id } });
  } catch (error) {
    ok = false;
    console.error("[admin] Failed to delete service.", error);
  }
  await auditAdminAction(admin, "delete", "service", {
    ok,
    targetId: id,
    reason: ok ? undefined : "database_error",
  });
  updateTag(contentTags.services);
  revalidatePath("/");
  revalidatePath("/services");
  redirect("/admin/services?deleted=1");
}

export async function savePricingAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = pricingFormSchema.safeParse(raw);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const data = parsed.data;
  const slug = buildSlug(data.slug, data.name);
  if (!slug) {
    return { error: "Slug must use lowercase letters, numbers, and dashes." };
  }

  const payload = {
    slug,
    name: data.name,
    description: data.description,
    price: data.price,
    currency: data.currency,
    timeline: data.timeline,
    features: toList(data.features),
    highlighted: data.highlighted,
    published: data.published,
    sortOrder: data.sortOrder,
  };

  const isUpdate = Boolean(data.id);
  try {
    if (data.id) {
      await prisma.pricingPackage.update({
        where: { id: data.id },
        data: payload,
      });
    } else {
      const created = await prisma.pricingPackage.create({ data: payload });
      data.id = created.id;
    }
    await auditAdminAction(admin, isUpdate ? "update" : "create", "pricing", {
      ok: true,
      targetId: data.id,
    });
  } catch (error) {
    if (isUniqueError(error)) {
      await auditAdminAction(admin, isUpdate ? "update" : "create", "pricing", {
        ok: false,
        targetId: data.id,
        reason: "duplicate_slug",
      });
      return { error: "A package with this slug already exists." };
    }
    console.error("[admin] Failed to save pricing package.", error);
    await auditAdminAction(admin, isUpdate ? "update" : "create", "pricing", {
      ok: false,
      targetId: data.id,
      reason: "database_error",
    });
    return { error: "The package could not be saved. Check the database." };
  }

  updateTag(contentTags.pricing);
  revalidatePath("/");
  revalidatePath("/pricing");
  revalidatePath("/contact");
  redirect("/admin/pricing?saved=1");
}

export async function deletePricingAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  await requireRecentReauth(admin);
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  let ok = true;
  try {
    await prisma.pricingPackage.delete({ where: { id } });
  } catch (error) {
    ok = false;
    console.error("[admin] Failed to delete pricing package.", error);
  }
  await auditAdminAction(admin, "delete", "pricing", {
    ok,
    targetId: id,
    reason: ok ? undefined : "database_error",
  });
  updateTag(contentTags.pricing);
  revalidatePath("/");
  revalidatePath("/pricing");
  redirect("/admin/pricing?deleted=1");
}

export async function updateLeadStatusAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = leadStatusSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    await prisma.lead.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
  } catch (error) {
    console.error("[admin] Failed to update lead status.", error);
    await auditAdminAction(admin, "update-status", "lead", {
      ok: false,
      targetId: parsed.data.id,
      reason: "database_error",
    });
    return { error: "The lead status could not be updated." };
  }

  await auditAdminAction(admin, "update-status", "lead", {
    ok: true,
    targetId: parsed.data.id,
  });
  if (parsed.data.status !== "NEW") {
    await cancelPendingRemindersForLead(parsed.data.id);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${parsed.data.id}`);
  return { success: "Status updated." };
}

export async function saveLeadNotesAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = leadNotesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    await prisma.lead.update({
      where: { id: parsed.data.id },
      data: { notes: parsed.data.notes?.trim() || null },
    });
  } catch (error) {
    console.error("[admin] Failed to save lead notes.", error);
    await auditAdminAction(admin, "update-notes", "lead", {
      ok: false,
      targetId: parsed.data.id,
      reason: "database_error",
    });
    return { error: "The notes could not be saved." };
  }

  await auditAdminAction(admin, "update-notes", "lead", {
    ok: true,
    targetId: parsed.data.id,
  });
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${parsed.data.id}`);
  return { success: "Notes saved." };
}

export async function saveSettingsAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const parsed = settingsFormSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const data = parsed.data;
  const socials = {
    github: data.github?.trim() || null,
    linkedin: data.linkedin?.trim() || null,
    x: data.x?.trim() || null,
    instagram: data.instagram?.trim() || null,
  };

  try {
    await prisma.websiteSettings.upsert({
      where: { id: "site" },
      update: {
        siteName: data.siteName,
        tagline: data.tagline,
        contactEmail: data.contactEmail || null,
        whatsapp: data.whatsapp || null,
        bookingUrl: data.bookingUrl || null,
        availability: data.availability,
        socials,
      },
      create: {
        id: "site",
        siteName: data.siteName,
        tagline: data.tagline,
        contactEmail: data.contactEmail || null,
        whatsapp: data.whatsapp || null,
        bookingUrl: data.bookingUrl || null,
        availability: data.availability,
        socials,
      },
    });
  } catch (error) {
    console.error("[admin] Failed to save settings.", error);
    await auditAdminAction(admin, "update", "settings", {
      ok: false,
      targetId: "site",
      reason: "database_error",
    });
    return { error: "Settings could not be saved. Check the database." };
  }

  await auditAdminAction(admin, "update", "settings", {
    ok: true,
    targetId: "site",
  });
  updateTag(contentTags.settings);
  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
  return { success: "Settings saved." };
}
