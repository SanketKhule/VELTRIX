import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { PricingForm, type PricingFormValues } from "@/components/admin/pricing-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "new" ? "New package" : "Edit package" };
}

async function PricingEditor({ params }: Props) {
  await requireAdmin();

  const { id } = await params;
  const isNew = id === "new";

  let plan: PricingFormValues | undefined;
  if (!isNew) {
    const row = await prisma.pricingPackage.findUnique({ where: { id } });
    if (!row) notFound();
    plan = {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      price: row.price,
      currency: row.currency,
      timeline: row.timeline,
      features: row.features,
      highlighted: row.highlighted,
      published: row.published,
      sortOrder: row.sortOrder,
    };
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/pricing"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All packages
      </Link>
      <AdminPageHeader
        kicker="Offer"
        title={isNew ? "New package" : "Edit package"}
        description="Prices are starting points displayed in INR. Highlight a single package to mark it as recommended."
      />
      <PricingForm plan={plan} />
    </div>
  );
}

export default function AdminPricingFormPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading editor
        </div>
      }
    >
      <PricingEditor {...props} />
    </Suspense>
  );
}
