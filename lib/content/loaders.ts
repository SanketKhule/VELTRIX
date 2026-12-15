import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import {
  servicesContent,
  type ProcessStep,
  type ServiceContent,
} from "@/lib/content/services";
import {
  projectsContent,
  type ProjectContent,
} from "@/lib/content/projects";
import {
  pricingPackagesContent,
  type PricingPackageContent,
} from "@/lib/content/site-content";
import { currentBrandSettings, siteConfig } from "@/lib/site";

export const contentTags = {
  services: "services",
  projects: "projects",
  pricing: "pricing",
  settings: "settings",
  feedback: "feedback",
} as const;

export type ApprovedFeedback = {
  id: string;
  name: string;
  company: string | null;
  project: string;
  rating: number;
  message: string;
  featured: boolean;
  createdAt: string;
};

export async function getApprovedFeedback(): Promise<ApprovedFeedback[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.feedback);

  try {
    const rows = await prisma.feedback.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 12,
      select: {
        id: true,
        name: true,
        company: true,
        project: true,
        rating: true,
        message: true,
        featured: true,
        createdAt: true,
      },
    });
    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

function parseProcess(value: unknown): ProcessStep[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((step) => {
      if (typeof step !== "object" || step === null) return null;
      const record = step as Record<string, unknown>;
      const title = typeof record.title === "string" ? record.title : "";
      const description =
        typeof record.description === "string" ? record.description : "";
      return title && description ? { title, description } : null;
    })
    .filter((step): step is ProcessStep => Boolean(step));
}

export async function getServices(): Promise<ServiceContent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.services);

  try {
    const rows = await prisma.service.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: {
        slug: true,
        title: true,
        tagline: true,
        description: true,
        icon: true,
        benefits: true,
        deliverables: true,
        technologies: true,
        process: true,
        startingPrice: true,
        priceNote: true,
        sortOrder: true,
        published: true,
      },
    });
    if (rows.length === 0) return servicesContent;
    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      tagline: row.tagline,
      description: row.description,
      icon: row.icon,
      benefits: row.benefits,
      deliverables: row.deliverables,
      technologies: row.technologies,
      process: parseProcess(row.process),
      startingPrice: row.startingPrice,
      priceNote: row.priceNote ?? undefined,
      sortOrder: row.sortOrder,
      published: row.published,
    }));
  } catch {
    return servicesContent;
  }
}

export async function getServiceBySlug(
  slug: string,
): Promise<ServiceContent | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.services);

  const services = await getServices();
  return services.find((service) => service.slug === slug) ?? null;
}

export async function getProjects(): Promise<ProjectContent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.projects);

  try {
    const rows = await prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        slug: true,
        title: true,
        category: true,
        summary: true,
        overview: true,
        problem: true,
        solution: true,
        features: true,
        technologies: true,
        process: true,
        liveUrl: true,
        githubUrl: true,
        year: true,
        featured: true,
        isConcept: true,
        accent: true,
        sortOrder: true,
      },
    });
    if (rows.length === 0) return projectsContent;
    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      category: row.category,
      summary: row.summary,
      overview: row.overview,
      problem: row.problem,
      solution: row.solution,
      features: row.features,
      technologies: row.technologies,
      process: parseProcess(row.process),
      liveUrl: row.liveUrl,
      githubUrl: row.githubUrl,
      year: row.year,
      featured: row.featured,
      isConcept: row.isConcept,
      accent: row.accent,
      sortOrder: row.sortOrder,
    }));
  } catch {
    return projectsContent;
  }
}

export async function getProjectBySlug(
  slug: string,
): Promise<ProjectContent | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.projects);

  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getPricingPackages(): Promise<PricingPackageContent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.pricing);

  try {
    const rows = await prisma.pricingPackage.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
      select: {
        slug: true,
        name: true,
        description: true,
        price: true,
        currency: true,
        timeline: true,
        features: true,
        highlighted: true,
        sortOrder: true,
        published: true,
      },
    });
    if (rows.length === 0) return pricingPackagesContent;
    return rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description,
      price: row.price,
      currency: row.currency,
      timeline: row.timeline,
      features: row.features,
      highlighted: row.highlighted,
      sortOrder: row.sortOrder,
      published: row.published,
    }));
  } catch {
    return pricingPackagesContent;
  }
}

export type PublicSettings = {
  siteName: string;
  tagline: string;
  contactEmail: string | null;
  whatsapp: string | null;
  bookingUrl: string | null;
  availability: boolean;
  availabilityLabel: string;
  socials: {
    github: string | null;
    linkedin: string | null;
    x: string | null;
    instagram: string | null;
  };
};

const fallbackSettings: PublicSettings = {
  siteName: siteConfig.brand,
  tagline: siteConfig.tagline,
  contactEmail: siteConfig.email,
  whatsapp: siteConfig.whatsapp,
  bookingUrl: siteConfig.bookingUrl,
  availability: siteConfig.availability,
  availabilityLabel: siteConfig.availabilityLabel,
  socials: {
    github: siteConfig.github,
    linkedin: siteConfig.linkedin,
    x: siteConfig.x,
    instagram: siteConfig.instagram,
  },
};

function normalizeUrl(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.settings);

  try {
    const row = await prisma.websiteSettings.findUnique({
      where: { id: "site" },
    });
    if (!row) return fallbackSettings;
    const socials =
      row.socials && typeof row.socials === "object" && !Array.isArray(row.socials)
        ? (row.socials as Record<string, unknown>)
        : {};
    const identity = currentBrandSettings(row.siteName, row.tagline);
    return {
      siteName: identity.siteName,
      tagline: identity.tagline,
      contactEmail: row.contactEmail ?? fallbackSettings.contactEmail,
      whatsapp: row.whatsapp ?? fallbackSettings.whatsapp,
      bookingUrl: row.bookingUrl ?? fallbackSettings.bookingUrl,
      availability: row.availability,
      availabilityLabel: siteConfig.availabilityLabel,
      socials: {
        github: normalizeUrl(socials.github) ?? fallbackSettings.socials.github,
        linkedin:
          normalizeUrl(socials.linkedin) ?? fallbackSettings.socials.linkedin,
        x: normalizeUrl(socials.x) ?? fallbackSettings.socials.x,
        instagram:
          normalizeUrl(socials.instagram) ?? fallbackSettings.socials.instagram,
      },
    };
  } catch {
    return fallbackSettings;
  }
}
