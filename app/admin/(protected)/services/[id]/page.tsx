import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ServiceForm, type ServiceFormValues } from "@/components/admin/service-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "new" ? "New service" : "Edit service" };
}

function parseProcess(value: unknown): { title: string; description: string }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((step) => {
    if (typeof step !== "object" || step === null) return [];
    const record = step as Record<string, unknown>;
    if (typeof record.title !== "string" || typeof record.description !== "string") {
      return [];
    }
    return [{ title: record.title, description: record.description }];
  });
}

async function ServiceEditor({ params }: Props) {
  await requireAdmin();

  const { id } = await params;
  const isNew = id === "new";

  let service: ServiceFormValues | undefined;
  if (!isNew) {
    const row = await prisma.service.findUnique({ where: { id } });
    if (!row) notFound();
    service = {
      id: row.id,
      title: row.title,
      slug: row.slug,
      tagline: row.tagline,
      description: row.description,
      icon: row.icon,
      benefits: row.benefits,
      deliverables: row.deliverables,
      technologies: row.technologies,
      process: parseProcess(row.process),
      startingPrice: row.startingPrice,
      priceNote: row.priceNote,
      published: row.published,
      sortOrder: row.sortOrder,
    };
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/services"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All services
      </Link>
      <AdminPageHeader
        kicker="Offer"
        title={isNew ? "New service" : "Edit service"}
        description="Services are cached publicly and the cache tag is refreshed on save."
      />
      <ServiceForm service={service} />
    </div>
  );
}

export default function AdminServiceFormPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading editor
        </div>
      }
    >
      <ServiceEditor {...props} />
    </Suspense>
  );
}
