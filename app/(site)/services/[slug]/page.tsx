import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import { ServiceIcon } from "@/components/site/service-icon";
import { Reveal } from "@/components/motion/reveal";
import { getServiceBySlug, getServices } from "@/lib/content/loaders";
import { servicesContent } from "@/lib/content/services";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { areaServedList, serviceArea } from "@/lib/seo-config";

type Props = { params: Promise<{ slug: string }> };

const serviceMetaDescriptions: Record<string, string> = {
  "business-website-development":
    "Business, shop and café website development in Chhatrapati Sambhajinagar (Aurangabad) — fast, SEO-ready websites built to turn visitors into enquiries.",
  "ecommerce-development":
    "E-commerce website development in Chhatrapati Sambhajinagar (Aurangabad) — storefronts, product catalogues, cart, checkout and payment integration for Indian and international customers.",
  "mobile-application-development":
    "Mobile application development in Chhatrapati Sambhajinagar (Aurangabad) — cross-platform iOS and Android apps built with React Native and Expo for startups and businesses.",
  "custom-full-stack-development":
    "Custom software and full stack development in Chhatrapati Sambhajinagar (Aurangabad) — web applications, internal tools, APIs and databases engineered around your business.",
  "landing-page-development":
    "Landing page development in Chhatrapati Sambhajinagar (Aurangabad) — high-converting campaign and lead-generation pages built for speed and measurement.",
  "ui-ux-website-redesign":
    "UI/UX and website redesign in Chhatrapati Sambhajinagar (Aurangabad) — clearer navigation, stronger visual hierarchy and better conversion for existing websites.",
  "backend-rest-api-development":
    "Backend and REST API development in Chhatrapati Sambhajinagar (Aurangabad) — secure, documented Node.js services, authentication, validation and integrations.",
  "database-integration":
    "Database design and integration in Chhatrapati Sambhajinagar (Aurangabad) — PostgreSQL and Prisma schema modelling, migrations, data imports and typed queries.",
  "website-performance-optimization":
    "Website performance optimization in Chhatrapati Sambhajinagar (Aurangabad) — Core Web Vitals audits and fixes for faster loading on mobile and desktop.",
  "website-maintenance-support":
    "Website maintenance and support in Chhatrapati Sambhajinagar (Aurangabad) — updates, security patches, monitoring, backups and ongoing improvements.",
};

export function generateStaticParams() {
  return servicesContent.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  return pageMetadata({
    title: `${service.title} in ${serviceArea.shortLabel}`,
    description:
      serviceMetaDescriptions[service.slug] ??
      `${service.tagline} Website and software development in ${serviceArea.label}, India.`,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [service, allServices] = await Promise.all([
    getServiceBySlug(slug),
    getServices(),
  ]);

  if (!service) notFound();

  const related = allServices
    .filter((item) => item.slug !== service.slug)
    .slice(0, 3);

  const pageUrl = absoluteUrl(`/services/${service.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: service.title,
    description: service.description,
    serviceType: service.title,
    url: pageUrl,
    provider: { "@id": `${absoluteUrl("/")}#organization` },
    areaServed: areaServedList(),
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    offers: {
      "@type": "Offer",
      url: pageUrl,
      priceCurrency: "INR",
      price: service.startingPrice,
      description: service.priceNote ?? "Starting price",
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd
        data={webPageJsonLd({
          name: service.title,
          description: service.description,
          path: `/services/${service.slug}`,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ])}
      />
      <PageHero
        index={`S/${String(service.sortOrder).padStart(2, "0")}`}
        kicker="Service"
        title={service.title}
        description={service.description}
        actions={
          <>
            <MagneticCta href={`/contact?service=${service.slug}`}>
              Start this project
            </MagneticCta>
            <ButtonLink href="/services" variant="glass" size="lg">
              All services
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </>
        }
        meta={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {service.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border bg-background/40 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              From ₹{service.startingPrice.toLocaleString("en-IN")}
            </p>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-8">
              <div>
                <p className="kicker">What this solves</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(1.6rem,3vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.035em]">
                  Built around outcomes, not a feature checklist.
                </h2>
                <ul className="mt-8 border-t border-border">
                  {service.benefits.map((benefit, index) => (
                    <Reveal key={benefit} delay={index * 0.04}>
                      <li className="flex gap-5 border-b border-border py-5">
                        <span className="font-mono text-[10px] text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p className="text-sm leading-relaxed text-foreground/85 sm:text-[15px]">
                          {benefit}
                        </p>
                      </li>
                    </Reveal>
                  ))}
                </ul>
              </div>

              <div className="mt-14">
                <p className="kicker">What you receive</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card/40 p-4"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-[13px] leading-relaxed text-muted-foreground">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {service.process.length > 0 && (
                <div className="mt-14">
                  <p className="kicker">How it runs</p>
                  <ol className="relative mt-6">
                    <span
                      className="absolute bottom-4 left-[15px] top-4 w-px bg-gradient-to-b from-primary/50 via-border to-transparent"
                      aria-hidden="true"
                    />
                    {service.process.map((step, index) => (
                      <li
                        key={step.title}
                        className="relative grid gap-2 pb-8 pl-12 last:pb-0"
                      >
                        <span className="absolute left-0 top-0 grid size-8 place-items-center rounded-full border border-border bg-background font-mono text-[9px] text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-heading text-lg font-medium tracking-[-0.02em]">
                          {step.title}
                        </h3>
                        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <div className="relative overflow-hidden rounded-[1.6rem] border border-border bg-card/50 p-6 sm:p-7">
                  <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_60%_at_100%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_60%)]"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <span className="grid size-12 place-items-center rounded-2xl border border-border bg-background/60 text-primary">
                      <ServiceIcon name={service.icon} className="size-5" />
                    </span>
                    <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                      Starting point
                    </p>
                    <p className="mt-1 font-heading text-4xl font-medium tracking-[-0.05em]">
                      ₹{service.startingPrice.toLocaleString("en-IN")}
                      <span className="ml-1 align-top font-sans text-base font-normal text-muted-foreground">
                        +
                      </span>
                    </p>
                    {service.priceNote && (
                      <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                        {service.priceNote}
                      </p>
                    )}
                    <div className="mt-6 space-y-3 border-t border-border pt-5">
                      <ButtonLink
                        href={`/contact?service=${service.slug}`}
                        className="w-full"
                      >
                        Request a quote
                        <ArrowRight className="size-4" />
                      </ButtonLink>
                      <ButtonLink
                        href="/estimate"
                        variant="outline"
                        className="w-full"
                      >
                        Estimate this cost
                      </ButtonLink>
                    </div>
                    <p className="mt-4 text-[10.5px] leading-relaxed text-muted-foreground/80">
                      Final pricing depends on scope. Domain, hosting, paid
                      assets, and third-party services are excluded unless
                      agreed in writing.
                    </p>
                  </div>
                </div>

                {related.length > 0 && (
                  <div className="mt-6">
                    <p className="kicker">Related services</p>
                    <ul className="mt-4 border-t border-border">
                      {related.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`/services/${item.slug}`}
                            className="group flex items-center justify-between gap-4 border-b border-border py-3.5"
                          >
                            <span className="text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
                              {item.title}
                            </span>
                            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
