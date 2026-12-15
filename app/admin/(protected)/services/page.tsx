import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { ServiceIcon } from "@/components/site/service-icon";
import { deleteServiceAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Services" };

export const instant = false;

export default async function AdminServicesPage() {
  await requireAdmin();

  let services: {
    id: string;
    title: string;
    slug: string;
    icon: string;
    startingPrice: number;
    published: boolean;
    sortOrder: number;
  }[] = [];
  let dbFailed = false;

  try {
    services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        icon: true,
        startingPrice: true,
        published: true,
        sortOrder: true,
      },
    });
  } catch {
    dbFailed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Offer"
        title="Services"
        description="Service detail pages, cards, and pricing anchors shown across the site."
        action={{ href: "/admin/services/new", label: "New service" }}
      />

      {dbFailed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The database is not reachable. Static fallback services are still being
          served publicly.
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add services to replace the built-in fallback content."
          action={{ href: "/admin/services/new", label: "Add the first service" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card/30">
          <ul className="divide-y divide-border">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-card/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background/40 text-muted-foreground">
                    <ServiceIcon name={service.icon} className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/services/${service.id}`}
                        className="truncate text-[13.5px] font-medium transition-colors hover:text-primary"
                      >
                        {service.title}
                      </Link>
                      <StatusBadge
                        status={service.published ? "PUBLISHED" : "DRAFT"}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                      /{service.slug} · from ₹
                      {service.startingPrice.toLocaleString("en-IN")} · order{" "}
                      {service.sortOrder}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:ml-4">
                  <Link
                    href={`/services/${service.slug}`}
                    target="_blank"
                    className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={`View ${service.title}`}
                  >
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                  <Link
                    href={`/admin/services/${service.id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    id={service.id}
                    action={deleteServiceAction}
                    label=""
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
