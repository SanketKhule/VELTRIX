import type { Metadata } from "next";
import { AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteDocumentAction } from "@/app/admin/actions";
import { quickCreateDocumentAction } from "@/app/admin/(protected)/quick-actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate } from "@/lib/business/format";

export const metadata: Metadata = { title: "Documents" };
export const instant = false;

async function loadData() {
  return Promise.all([
    prisma.document.findMany({orderBy:{createdAt:"desc"}, include:{client:{select:{name:true,email:true}}, engagement:{select:{title:true}}}, take:100}),
    prisma.client.findMany({orderBy:{name:"asc"}, select:{id:true,name:true}}),
    prisma.engagement.findMany({orderBy:{createdAt:"desc"}, select:{id:true,title:true,clientId:true}}),
  ]);
}

type DocumentRow = Awaited<ReturnType<typeof loadData>>[0][number];
type ClientOption = Awaited<ReturnType<typeof loadData>>[1][number];
type EngagementOption = Awaited<ReturnType<typeof loadData>>[2][number];

export default async function Page() {
  await requireAdmin();
  let docs:DocumentRow[]=[]; let clients:ClientOption[]=[]; let engagements:EngagementOption[]=[]; let dbFailed=false;
  try { [docs,clients,engagements]=await loadData(); } catch { dbFailed=true; }
  return <div className="space-y-6"><AdminPageHeader kicker="Docs" title="Quotation / Invoice / Contract" description="Generate business documents and download PDFs." />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div> : <>
    <form action={quickCreateDocumentAction} className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <div><label className="field-label" htmlFor="d-kind">Type</label><select id="d-kind" name="kind" className="field-input" defaultValue="QUOTATION"><option value="QUOTATION">Quotation</option><option value="INVOICE">Invoice</option><option value="CONTRACT">Contract</option></select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="d-client">Client</label><select id="d-client" name="clientId" className="field-input" required defaultValue="">{clients.length===0?<option value="">Create a client first</option>:<><option value="" disabled>Select client</option>{clients.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</>}</select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="d-eng">Project (optional)</label><select id="d-eng" name="engagementId" className="field-input" defaultValue=""><option value="">No project</option>{engagements.map((e)=><option key={e.id} value={e.id}>{e.title}</option>)}</select></div>
      <div><label className="field-label" htmlFor="d-currency">Currency</label><select id="d-currency" name="currency" className="field-input" defaultValue="INR"><option value="INR">INR</option><option value="USD">USD</option></select></div>
      <div className="xl:col-span-3"><label className="field-label" htmlFor="d-title">Title</label><input id="d-title" name="title" className="field-input" required maxLength={160} placeholder="Website design quotation" /></div>
      <div><label className="field-label" htmlFor="d-amount">Amount</label><input id="d-amount" name="amount" className="field-input" placeholder="50000" /></div>
      <div><label className="field-label" htmlFor="d-due">Due date</label><input id="d-due" name="dueDate" type="date" className="field-input" /></div>
      <div className="xl:col-span-5"><label className="field-label" htmlFor="d-notes">Notes / scope / terms</label><textarea id="d-notes" name="notes" className="field-input min-h-[110px] resize-y" maxLength={4000} placeholder="Scope, payment terms, deliverables..." /></div>
      <div className="flex items-end"><button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground">Generate</button></div>
    </form>

    {docs.length===0 ? <EmptyState title="No documents yet" description="Generate a quotation, invoice, or contract for a client." /> : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{docs.map((d)=>(<li key={d.id} id={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-[13.5px] font-medium">{d.title}</p><StatusBadge status={d.kind} /></div><p className="mt-1 text-[11px] text-muted-foreground">{d.number} Â· {d.client.name}{d.engagement?.title ? ` Â· ${d.engagement.title}` : ""} Â· {formatDate(d.issuedAt)}</p></div><div className="flex flex-wrap items-center gap-2"><a href={`/api/admin/documents/${d.id}/pdf`} className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:border-foreground/25 hover:text-foreground">Download PDF</a><DeleteButton id={d.id} action={deleteDocumentAction} label="" /></div></li>))}</ul></div>}
    </>}
  </div>;
}


