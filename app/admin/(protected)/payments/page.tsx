import type { Metadata } from "next";
import { AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deletePaymentAction, markPaymentStatusAction } from "@/app/admin/actions";
import { quickSavePaymentAction } from "@/app/admin/(protected)/quick-actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate, formatMinor } from "@/lib/business/format";
import { generateUPIQRImageUrl, generateUPIQRCode, getDefaultUPIAddress } from "@/lib/upi-qr";

export const metadata: Metadata = { title: "Payments" };
export const instant = false;
const statuses = ["PENDING","VERIFIED","REJECTED"] as const;

async function loadData() {
  return Promise.all([
    prisma.payment.findMany({orderBy:{createdAt:"desc"}, include:{client:{select:{name:true,email:true}}, engagement:{select:{title:true}}}, take:200}),
    prisma.client.findMany({orderBy:{name:"asc"}, select:{id:true,name:true,currency:true}}),
    prisma.engagement.findMany({orderBy:{createdAt:"desc"}, select:{id:true,title:true,clientId:true}}),
  ]);
}

type PaymentRow = Awaited<ReturnType<typeof loadData>>[0][number];
type ClientOption = Awaited<ReturnType<typeof loadData>>[1][number];
type EngagementOption = Awaited<ReturnType<typeof loadData>>[2][number];

