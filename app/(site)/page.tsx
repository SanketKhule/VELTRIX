import { Hero } from "@/components/home/hero";
import { ServicesSection } from "@/components/home/services-section";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { WhySection } from "@/components/home/why-section";
import { ProcessSection } from "@/components/home/process-section";
import { PricingSection } from "@/components/home/pricing-section";
import { FaqSection } from "@/components/home/faq-section";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import {
  getPricingPackages,
  getProjects,
  getPublicSettings,
  getServices,
} from "@/lib/content/loaders";
import { homeFaqSubset } from "@/lib/content/site-content";
import { faqJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Website Developer in Chhatrapati Sambhajinagar (Aurangabad) | VELTRIX",
  description:
    "Web design and development, shop and café websites, e-commerce, custom software and mobile apps in Chhatrapati Sambhajinagar (Aurangabad) — serving clients across India and worldwide.",
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [services, projects, packages, settings] = await Promise.all([
    getServices(),
    getProjects(),
    getPricingPackages(),
    getPublicSettings(),
  ]);

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Website Developer in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Veltrix Technologies designs and develops websites, e-commerce stores, shop and café websites, custom software, and mobile apps in Chhatrapati Sambhajinagar (Aurangabad), India, for clients worldwide.",
          path: "/",
        })}
      />
      <JsonLd data={faqJsonLd(homeFaqSubset)} />
      <Hero settings={settings} />
      <ServicesSection services={services} />
      <FeaturedProjects projects={projects} />
      <WhySection />
      <ProcessSection />
      <PricingSection packages={packages} />
      <FaqSection />
      <ContactCta />
    </>
  );
}
