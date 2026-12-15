import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deletePricingAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Pricing" };

export const instant = false;

export default async function AdminPricingPage() {
  await requireAdmin();

  let packages: {
    id: string;
    name: string;
    slug: string;
    price: number;
    currency: string;
    highlighted: boolean;
    published: boolean;
    sortOrder: number;
  }[] = [];
  let dbFailed = false;

  try {
    packages = await prisma.pricingPackage.findMany({
      orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        currency: true,
        highlighted: true,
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
        title="Pricing packages"
        description="The three packages shown on the homepage and pricing page."
        action={{ href: "/admin/pricing/new", label: "New package" }}
      />

      {dbFailed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The database is not reachable. Static fallback pricing is still being
          served publicly.
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          title="No packages yet"
          description="Add pricing packages to replace the built-in fallback content."
          action={{ href: "/admin/pricing/new", label: "Add the first package" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card/30">
          <ul className="divide-y divide-border">
            {packages.map((plan) => (
              <li
                key={plan.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-card/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/pricing/${plan.id}`}
                      className="truncate text-[13.5px] font-medium transition-colors hover:text-primary"
                    >
                      {plan.name}
                    </Link>
                    <StatusBadge status={plan.published ? "PUBLISHED" : "DRAFT"} />
                    {plan.highlighted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-primary">
                        <Sparkles className="size-2.5" />
                        Highlighted
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                    /{plan.slug} · {plan.currency === "USD" ? "$" : "₹"}
                    {plan.price.toLocaleString("en-IN")} · order {plan.sortOrder}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href="/pricing"
                    target="_blank"
                    className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="View pricing page"
                  >
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                  <Link
                    href={`/admin/pricing/${plan.id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    id={plan.id}
                    action={deletePricingAction}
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
