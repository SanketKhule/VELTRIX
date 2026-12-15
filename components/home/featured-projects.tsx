import { ButtonLink } from "@/components/site/button-link";
import { SectionHeading } from "@/components/site/section-heading";
import { ProjectCard } from "@/components/projects/project-card";
import type { ProjectContent } from "@/lib/content/projects";

export function FeaturedProjects({ projects }: { projects: ProjectContent[] }) {
  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const [first, ...rest] = featured;
  if (!first) return null;

  return (
    <section className="section-pad relative">
      <div className="container-shell">
        <SectionHeading
          index="02"
          kicker="Selected work"
          title={
            <>
              Concept work, built to the
              <br className="hidden sm:block" /> standard of{" "}
              <span className="editorial">real work.</span>
            </>
          }
          description="Self-initiated case studies that demonstrate the thinking, interface craft, and implementation quality you can expect. Every concept is clearly labelled — no invented clients, no invented results."
          action={{ href: "/projects", label: "View all projects" }}
        />

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProjectCard project={first} large priority />
          </div>
          <div className="grid gap-4 lg:col-span-5">
            {rest.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
            {rest.length === 0 && (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[1.6rem] border border-dashed border-border p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  More case studies are being prepared.
                </p>
                <ButtonLink href="/projects" variant="outline" size="sm" className="mt-4">
                  Browse all work
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
