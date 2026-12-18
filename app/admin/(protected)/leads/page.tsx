import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { LeadsTable } from "@/components/admin/leads-table";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Leads" };

export const instant = false;

export default async function AdminLeadsPage() {
  await requireAdmin();

  let leads: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    service: string | null;
    budget: string | null;
    status: string;
    source: string;
    createdAt: Date;
    estimateId: string | null;
  }[] = [];
  let dbFailed = false;

  try {
    leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        company: true,
        service: true,
        budget: true,
        status: true,
        source: true,
        createdAt: true,
        estimateId: true,
      },
    });
  } catch {
    dbFailed = true;
  }

  const rows = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    service: lead.service,
    budget: lead.budget,
    status: lead.status,
    source: lead.source,
    createdAt: lead.createdAt.toISOString(),
    hasEstimate: Boolean(lead.estimateId),
  }));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Pipeline"
        title="Leads"
        description="Every enquiry submitted through the contact form, project estimator, and visitor popup."
      />

      {dbFailed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The leads database is not reachable. Confirm{" "}
          <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px]">
            DATABASE_URL
          </code>{" "}
          and that migrations have been applied.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card/30 p-4 sm:p-5">
          <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {leads.length} total ·{" "}
            {leads.filter((lead) => lead.status === "NEW").length} new
          </p>
          <LeadsTable leads={rows} />
        </div>
      )}
    </div>
  );
}
