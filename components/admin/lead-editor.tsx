"use client";
import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { saveLeadNotesAction, updateLeadStatusAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { leadStatusValues } from "@/lib/validation";

export function LeadEditor({ leadId, status, notes }: { leadId: string; status: string; notes: string | null }) {
  const statusAction = async (_: {error?:string;success?:string}|null, formData: FormData) => { await updateLeadStatusAction(formData); return null; };
  const [statusState, statusDispatch, statusPending] = useActionState(statusAction, null as {error?:string;success?:string}|null);
  const [notesState, notesAction, notesPending] = useActionState(saveLeadNotesAction, null);
  return <div className="space-y-4">
    <form action={statusDispatch} className="rounded-2xl border border-border bg-card/40 p-5">
      <input type="hidden" name="id" value={leadId} />
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Pipeline status</p>
      <div className="mt-3 flex gap-2">
        <select name="status" defaultValue={status} className="field-input h-10 flex-1 py-0 text-[13px]" aria-label="Lead status">{leadStatusValues.map((v)=><option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select>
        <Button type="submit" size="sm" disabled={statusPending}>{statusPending ? <Loader2 className="size-3.5 animate-spin" /> : "Update"}</Button>
      </div>
      <div className="mt-3"><FormNotice error={statusState?.error} success={statusState?.success} /></div>
    </form>
    <form action={notesAction} className="rounded-2xl border border-border bg-card/40 p-5">
      <input type="hidden" name="id" value={leadId} />
      <label htmlFor="lead-notes" className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Private notes</label>
      <textarea id="lead-notes" name="notes" defaultValue={notes ?? ""} rows={7} maxLength={5000} className="field-input mt-3 resize-y text-[13px] leading-relaxed" placeholder="Follow-up context, call notes, next step..." />
      <div className="mt-3 flex items-center justify-between gap-3">
        <FormNotice error={notesState?.error} success={notesState?.success} />
        <Button type="submit" size="sm" disabled={notesPending}>{notesPending ? <><Loader2 className="size-3.5 animate-spin" />Saving</> : <><Save className="size-3.5" />Save notes</>}</Button>
      </div>
    </form>
  </div>;
}
