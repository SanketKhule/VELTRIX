"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import type { ProjectContent } from "@/lib/content/projects";
import { projectCategories } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

export function ProjectsExplorer({ projects }: { projects: ProjectContent[] }) {
  const [active, setActive] = useState("all");

  const categories = useMemo(
    () =>
      projectCategories.filter(
        (category) =>
          category.slug === "all" ||
          projects.some((project) => project.category === category.slug),
      ),
    [projects],
  );

  const filtered = useMemo(
    () =>
      active === "all"
        ? projects
        : projects.filter((project) => project.category === active),
    [active, projects],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {categories.map((category) => {
            const count =
              category.slug === "all"
                ? projects.length
                : projects.filter((project) => project.category === category.slug)
                    .length;
            return (
              <button
                key={category.slug}
                type="button"
                role="tab"
                aria-selected={active === category.slug}
                onClick={() => setActive(category.slug)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                  active === category.slug
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                {category.label}
                <span className="ml-1.5 opacity-50">{count}</span>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        </p>
      </div>

      <div className="mt-8 grid items-start gap-4 md:grid-cols-2">
        {filtered.map((project, index) => (
          <div
            key={project.slug}
            className={cn(index === 0 && active === "all" && "md:col-span-2")}
          >
            <ProjectCard
              project={project}
              large={index === 0 && active === "all"}
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted-foreground">
            Nothing in this category yet. New concept work is added regularly.
          </p>
        </div>
      )}
    </div>
  );
}
