import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { servicesContent } from "../lib/content/services";
import { projectsContent } from "../lib/content/projects";
import { pricingPackagesContent } from "../lib/content/site-content";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the seed script.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "VELTRIX Admin";

  if (!email || !password) {
    console.warn(
      "[seed] SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — skipping admin user.",
    );
    return;
  }

  if (password.length < 12) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN" },
    create: { name, email, passwordHash, role: "ADMIN" },
  });

  console.log(`[seed] Admin user ready: ${email}`);
}

async function seedServices() {
  for (const service of servicesContent) {
    const data = {
      title: service.title,
      tagline: service.tagline,
      description: service.description,
      icon: service.icon,
      benefits: service.benefits,
      deliverables: service.deliverables,
      technologies: service.technologies,
      process: service.process,
      startingPrice: service.startingPrice,
      priceNote: service.priceNote ?? null,
      published: service.published,
      sortOrder: service.sortOrder,
    };

    await prisma.service.upsert({
      where: { slug: service.slug },
      update: data,
      create: { ...data, slug: service.slug },
    });
  }

  console.log(`[seed] ${servicesContent.length} services ready.`);
}

async function seedProjects() {
  for (const project of projectsContent) {
    const data = {
      title: project.title,
      category: project.category,
      summary: project.summary,
      overview: project.overview,
      problem: project.problem,
      solution: project.solution,
      features: project.features,
      technologies: project.technologies,
      process: project.process,
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      year: project.year,
      featured: project.featured,
      isConcept: project.isConcept,
      accent: project.accent,
      status: "PUBLISHED" as const,
      sortOrder: project.sortOrder,
    };

    await prisma.project.upsert({
      where: { slug: project.slug },
      update: data,
      create: { ...data, slug: project.slug },
    });
  }

  console.log(`[seed] ${projectsContent.length} projects ready.`);
}

async function seedPricing() {
  for (const plan of pricingPackagesContent) {
    const data = {
      name: plan.name,
      description: plan.description,
      price: plan.price,
      currency: plan.currency,
      timeline: plan.timeline,
      features: plan.features,
      highlighted: plan.highlighted,
      published: plan.published,
      sortOrder: plan.sortOrder,
    };

    await prisma.pricingPackage.upsert({
      where: { slug: plan.slug },
      update: data,
      create: { ...data, slug: plan.slug },
    });
  }

  console.log(`[seed] ${pricingPackagesContent.length} pricing packages ready.`);
}

async function seedSettings() {
  await prisma.websiteSettings.upsert({
    where: { id: "site" },
    update: {},
    create: {
      id: "site",
      siteName: "VELTRIX",
      tagline: "Engineering the Extraordinary.",
      availability: true,
      socials: {},
    },
  });

  console.log("[seed] Website settings ready.");
}

async function main() {
  await seedAdmin();
  await seedServices();
  await seedProjects();
  await seedPricing();
  await seedSettings();
}

main()
  .catch((error) => {
    console.error("[seed] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

