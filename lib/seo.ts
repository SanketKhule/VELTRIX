import type { Metadata } from "next";
import { absoluteUrl, siteConfig, socialLinks } from "@/lib/site";
import { areaServedList, postalAddress, verificationMeta } from "@/lib/seo-config";

const ogImagePath = "/opengraph-image";

export const ogImage = {
  url: absoluteUrl(ogImagePath),
  width: 1200,
  height: 630,
  alt: `${siteConfig.brand} | ${siteConfig.tagline}`,
} as const;

const absoluteOgImage = {
  "@type": "ImageObject",
  url: ogImage.url,
  width: 1200,
  height: 630,
} as const;

const organizationLogo = {
  "@type": "ImageObject",
  url: absoluteUrl("/icon-512.png"),
  width: 512,
  height: 512,
} as const;

type PageMetadataInput = {
  title: string;
  description: string;
  path: `/${string}`;
  type?: "website" | "article";
  absoluteTitle?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const fullTitle =
    absoluteTitle || path === "/" ? title : `${title} | ${siteConfig.brand}`;
  const url = absoluteUrl(path);
  const verification = verificationMeta();

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: "en_IN",
      url,
      siteName: siteConfig.brand,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
    ...(verification ? { verification } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: `/${string}` }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

type WebPageType =
  | "WebPage"
  | "AboutPage"
  | "ContactPage"
  | "CollectionPage"
  | "FAQPage";

/**
 * Machine-readable `WebPage` node for a public route. Links the page to the
 * site and organisation entities through stable `@id` references so crawlers
 * and generative engines can resolve the entity graph.
 */
export function webPageJsonLd({
  name,
  description,
  path,
  type = "WebPage",
}: {
  name: string;
  description: string;
  path: `/${string}`;
  type?: WebPageType;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    about: { "@id": `${absoluteUrl("/")}#organization` },
    primaryImageOfPage: absoluteOgImage,
  };
}

type CatalogService = {
  slug: string;
  title: string;
  tagline: string;
};

/**
 * `OfferCatalog` describing the services actually published on the site.
 * Only names, taglines, and real URLs are used — no prices, ratings, or
 * reviews are invented here (service pages carry their own pricing data).
 */
export function offerCatalogJsonLd(services: CatalogService[]) {
  const servicesUrl = absoluteUrl("/services");
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${servicesUrl}#catalog`,
    name: `${siteConfig.companyName} services`,
    url: servicesUrl,
    itemListElement: services.map((service, index) => {
      const serviceUrl = absoluteUrl(`/services/${service.slug}`);
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Service",
          "@id": `${serviceUrl}#service`,
          name: service.title,
          description: service.tagline,
          url: serviceUrl,
          serviceType: service.title,
          provider: { "@id": `${absoluteUrl("/")}#organization` },
          areaServed: areaServedList(),
        },
      };
    }),
  };
}

type EntityGraphOptions = {
  email?: string | null;
  phone?: string | null;
  sameAs?: string[];
};

function uniqueStrings(values: (string | null | undefined)[]): string[] {
  return Array.from(
    new Set(values.filter((value): value is string => Boolean(value))),
  );
}

/**
 * Root entity graph rendered once on the public layout:
 * `WebSite` → `Person` (founder) → `Organization` (ProfessionalService), all
 * cross-linked by `@id`. Uses only genuine brand, founder, contact, and social
 * information; no street address, ratings, or reviews are invented.
 */
export function siteEntityGraph(options: EntityGraphOptions = {}) {
  const home = absoluteUrl("/");
  const servicesUrl = absoluteUrl("/services");
  const aboutUrl = absoluteUrl("/about");
  const sameAs = uniqueStrings([
    ...socialLinks.map((link) => link.href),
    ...(options.sameAs ?? []),
  ]);
  const email = options.email ?? siteConfig.email;
  const phone = options.phone ?? siteConfig.phone;
  const address = postalAddress();
  const areaServed = areaServedList();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: siteConfig.brand,
        alternateName: siteConfig.companyName,
        description: siteConfig.description,
        inLanguage: "en-IN",
        publisher: { "@id": `${home}#organization` },
      },
      {
        "@type": "Person",
        "@id": `${home}#person`,
        name: siteConfig.founder,
        url: aboutUrl,
        jobTitle: `Founder, ${siteConfig.companyName}`,
        worksFor: { "@id": `${home}#organization` },
        address,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        knowsAbout: [
          "Full stack web development",
          "Web design",
          "Next.js",
          "React",
          "TypeScript",
          "Mobile application development",
          "E-commerce development",
          "Custom software development",
          "UI/UX design",
          "PostgreSQL",
        ],
      },
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${home}#organization`,
        name: siteConfig.companyName,
        alternateName: siteConfig.brand,
        url: home,
        image: organizationLogo,
        logo: organizationLogo,
        slogan: siteConfig.tagline,
        founder: { "@id": `${home}#person` },
        description: siteConfig.description,
        address,
        areaServed,
        priceRange: "₹₹",
        hasOfferCatalog: { "@id": `${servicesUrl}#catalog` },
        ...(email ? { email } : {}),
        ...(phone ? { telephone: phone } : {}),
        ...(email || phone
          ? {
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  ...(email ? { email } : {}),
                  ...(phone ? { telephone: phone } : {}),
                  areaServed,
                  availableLanguage: ["English"],
                },
              ],
            }
          : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };
}
