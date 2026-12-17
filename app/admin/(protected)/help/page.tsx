import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Help Center" };

const sections = [
  { title: "Inquiry management", body: "Use Leads to review new website inquiries, update status, save notes, and manage follow-up emails/reminders from the lead detail page." },
  { title: "Client CRM", body: "Create client records first. Clients are used by projects, payments, and documents so all work stays linked." },
  { title: "Project management", body: "Use Projects for client engagements. Track status, budget, dates, and keep delivery context in one place." },
  { title: "Task manager", body: "Add tasks under a project. Use status and due date to track execution." },
  { title: "Time tracker", body: "Log start/end time for project work. Entries calculate duration automatically." },
  { title: "Quotation / Invoice / Contract", body: "Create a document from the Documents page. After generation, use Download PDF." },
  { title: "UPI QR & payments", body: "Add a payment with amount and UPI ID. The list shows a QR and UPI link. Mark status as Pending/Verified/Rejected after checking the UTR/reference." },
  { title: "Income & expense", body: "Use Payments with Type = Income or Expense. Reports and dashboard totals use verified records." },
  { title: "Reports", body: "Use Reports to export Leads, Payments, Revenue, or Clients as Excel or CSV." },
  { title: "Feedback", body: "Review feedback in Feedback module. Approve only genuine client reviews before featuring." },
  { title: "Security", body: "Use Security settings for password/MFA/recovery and keep env secrets private." },
];

export default async function Page() {
  await requireAdmin();
  return <div className="space-y-6"><AdminPageHeader kicker="Guide" title="Help Center & User Guide" description="Quick instructions for the admin modules." />
    <div className="grid gap-4 lg:grid-cols-2">{sections.map((s)=>(<section key={s.title} className="rounded-2xl border border-border bg-card/40 p-5"><h2 className="font-heading text-lg font-medium">{s.title}</h2><p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{s.body}</p></section>))}</div>
    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5 text-[13px] leading-relaxed text-muted-foreground"><p className="font-medium text-foreground">Setup notes</p><p className="mt-2">Set <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px]">DEFAULT_UPI_ID</code> in env for default QR generation. Run DB migrations before using CRM/finance modules: <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px]">npm run db:migrate</code>.</p></div>
  </div>;
}
