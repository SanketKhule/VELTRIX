import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  FlaskConical,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ConceptBadge } from "@/components/projects/project-card";
import { ProjectPreview } from "@/components/projects/project-preview";
import { SocialIcon } from "@/components/site/social-icon";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { getProjectBySlug, getProjects } from "@/lib/content/loaders";
import { projectsContent, projectCategoryLabel } from "@/lib/content/projects";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projectsContent.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title} — Concept Project`,
    description: project.summary,
    path: `/projects/${project.slug}`,
    type: "article",
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    getProjects(),
  ]);

  if (!project) notFound();

  const index = allProjects.findIndex((item) => item.slug === project.slug);
  const nextProject =
    allProjects[(index + 1 + allProjects.length) % allProjects.length];

  const projectUrl = absoluteUrl(`/projects/${project.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${projectUrl}#creativework`,
    name: project.title,
    description: project.summary,
    url: projectUrl,
    creator: { "@id": `${absoluteUrl("/")}#organization` },
    dateCreated: String(project.year),
    genre: projectCategoryLabel(project.category),
    isPartOf: absoluteUrl("/projects"),
    mainEntityOfPage: { "@id": `${projectUrl}#webpage` },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd
        data={webPageJsonLd({
          name: project.title,
          description: project.summary,
          path: `/projects/${project.slug}`,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${project.slug}` },
        ])}
      />
      <PageHero
        index={`P/${String((index === -1 ? 0 : index) + 1).padStart(2, "0")}`}
        kicker={`${projectCategoryLabel(project.category)} · ${project.year}`}
        title={project.title}
        description={project.summary}
        actions={
          <>
            <MagneticCta href="/contact">Build something like this</MagneticCta>
            <ButtonLink href="/projects" variant="glass" size="lg">
              <ArrowLeft className="size-4" />
              All work
            </ButtonLink>
          </>
        }
        meta={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {project.isConcept && <ConceptBadge />}
              <span className="rounded-full border border-border bg-background/40 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                Self-initiated
              </span>
              <span className="rounded-full border border-border bg-background/40 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                Design & development
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {projectCategoryLabel(project.category)}
            </span>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <div className="overflow-hidden rounded-[1.6rem] border border-border bg-card/30">
            <ProjectPreview project={project} priority />
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="kicker">Overview</p>
                <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
                  <p>{project.overview}</p>
                </div>
                <div className="mt-7 border-t border-border pt-5">
                  <p className="kicker">Stack</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-7 space-y-2 border-t border-border pt-5">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-[13px] transition-colors hover:border-foreground/25 hover:bg-card"
                    >
                      View live project
                      <ArrowUpRight className="size-4 text-primary" />
                    </a>
                  ) : (
                    <p className="flex items-center gap-2.5 rounded-xl border border-dashed border-border px-4 py-3 text-[12px] leading-relaxed text-muted-foreground">
                      <FlaskConical className="size-3.5 shrink-0 text-amber-500" />
                      Concept build — no public live demo is attached.
                    </p>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-[13px] transition-colors hover:border-foreground/25 hover:bg-card"
                    >
                      Source code
                      <SocialIcon name="github" className="size-4 text-muted-foreground" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card/40 p-6">
                  <p className="kicker text-amber-700 dark:text-amber-300">
                    The problem
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {project.problem}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card/40 p-6">
                  <p className="kicker text-emerald-700 dark:text-emerald-300">
                    The response
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {project.solution}
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <p className="kicker">Key features</p>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-card/30 p-3.5"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <span className="text-[13px] leading-relaxed text-muted-foreground">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {project.process.length > 0 && (
                <div className="mt-10">
                  <p className="kicker">Process</p>
                  <ol className="mt-5 border-t border-border">
                    {project.process.map((step, stepIndex) => (
                      <Reveal key={step.title} delay={stepIndex * 0.04}>
                        <li className="flex gap-5 border-b border-border py-5">
                          <span className="font-mono text-[10px] text-primary">
                            {String(stepIndex + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <h3 className="font-heading text-base font-medium tracking-[-0.01em]">
                              {step.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {step.description}
                            </p>
                          </div>
                        </li>
                      </Reveal>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>

          {nextProject && (
            <div className="mt-16 border-t border-border pt-8">
              <p className="kicker">Next project</p>
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    {projectCategoryLabel(nextProject.category)} · {nextProject.year}
                  </p>
                  <p className="mt-2 font-heading text-2xl font-medium tracking-[-0.03em] transition-colors group-hover:text-primary sm:text-3xl">
                    {nextProject.title}
                  </p>
                </div>
                <span className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary">
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          )}
        </div>
      </section>

      <ContactCta />
    </>
  );
}
