import Link from "next/link";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { ProjectPreview } from "@/components/projects/project-preview";
import { TiltCard } from "@/components/motion/tilt-card";
import type { ProjectContent } from "@/lib/content/projects";
import { projectCategoryLabel } from "@/lib/content/projects";
import { cn } from "@/lib/utils";

export function ConceptBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300",
        className,
      )}
    >
      <FlaskConical className="size-3" />
      Concept
    </span>
  );
}

export function ProjectCard({
  project,
  large = false,
  priority = false,
}: {
  project: ProjectContent;
  large?: boolean;
  priority?: boolean;
}) {
  return (
    <TiltCard className="h-full">
      <Link
        href={`/projects/${project.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-border bg-card/40 transition-all duration-500 hover:border-foreground/25 hover:bg-card"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden border-b border-border">
          <div className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.02]">
            <ProjectPreview
              project={project}
              priority={priority}
              className={large ? "" : "text-[0.9em]"}
            />
          </div>
          {project.isConcept && (
            <ConceptBadge className="absolute right-4 top-4 backdrop-blur" />
          )}
        </div>
        <div
          className={cn("flex flex-1 flex-col p-5 sm:p-6", large && "sm:p-8")}
        >
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            <span className="size-1 rounded-full bg-primary" />
            <span>{projectCategoryLabel(project.category)}</span>
            <span className="size-0.5 rounded-full bg-current" />
            <span>{project.year}</span>
          </div>
          <div className="mt-2.5 flex items-start justify-between gap-4">
            <h3
              className={cn(
                "font-medium tracking-[-0.03em]",
                large ? "text-2xl sm:text-3xl" : "text-xl",
              )}
            >
              {project.title}
            </h3>
            <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
          <p
            className={cn(
              "mt-2 text-muted-foreground",
              large
                ? "max-w-xl text-sm leading-relaxed"
                : "line-clamp-2 text-[13px] leading-relaxed",
            )}
          >
            {project.summary}
          </p>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {project.technologies
              .slice(0, large ? 4 : 3)
              .map((technology) => (
                <li
                  key={technology}
                  className="rounded-full border border-border bg-background/50 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted-foreground transition-colors group-hover:border-primary/20 group-hover:text-foreground/80"
                >
                  {technology}
                </li>
              ))}
          </ul>
        </div>
      </Link>
    </TiltCard>
  );
}
