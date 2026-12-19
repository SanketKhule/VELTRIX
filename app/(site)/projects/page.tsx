import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ProjectsExplorer } from "@/components/projects/projects-explorer";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { ContactCta } from "@/components/site/contact-cta";
import { getProjects } from "@/lib/content/loaders";
import { JsonLd } from "@/components/site/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Website & App Concept Projects in Aurangabad",
  description:
    "Concept websites, e-commerce stores, SaaS dashboards, mobile apps and redesigns by Veltrix Technologies in Chhatrapati Sambhajinagar (Aurangabad), India.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Website & App Concept Projects in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Self-initiated concept projects by Veltrix Technologies: websites, e-commerce, SaaS dashboards, mobile apps and redesigns.",
          path: "/projects",
          type: "CollectionPage",
        })}
      />
      <PageHero
        index="02"
        kicker="Selected work"
        title={
          <>
            Work that shows
            <br className="hidden sm:block" /> the thinking and
            <br className="hidden sm:block" />{" "}
            <span className="editorial">the craft.</span>
          </>
        }
        description="Every project in this collection is a self-initiated concept build. They are labelled honestly because trust should not need invented clients or invented metrics — the interface, code structure, and decisions are the evidence."
        actions={
          <>
            <MagneticCta href="/contact">Start your project</MagneticCta>
            <ButtonLink href="/services" variant="glass" size="lg">
              Our capabilities
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </>
        }
        meta={
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <p className="font-heading text-2xl font-medium tracking-[-0.03em]">
                {projects.length}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                concept case studies
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-medium tracking-[-0.03em]">
                6
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                product categories
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-medium tracking-[-0.03em]">
                100%
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                labelled honestly
              </p>
            </div>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <ProjectsExplorer projects={projects} />
          <div className="mt-10 rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-5 sm:p-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
              A note on honesty
            </p>
            <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
              These are demonstration builds created to explore specific design
              and engineering problems. Client engagements will only be added
              with permission, and performance claims will only be published
              when they can be verified.
            </p>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
