"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveClientAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

export type ClientFormValues = { id:string; name:string; email:string; phone:string|null; company:string|null; currency:string; notes:string|null };
export function ClientForm({ client }: { client?: ClientFormValues }) {
  const [state, action, pending] = useActionState(saveClientAction, null);
  return <form action={action} className="space-y-5">{client?.id && <input type="hidden" name="id" value={client.id} />}
    <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">Client details</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="field-label">Name</label><input id="c-name" name="name" className="field-input" defaultValue={client?.name ?? ""} required maxLength={120} /></div>
        <div><label htmlFor="c-email" className="field-label">Email</label><input id="c-email" name="email" type="email" className="field-input" defaultValue={client?.email ?? ""} required maxLength={160} /></div>
        <div><label htmlFor="c-phone" className="field-label">Phone</label><input id="c-phone" name="phone" className="field-input" defaultValue={client?.phone ?? ""} maxLength={30} /></div>
        <div><label htmlFor="c-company" className="field-label">Company</label><input id="c-company" name="company" className="field-input" defaultValue={client?.company ?? ""} maxLength={120} /></div>
        <div><label htmlFor="c-currency" className="field-label">Currency</label><select id="c-currency" name="currency" className="field-input" defaultValue={client?.currency ?? "INR"}><option value="INR">INR</option><option value="USD">USD</option></select></div>
        <div className="sm:col-span-2"><label htmlFor="c-notes" className="field-label">Notes</label><textarea id="c-notes" name="notes" className="field-input min-h-[100px] resize-y" defaultValue={client?.notes ?? ""} maxLength={4000} /></div>
      </div>
    </div>
    <div className="flex items-center gap-3"><Button type="submit" disabled={pending}>{pending ? <><Loader2 className="size-4 animate-spin" />Saving</> : "Save client"}</Button><FormNotice error={state?.error} success={state?.success} /></div>
  </form>;
}
