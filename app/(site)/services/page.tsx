import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ServiceDirectory } from "@/components/services/service-directory";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { FaqList } from "@/components/site/faq-list";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { getServices } from "@/lib/content/loaders";
import { homeFaqSubset } from "@/lib/content/site-content";
import {
  faqJsonLd,
  offerCatalogJsonLd,
  pageMetadata,
  webPageJsonLd,
} from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Web Design & Development Services in Aurangabad",
  description:
    "Web design, shop and café websites, e-commerce, mobile apps, custom software and full stack development in Chhatrapati Sambhajinagar (Aurangabad), India.",
  path: "/services",
});

const engagement = [
  {
    title: "Written scope before payment",
    description:
      "Every engagement begins with a document that names the deliverables, timeline, investment, and exclusions.",
  },
  {
    title: "Design and build together",
    description:
      "Interface direction and implementation are handled by one integrated team, so decisions survive contact with the browser.",
  },
  {
    title: "Launch is a checkpoint, not the end",
    description:
      "QA, performance, SEO, and handover are part of the package, followed by a support window.",
  },
];

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <JsonLd data={faqJsonLd(homeFaqSubset.slice(0, 4))} />
      <JsonLd
        data={webPageJsonLd({
          name: "Web Design & Development Services in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Business websites, shop and café websites, e-commerce, mobile apps, custom software, full stack development, APIs, databases, performance and maintenance services from Veltrix Technologies.",
          path: "/services",
          type: "CollectionPage",
        })}
      />
      <JsonLd data={offerCatalogJsonLd(services)} />
      <PageHero
        index="01"
        kicker="Capabilities"
        title={
          <>
            Websites, products,
            <br className="hidden sm:block" /> and the systems
            <br className="hidden sm:block" />{" "}
            <span className="editorial">behind them.</span>
          </>
        }
        description="Ten focused services covering the path from a first landing page to a production application with authentication, data, payments, and an admin your team can actually use."
        actions={
          <>
            <MagneticCta href="/contact">Discuss your project</MagneticCta>
            <ButtonLink href="/estimate" variant="glass" size="lg">
              Estimate cost
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </>
        }
        meta={
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["10", "service disciplines"],
              ["1", "partner, start to finish"],
              ["INR / USD", "quoted currency"],
              ["60 days", "support on larger builds"],
            ].map(([value, label]) => (
              <div key={label}>
                <dd className="font-heading text-xl font-medium tracking-[-0.03em] sm:text-2xl">
                  {value}
                </dd>
                <dt className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  {label}
                </dt>
              </div>
            ))}
          </dl>
        }
      />

      <section className="pb-16 sm:pb-20">
        <div className="container-shell">
          <ServiceDirectory services={services} />
        </div>
      </section>

      <section className="section-pad border-y border-border bg-card/20">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="kicker flex items-center gap-2">
                <Sparkles className="size-3.5 text-primary" />
                How engagements work
              </p>
              <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                Simple terms.
                <br />
                Senior execution.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                The commercial model is deliberately plain: agree the scope,
                agree the price, build the thing, test it properly, and hand it
                over.
              </p>
            </div>
            <div className="lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-3">
                {engagement.map((item, index) => (
                  <Reveal key={item.title} delay={index * 0.05}>
                    <div className="h-full rounded-2xl border border-border bg-background/40 p-5">
                      <span className="grid size-8 place-items-center rounded-full border border-border text-primary">
                        <Check className="size-4" />
                      </span>
                      <h3 className="mt-4 font-heading text-[15px] font-medium tracking-[-0.015em]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="mt-10 rounded-2xl border border-border bg-background/40 p-6 sm:p-8">
                <p className="kicker">Questions before starting</p>
                <div className="mt-5">
                  <FaqList items={homeFaqSubset.slice(0, 4)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
