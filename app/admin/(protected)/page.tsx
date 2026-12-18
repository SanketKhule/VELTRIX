import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Database,
  FolderKanban,
  Mail,
  Phone,
  UserCheck,
  Users,
} from "lucide-react";
import {
  AdminPageHeader,
  EmptyState,
  StatCard,
  StatusBadge,
} from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Overview" };

export const instant = false;

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export default async function AdminDashboardPage() {
  await requireAdmin();

  let data:
    | {
        newLeads: number;
        totalLeads: number;
        estimates: number;
        projects: number;
        services: number;
        packages: number;
        recentLeads: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          service: string | null;
          status: string;
          createdAt: Date;
        }[];
        visitorLoginsCount: number;
        visitorLogins: {
          id: string;
          email: string;
          phone: string | null;
          createdAt: Date;
        }[];
        recentEstimates: {
          id: string;
          projectType: string;
          totalMin: number;
          totalMax: number;
          currency: string;
          createdAt: Date;
        }[];
      }
    | null = null;

  try {
    const [
      newLeads,
      totalLeads,
      estimates,
      projects,
      services,
      packages,
      recentLeads,
      visitorLoginsCount,
      visitorLogins,
      recentEstimates,
    ] = await Promise.all([
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count(),
      prisma.estimate.count(),
      prisma.project.count(),
      prisma.service.count(),
      prisma.pricingPackage.count(),
      prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          service: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.lead.count({ where: { source: "website-visitor" } }),
      prisma.lead.findMany({
        where: { source: "website-visitor" },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          email: true,
          phone: true,
          createdAt: true,
        },
      }),
      prisma.estimate.findMany({
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          id: true,
          projectType: true,
          totalMin: true,
          totalMax: true,
          currency: true,
          createdAt: true,
        },
      }),
    ]);
    data = {
      newLeads,
      totalLeads,
      estimates,
      projects,
      services,
      packages,
      recentLeads,
      visitorLoginsCount,
      visitorLogins,
      recentEstimates,
    };
  } catch {
    data = null;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        kicker="Dashboard"
        title="VELTRIX overview"
        description="Leads, estimates, and published content at a glance."
        action={{ href: "/admin/leads", label: "Review leads" }}
      />

      {!data ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 size-5 text-amber-500" />
            <div>
              <p className="font-heading text-lg font-medium">
                Database not reachable
              </p>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                The admin dashboard cannot query the database yet. Check that{" "}
                <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px]">
                  DATABASE_URL
                </code>{" "}
                in <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px]">.env</code>{" "}
                is correct, the PostgreSQL server is running, and migrations have
                been applied. The public website continues to serve built-in
                fallback content.
              </p>
              <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                npm run db:migrate · npm run db:seed
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="New leads"
              value={data.newLeads}
              hint={`${data.totalLeads} total enquiries`}
              accent={data.newLeads > 0}
            />
            <StatCard
              label="Estimates"
              value={data.estimates}
              hint="saved configurations"
            />
            <StatCard
              label="Projects"
              value={data.projects}
              hint="portfolio entries"
            />
            <StatCard
              label="Content"
              value={`${data.services} / ${data.packages}`}
              hint="services / pricing packages"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-border bg-card/40">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-muted-foreground" />
                  <h2 className="font-heading text-[15px] font-medium">
                    Recent leads
                  </h2>
                </div>
                <Link
                  href="/admin/leads"
                  className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  View all <ArrowUpRight className="size-3" />
                </Link>
              </div>
              {data.recentLeads.length === 0 ? (
                <p className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                  No enquiries yet. New submissions will appear here.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentLeads.map((lead) => (
                    <li key={lead.id}>
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-card/60"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">
                            {lead.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {lead.email}
                            {lead.phone ? ` · ${lead.phone}` : ""}
                          </p>
                          {lead.service && (
                            <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                              {lead.service}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <StatusBadge status={lead.status} />
                          <span className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground sm:inline">
                            {formatDate(lead.createdAt)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card/40">
                <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                  <Calculator className="size-4 text-muted-foreground" />
                  <h2 className="font-heading text-[15px] font-medium">
                    Latest estimates
                  </h2>
                </div>
                {data.recentEstimates.length === 0 ? (
                  <p className="px-5 py-8 text-center text-[12px] text-muted-foreground">
                    No estimates yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.recentEstimates.map((estimate) => (
                      <li
                        key={estimate.id}
                        className="flex items-center justify-between gap-3 px-5 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[10px] uppercase tracking-[0.06em]">
                            {estimate.projectType.replaceAll("-", " ")}
                          </p>
                          <p className="mt-0.5 font-mono text-[9px] text-muted-foreground">
                            {formatDate(estimate.createdAt)}
                          </p>
                        </div>
                        <p className="shrink-0 text-[12px] tabular-nums">
                          {estimate.currency === "USD" ? "$" : "₹"}
                          {Math.round(
                            estimate.totalMin /
                              (estimate.currency === "USD" ? 84 : 1),
                          ).toLocaleString("en-IN")}
                          –
                          {Math.round(
                            estimate.totalMax /
                              (estimate.currency === "USD" ? 84 : 1),
                          ).toLocaleString("en-IN")}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card/40 p-5">
                <div className="flex items-center gap-2">
                  <FolderKanban className="size-4 text-muted-foreground" />
                  <h2 className="font-heading text-[15px] font-medium">
                    Quick actions
                  </h2>
                </div>
                <div className="mt-4 grid gap-2">
                  {[
                    { href: "/admin/projects/new", label: "Add a project" },
                    { href: "/admin/services/new", label: "Add a service" },
                    { href: "/admin/pricing/new", label: "Add a pricing package" },
                    { href: "/admin/settings", label: "Edit site settings" },
                  ].map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                    >
                      {action.label}
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card/40">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <UserCheck className="size-4 text-muted-foreground" />
                <h2 className="font-heading text-[15px] font-medium">
                  Visitor logins
                </h2>
                <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted-foreground">
                  {data.visitorLoginsCount} total
                </span>
              </div>
              <Link
                href="/admin/leads"
                className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
              >
                View leads <ArrowUpRight className="size-3" />
              </Link>
            </div>
            {data.visitorLogins.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] text-muted-foreground">
                No visitor logins yet. Email and phone numbers submitted through
                the visitor popup will appear here.
              </p>
            ) : (
              <ul className="grid md:grid-cols-2 md:gap-x-6">
                {data.visitorLogins.map((login) => (
                  <li
                    key={login.id}
                    className="border-b border-border last:border-b-0 md:[&:nth-last-child(-n+2)]:border-b-0"
                  >
                    <Link
                      href={`/admin/leads/${login.id}`}
                      className="flex h-full items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-card/60"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary">
                          <Mail className="size-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">
                            {login.email}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Phone className="size-3" />
                            {login.phone ?? "—"}
                          </p>
                        </div>
                      </div>
                      <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground md:inline">
                        {formatDate(login.createdAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {!data?.recentLeads.length && data && (
        <EmptyState
          title="Waiting for the first enquiry"
          description="When a visitor submits the contact form or saves an estimate, it will appear here with their full brief."
          action={{ href: "/admin/settings", label: "Configure contact channels" }}
        />
      )}
    </div>
  );
}
