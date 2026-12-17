"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveEngagementAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

type ClientOpt = { id:string; name:string; currency:string };
export type EngagementFormValues = { id:string; clientId:string; title:string; description:string|null; status:string; budgetMinor:number|null; currency:string; startDate:Date|null; dueDate:Date|null };
const statuses = ["DISCOVERY","IN_PROGRESS","REVIEW","DELIVERED","COMPLETED","ON_HOLD","CANCELLED"];
function toDateInput(v: Date | null) { if (!v) return ""; const d = new Date(v); const p=(n:number)=>String(n).padStart(2,"0"); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; }
export function EngagementForm({ engagement, clients }: { engagement?: EngagementFormValues; clients: ClientOpt[] }) {
  const [state, action, pending] = useActionState(saveEngagementAction, null);
  return <form action={action} className="space-y-5">{engagement?.id && <input type="hidden" name="id" value={engagement.id} />}
    <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">Project details</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="e-client" className="field-label">Client</label><select id="e-client" name="clientId" className="field-input" defaultValue={engagement?.clientId ?? clients[0]?.id ?? ""} required>{clients.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label htmlFor="e-status" className="field-label">Status</label><select id="e-status" name="status" className="field-input" defaultValue={engagement?.status ?? "DISCOVERY"}>{statuses.map((s)=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="e-title" className="field-label">Title</label><input id="e-title" name="title" className="field-input" defaultValue={engagement?.title ?? ""} required maxLength={160} /></div>
        <div className="sm:col-span-2"><label htmlFor="e-desc" className="field-label">Description</label><textarea id="e-desc" name="description" className="field-input min-h-[100px] resize-y" defaultValue={engagement?.description ?? ""} maxLength={4000} /></div>
        <div><label htmlFor="e-budget" className="field-label">Budget</label><input id="e-budget" name="budget" className="field-input" defaultValue={engagement?.budgetMinor ? (engagement.budgetMinor/100).toString() : ""} placeholder="50000" /></div>
        <div><label htmlFor="e-currency" className="field-label">Currency</label><select id="e-currency" name="currency" className="field-input" defaultValue={engagement?.currency ?? "INR"}><option value="INR">INR</option><option value="USD">USD</option></select></div>
        <div><label htmlFor="e-start" className="field-label">Start date</label><input id="e-start" name="startDate" type="date" className="field-input" defaultValue={toDateInput(engagement?.startDate ?? null)} /></div>
        <div><label htmlFor="e-due" className="field-label">Due date</label><input id="e-due" name="dueDate" type="date" className="field-input" defaultValue={toDateInput(engagement?.dueDate ?? null)} /></div>
      </div>
    </div>
    <div className="flex items-center gap-3"><Button type="submit" disabled={pending}>{pending ? <><Loader2 className="size-4 animate-spin" />Saving</> : "Save project"}</Button><FormNotice error={state?.error} success={state?.success} /></div>
  </form>;
}
