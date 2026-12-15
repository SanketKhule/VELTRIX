import type { Metadata } from "next";
import { siteConfig, socialLinks } from "@/lib/site";
import { areaServedList, postalAddress, verificationMeta } from "@/lib/seo-config";

export const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.brand} | ${siteConfig.tagline}`,
} as const;

const absoluteOgImage = {
  "@type": "ImageObject",
  url: `${siteConfig.url}/opengraph-image`,
  width: 1200,
  height: 630,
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
  const url = path === "/" ? siteConfig.url : `${siteConfig.url}${path}`;
  const verification = verificationMeta();

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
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

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item:
        item.path === "/" ? siteConfig.url : `${siteConfig.url}${item.path}`,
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

/**
 * Machine-readable `WebPage` node for a public route. Links the page to the
 * site and organisation entities through stable `@id` references so crawlers
 * and generative engines can resolve the entity graph.
 */
export function webPageJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: `/${string}`;
}) {
  const url = path === "/" ? siteConfig.url : `${siteConfig.url}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    about: { "@id": `${siteConfig.url}/#organization` },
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
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${siteConfig.url}/services#catalog`,
    name: `${siteConfig.companyName} services`,
    url: `${siteConfig.url}/services`,
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        "@id": `${siteConfig.url}/services/${service.slug}#service`,
        name: service.title,
        description: service.tagline,
        url: `${siteConfig.url}/services/${service.slug}`,
        serviceType: service.title,
        provider: { "@id": `${siteConfig.url}/#organization` },
        areaServed: areaServedList(),
      },
    })),
  };
}

/**
 * Root entity graph rendered once on the public layout:
 * `WebSite` → `Person` (founder) → `Organization`, all cross-linked by `@id`.
 * Uses only genuine brand, founder, contact, and social information.
 */
export function siteEntityGraph() {
  const sameAs = socialLinks.map((link) => link.href);
  const image = `${siteConfig.url}/opengraph-image`;
  const address = postalAddress();
  const areaServed = areaServedList();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.brand,
        description: siteConfig.description,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
      {
        "@type": "Person",
        "@id": `${siteConfig.url}/#person`,
        name: siteConfig.founder,
        url: siteConfig.url,
        image,
        jobTitle: `Founder, ${siteConfig.companyName}`,
        worksFor: { "@id": `${siteConfig.url}/#organization` },
        address,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        knowsAbout: [
          "Full stack web development",
          "Next.js",
          "React",
          "TypeScript",
          "Mobile application development",
          "E-commerce development",
          "UI/UX design",
          "PostgreSQL",
        ],
      },
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.companyName,
        alternateName: siteConfig.brand,
        url: siteConfig.url,
        image,
        logo: image,
        slogan: siteConfig.tagline,
        founder: { "@id": `${siteConfig.url}/#person` },
        description: siteConfig.description,
        address,
        areaServed,
        priceRange: "₹₹",
        ...(siteConfig.email ? { email: siteConfig.email } : {}),
        ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };
}
