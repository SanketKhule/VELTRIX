"use server";
import { createDocumentAction, saveEngagementAction, savePaymentAction, saveTaskAction, saveTimeEntryAction, type AdminActionState } from "@/app/admin/actions";
export async function saveTaskFormAction(_: AdminActionState, formData: FormData) { return saveTaskAction(_, formData); }
export async function saveTimeEntryFormAction(_: AdminActionState, formData: FormData) { return saveTimeEntryAction(_, formData); }
export async function savePaymentFormAction(_: AdminActionState, formData: FormData) { return savePaymentAction(_, formData); }
export async function saveEngagementFormAction(_: AdminActionState, formData: FormData) { return saveEngagementAction(_, formData); }
export async function createDocumentFormAction(_: AdminActionState, formData: FormData) { return createDocumentAction(_, formData); }
