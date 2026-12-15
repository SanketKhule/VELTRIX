import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ProjectForm, type ProjectFormValues } from "@/components/admin/project-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "new" ? "New project" : "Edit project" };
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

async function ProjectEditor({ params }: Props) {
  await requireAdmin();

  const { id } = await params;
  const isNew = id === "new";

  let project: ProjectFormValues | undefined;
  if (!isNew) {
    const row = await prisma.project.findUnique({ where: { id } });
    if (!row) notFound();
    project = {
      id: row.id,
      title: row.title,
      slug: row.slug,
      category: row.category,
      summary: row.summary,
      overview: row.overview,
      problem: row.problem,
      solution: row.solution,
      features: row.features,
      technologies: row.technologies,
      process: parseProcess(row.process),
      liveUrl: row.liveUrl,
      githubUrl: row.githubUrl,
      year: row.year,
      featured: row.featured,
      isConcept: row.isConcept,
      status: row.status,
      accent: row.accent,
      sortOrder: row.sortOrder,
    };
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All projects
      </Link>
      <AdminPageHeader
        kicker="Portfolio"
        title={isNew ? "New project" : "Edit project"}
        description="Content is written directly to the database and the public portfolio cache is refreshed on save."
      />
      <ProjectForm project={project} />
    </div>
  );
}

export default function AdminProjectFormPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading editor
        </div>
      }
    >
      <ProjectEditor {...props} />
    </Suspense>
  );
}
