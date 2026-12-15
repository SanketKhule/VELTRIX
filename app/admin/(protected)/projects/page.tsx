import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProjectAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { projectCategoryLabel } from "@/lib/content/projects";

export const metadata: Metadata = { title: "Projects" };

export const instant = false;

export default async function AdminProjectsPage() {
  await requireAdmin();

  let projects: {
    id: string;
    title: string;
    slug: string;
    category: string;
    status: string;
    featured: boolean;
    isConcept: boolean;
    year: number;
    sortOrder: number;
    accent: string;
  }[] = [];
  let dbFailed = false;

  try {
    projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        status: true,
        featured: true,
        isConcept: true,
        year: true,
        sortOrder: true,
        accent: true,
      },
    });
  } catch {
    dbFailed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Portfolio"
        title="Projects"
        description="Case studies shown on the public site. Drafts are hidden from visitors."
        action={{ href: "/admin/projects/new", label: "New project" }}
      />

      {dbFailed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The database is not reachable. Static fallback content is still being
          served publicly.
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create a project to replace the built-in fallback portfolio on the public site."
          action={{ href: "/admin/projects/new", label: "Add the first project" }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card/30">
          <ul className="divide-y divide-border">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-card/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="size-9 shrink-0 rounded-lg border border-border"
                    style={{
                      background:
                        project.accent === "amber"
                          ? "#f1e9dd"
                          : project.accent === "emerald"
                            ? "#0f1d17"
                            : project.accent === "stone"
                              ? "#e9e6df"
                              : "#141a2c",
                    }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="truncate text-[13.5px] font-medium transition-colors hover:text-primary"
                      >
                        {project.title}
                      </Link>
                      <StatusBadge status={project.status} />
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-primary">
                          <Star className="size-2.5" />
                          Featured
                        </span>
                      )}
                      {project.isConcept && (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-amber-700 dark:text-amber-300">
                          Concept
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                      /{project.slug} · {projectCategoryLabel(project.category)} ·{" "}
                      {project.year} · order {project.sortOrder}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:ml-4">
                  <Link
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={`View ${project.title}`}
                  >
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    id={project.id}
                    action={deleteProjectAction}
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
