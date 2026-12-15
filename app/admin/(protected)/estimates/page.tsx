import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calculator } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { projectTypeLabel } from "@/lib/pricing";

export const metadata: Metadata = { title: "Estimates" };

export const instant = false;

function money(amount: number, currency: string): string {
  const divisor = currency === "USD" ? 84 : 1;
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount / divisor);
}

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function AdminEstimatesPage() {
  await requireAdmin();

  let estimates: {
    id: string;
    projectType: string;
    pages: number;
    currency: string;
    totalMin: number;
    totalMax: number;
    createdAt: Date;
    lead: { id: string; name: string; email: string } | null;
  }[] = [];
  let dbFailed = false;

  try {
    estimates = await prisma.estimate.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        lead: { select: { id: true, name: true, email: true } },
      },
    });
  } catch {
    dbFailed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Calculator"
        title="Estimates"
        description="Saved configurations from the project estimator, including the linked lead where contact details were submitted."
      />

      {dbFailed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The estimates database is not reachable.
        </div>
      ) : estimates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <Calculator className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-4 font-heading text-lg font-medium">
            No saved estimates
          </p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            When a visitor saves a configuration on the estimator page, the
            details will appear here with the linked lead.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card/30">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="px-4 py-3 font-normal">Received</th>
                  <th className="py-3 font-normal">Project</th>
                  <th className="py-3 font-normal">Range</th>
                  <th className="py-3 font-normal">Contact</th>
                  <th className="py-3 pr-4 font-normal">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {estimates.map((estimate) => (
                  <tr
                    key={estimate.id}
                    className="border-b border-border transition-colors hover:bg-card/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[9px] uppercase tracking-[0.06em] text-muted-foreground">
                      {formatDate(estimate.createdAt)}
                    </td>
                    <td className="py-3.5">
                      <p className="text-[13px] font-medium">
                        {projectTypeLabel(estimate.projectType)}
                      </p>
                      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-muted-foreground">
                        {estimate.pages} pages / screens
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3.5 text-[12.5px] tabular-nums">
                      {money(estimate.totalMin, estimate.currency)} –{" "}
                      {money(estimate.totalMax, estimate.currency)}
                    </td>
                    <td className="py-3.5 text-[12px]">
                      {estimate.lead ? (
                        <Link
                          href={`/admin/leads/${estimate.lead.id}`}
                          className="transition-colors hover:text-primary"
                        >
                          <span className="block font-medium">
                            {estimate.lead.name}
                          </span>
                          <span className="block text-[10.5px] text-muted-foreground">
                            {estimate.lead.email}
                          </span>
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      {estimate.lead && (
                        <Link
                          href={`/admin/leads/${estimate.lead.id}`}
                          aria-label="Open lead"
                          className="inline-grid size-7 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
