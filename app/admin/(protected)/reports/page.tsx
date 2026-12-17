import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Reports" };
export default async function Page() {
  await requireAdmin();
  const cards = [
    { type: "leads", label: "Leads report", desc: "All inquiries with status and source." },
    { type: "payments", label: "Payments report", desc: "Income/expense ledger with status." },
    { type: "revenue", label: "Revenue report", desc: "Monthly trends and currency totals." },
    { type: "clients", label: "Clients report", desc: "Client totals and outstanding amounts." },
  ] as const;
  return <div className="space-y-6"><AdminPageHeader kicker="Finance" title="Excel / CSV reports" description="Download business reports for leads, payments, revenue, and clients." />
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((c)=>(<div key={c.type} className="rounded-2xl border border-border bg-card/40 p-5"><p className="font-heading text-lg font-medium">{c.label}</p><p className="mt-2 text-[13px] text-muted-foreground">{c.desc}</p><div className="mt-4 flex gap-2"><a href={`/api/admin/export?type=${c.type}&format=xlsx`} className="rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground">Download Excel</a><a href={`/api/admin/export?type=${c.type}&format=csv`} className="rounded-full border border-border px-4 py-2 text-[12px] font-medium hover:border-foreground/25">Download CSV</a></div></div>))}
    </div>
  </div>;
}