export default async function Page() {
  await requireAdmin();
  let payments:PaymentRow[]=[]; let clients:ClientOption[]=[]; let engagements:EngagementOption[]=[]; let dbFailed=false;
  try { [payments,clients,engagements]=await loadData(); } catch { dbFailed=true; }
  const income = payments.filter((p)=>p.direction==="INCOME"&&p.status==="VERIFIED").reduce((s,p)=>s+p.amountMinor,0);
  const expense = payments.filter((p)=>p.direction==="EXPENSE"&&p.status==="VERIFIED").reduce((s,p)=>s+p.amountMinor,0);
  const pending = payments.filter((p)=>p.direction==="INCOME"&&p.status==="PENDING").reduce((s,p)=>s+p.amountMinor,0);
  const defaultUpi = getDefaultUPIAddress();

  return <div className="space-y-6"><AdminPageHeader kicker="Finance" title="Payments & UPI" description="Track income/expenses, verify payments, and generate UPI QR codes." />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div> : <>
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-border bg-card/40 p-4"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Verified income</p><p className="mt-2 text-xl font-medium">{formatMinor(income)}</p></div>
      <div className="rounded-2xl border border-border bg-card/40 p-4"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Verified expenses</p><p className="mt-2 text-xl font-medium">{formatMinor(expense)}</p></div>
      <div className="rounded-2xl border border-border bg-card/40 p-4"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Pending income</p><p className="mt-2 text-xl font-medium">{formatMinor(pending)}</p></div>
    </div>

    <form action={quickSavePaymentAction} className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <div className="xl:col-span-2"><label className="field-label" htmlFor="p-client">Client</label><select id="p-client" name="clientId" className="field-input" required defaultValue="">{clients.length===0?<option value="">Create a client first</option>:<><option value="" disabled>Select client</option>{clients.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</>}</select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="p-eng">Project (optional)</label><select id="p-eng" name="engagementId" className="field-input" defaultValue=""><option value="">No project</option>{engagements.map((e)=><option key={e.id} value={e.id}>{e.title}</option>)}</select></div>
      <div><label className="field-label" htmlFor="p-dir">Type</label><select id="p-dir" name="direction" className="field-input" defaultValue="INCOME"><option value="INCOME">Income</option><option value="EXPENSE">Expense</option></select></div>
      <div><label className="field-label" htmlFor="p-status">Status</label><select id="p-status" name="status" className="field-input" defaultValue="PENDING">{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="p-title">Title</label><input id="p-title" name="title" className="field-input" required maxLength={160} placeholder="Website advance" /></div>
      <div><label className="field-label" htmlFor="p-amount">Amount</label><input id="p-amount" name="amount" className="field-input" required placeholder="25000" /></div>
      <div><label className="field-label" htmlFor="p-currency">Currency</label><select id="p-currency" name="currency" className="field-input" defaultValue="INR"><option value="INR">INR</option><option value="USD">USD</option></select></div>
      <div><label className="field-label" htmlFor="p-method">Method</label><input id="p-method" name="method" className="field-input" defaultValue="UPI" maxLength={40} /></div>
      <div><label className="field-label" htmlFor="p-ref">Reference</label><input id="p-ref" name="reference" className="field-input" maxLength={120} placeholder="UTR / note" /></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="p-upi">UPI ID (for QR)</label><input id="p-upi" name="upiId" className="field-input" maxLength={120} placeholder={defaultUpi || "name@upi"} /></div>
      <div><label className="field-label" htmlFor="p-due">Due date</label><input id="p-due" name="dueDate" type="date" className="field-input" /></div>
      <div><label className="field-label" htmlFor="p-paid">Paid at</label><input id="p-paid" name="paidAt" type="datetime-local" className="field-input" /></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="p-cat">Category</label><input id="p-cat" name="category" className="field-input" maxLength={80} placeholder="Design / Hosting / Ads" /></div>
      <div className="flex items-end"><button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground">Save payment</button></div>
    </form>

    {payments.length===0 ? <EmptyState title="No payments yet" description="Add income or expense records to track cash flow." /> : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{payments.map((p)=>{ const upi = p.upiId || defaultUpi; const qr = upi ? generateUPIQRImageUrl({ payeeAddress: upi, payeeName: "VELTRIX", amount: (p.amountMinor/100).toFixed(2), currency: p.currency, transactionId: p.reference || p.id, note: p.title }) : null; const upiUri = upi ? generateUPIQRCode({ payeeAddress: upi, payeeName: "VELTRIX", amount: (p.amountMinor/100).toFixed(2), currency: p.currency, transactionId: p.reference || p.id, note: p.title }) : null; return (
      <li key={p.id} className="grid gap-4 p-4 sm:px-5 xl:grid-cols-[1fr_auto] xl:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><p className="text-[13.5px] font-medium">{p.title}</p><StatusBadge status={p.status} /><StatusBadge status={p.direction} /></div>
          <p className="mt-1 text-[11px] text-muted-foreground">{p.client.name}{p.engagement?.title ? ` Â· ${p.engagement.title}` : ""} Â· {formatMinor(p.amountMinor,p.currency)} Â· {p.method}{p.reference ? ` Â· Ref ${p.reference}` : ""}{p.dueDate ? ` Â· Due ${formatDate(p.dueDate)}` : ""}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.status !== "VERIFIED" && <form action={markPaymentStatusAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="VERIFIED" /><button className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] hover:border-foreground/25">Mark verified</button></form>}
            {p.status !== "PENDING" && <form action={markPaymentStatusAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="PENDING" /><button className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] hover:border-foreground/25">Mark pending</button></form>}
            {p.status !== "REJECTED" && <form action={markPaymentStatusAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="REJECTED" /><button className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] hover:border-foreground/25">Reject</button></form>}
            <DeleteButton id={p.id} action={deletePaymentAction} label="Delete" />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-background/30 p-3 text-center">
          <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground">UPI QR</p>
          {qr ? <img src={qr} alt={`UPI QR for ${p.title}`} width={140} height={140} className="mx-auto rounded-lg bg-white p-1" loading="lazy" /> : <p className="w-[140px] text-[11px] text-muted-foreground">Set `DEFAULT_UPI_ID` or payment UPI ID.</p>}
          {upiUri && <a href={upiUri} className="mt-2 inline-block text-[10px] text-primary underline underline-offset-2">Open UPI link</a>}
        </div>
      </li>
    );})}</ul></div>}
    </>}
  </div>;
}


