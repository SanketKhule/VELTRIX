export type ProjectProcessStep = {
  title: string;
  description: string;
};

export type ProjectContent = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  technologies: string[];
  process: ProjectProcessStep[];
  liveUrl: string | null;
  githubUrl: string | null;
  year: number;
  featured: boolean;
  isConcept: boolean;
  accent: string;
  sortOrder: number;
};

export const projectCategories = [
  { slug: "all", label: "All work" },
  { slug: "web", label: "Websites" },
  { slug: "e-commerce", label: "E-commerce" },
  { slug: "saas", label: "SaaS" },
  { slug: "mobile", label: "Mobile" },
  { slug: "landing", label: "Landing pages" },
  { slug: "redesign", label: "Redesigns" },
] as const;

export const projectsContent: ProjectContent[] = [
  {
    slug: "aster-vale",
    title: "Aster & Vale",
    category: "e-commerce",
    summary:
      "An editorial furniture storefront built around material, light, and a calmer path to checkout.",
    overview:
      "Aster & Vale is a self-initiated concept storefront for a fictional modern furniture label. The build explores how an e-commerce experience can feel closer to a design magazine than a catalogue — while keeping product discovery, cart, and checkout genuinely practical.",
    problem:
      "Furniture is an emotional, spatial purchase, yet most storefronts reduce it to dense grids and generic product cards. Shoppers struggle to understand scale, materials, and delivery implications, so confidence drops before checkout.",
    solution:
      "The concept uses full-bleed product storytelling, a restrained warm palette, and clear material notes alongside every piece. Sensible collection filters, a persistent cart, and a single-page checkout keep the editorial feel from getting in the way of buying.",
    features: [
      "Editorial collections with material-led product pages",
      "Instant search with category and price filters",
      "Persistent cart with shipping estimate",
      "Single-page checkout with validation",
      "Order confirmation and admin order view",
      "Fully responsive with reduced-motion support",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "Stripe (integration plan)",
    ],
    process: [
      {
        title: "Concept and content",
        description:
          "Defined the fictional brand, product taxonomy, and the editorial tone before touching layout.",
      },
      {
        title: "Design system",
        description:
          "Built a warm, high-contrast type system with flexible product and editorial templates.",
      },
      {
        title: "Commerce build",
        description:
          "Modelled products, collections, and carts in Prisma; built the storefront and order flows.",
      },
      {
        title: "Review",
        description:
          "Tested empty states, long product names, mobile checkout, and keyboard navigation.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2026,
    featured: true,
    isConcept: true,
    accent: "amber",
    sortOrder: 1,
  },
  {
    slug: "forma-atelier",
    title: "Forma Atelier",
    category: "web",
    summary:
      "A quiet, image-forward website for a fictional architecture practice.",
    overview:
      "Forma Atelier is a concept website for an imagined architecture studio. The design treats whitespace as a material: oversized imagery, precise captions, and a project index that feels like an architectural drawing sheet.",
    problem:
      "Architecture studios often present work in heavy content-management templates that flatten the photography and bury the thinking. The result is a portfolio that looks like everyone else's.",
    solution:
      "A minimal editorial system with full-width project stories, an index with filterable typologies, and a clear practice statement. Typography, spacing, and motion are used sparingly so the work stays the loudest element.",
    features: [
      "Project index with typology and year filters",
      "Long-form case study template with captions",
      "Motion restrained to page and image reveals",
      "Optimized responsive image pipeline",
      "Inquiry form routed to a studio inbox",
      "Structured data for the practice and projects",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "Vercel",
    ],
    process: [
      {
        title: "Practice definition",
        description:
          "Wrote a fictional practice statement and structured the imagined project archive.",
      },
      {
        title: "Art direction",
        description:
          "Set a Swiss-inspired grid with generous margins and a single accent rule.",
      },
      {
        title: "Build",
        description:
          "Implemented the index, case study template, and contact flow with accessible motion.",
      },
      {
        title: "Polish",
        description:
          "Tuned type scales, image ratios, focus states, and mobile layout behaviour.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2026,
    featured: true,
    isConcept: true,
    accent: "stone",
    sortOrder: 2,
  },
  {
    slug: "pulseboard",
    title: "PulseBoard",
    category: "saas",
    summary:
      "A calm analytics workspace that turns noisy product events into decisions.",
    overview:
      "PulseBoard is a concept SaaS dashboard for product teams. It imagines a lighter analytics tool: one workspace, a small set of trustworthy metrics, and an interface designed for reading rather than dashboard theatre.",
    problem:
      "Analytics dashboards often optimize for the number of charts instead of the quality of decisions. Complex filters, inconsistent date ranges, and dense tables make it hard to answer simple questions.",
    solution:
      "A focused workspace with saved questions, consistent comparison windows, and plain-language summaries. Tables and charts share filters, and every metric explains what it does and does not include.",
    features: [
      "Overview with week-over-week deltas",
      "Saved questions with consistent time windows",
      "Cohort and event tables with keyboard-friendly filters",
      "Team roles with read-only and editor access",
      "Empty, loading, and error states for every data surface",
      "Data export with a clear schema",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Auth.js",
      "Tailwind CSS",
    ],
    process: [
      {
        title: "Model the questions",
        description:
          "Started from the five questions a product team asks weekly, not from available data.",
      },
      {
        title: "Information design",
        description:
          "Designed consistent metrics, deltas, and comparison states across the workspace.",
      },
      {
        title: "Build",
        description:
          "Created seeded event data, query layer, role-based access, and the dashboard UI.",
      },
      {
        title: "Stress test",
        description:
          "Reviewed with deliberately messy data, empty periods, and slow query states.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2025,
    featured: true,
    isConcept: true,
    accent: "indigo",
    sortOrder: 3,
  },
  {
    slug: "kindred",
    title: "Kindred",
    category: "mobile",
    summary:
      "A gentle habit companion for iOS and Android, designed around consistency over streaks.",
    overview:
      "Kindred is a concept mobile app that helps people build small routines without guilt. The experience favours flexible reminders, honest progress, and a quiet visual language over gamified pressure.",
    problem:
      "Habit apps often turn a missed day into a broken streak, which makes people quit entirely. Notifications pile up and the interface becomes another source of stress.",
    solution:
      "An app that lets users choose flexible rhythms, pause without penalty, and see consistency over time. The visual system is warm and low-contrast, with large touch targets and reduced-motion defaults.",
    features: [
      "Flexible habit rhythms instead of brittle streaks",
      "Local reminders with quiet hours",
      "Weekly reflection screen with simple trends",
      "Offline-first state with sync",
      "Large-type and reduced-motion support",
      "Cross-platform build for iOS and Android",
    ],
    technologies: [
      "React Native",
      "Expo",
      "TypeScript",
      "SQLite",
      "Node.js",
      "PostgreSQL",
    ],
    process: [
      {
        title: "Behaviour framing",
        description:
          "Defined the habit loop and the failure cases that make users abandon apps.",
      },
      {
        title: "Prototype",
        description:
          "Tested low-fidelity flows for adding, pausing, and reviewing a habit.",
      },
      {
        title: "Build",
        description:
          "Implemented local storage, reminders, and sync with an API-backed account model.",
      },
      {
        title: "Device review",
        description:
          "Checked touch targets, keyboard behaviour, and motion settings on real devices.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2025,
    featured: false,
    isConcept: true,
    accent: "emerald",
    sortOrder: 4,
  },
  {
    slug: "harbor",
    title: "Harbor",
    category: "landing",
    summary:
      "A B2B launch page concept engineered around one conversion goal.",
    overview:
      "Harbor is a concept launch page for an imagined operations platform. It is built as a single-purpose funnel: explain the offer, answer the obvious objections, and make the demo request effortless.",
    problem:
      "Launch pages often spend the first screen on a slogan and the last screen on a form, with little proof in between. Paid traffic arrives, scrolls, and leaves without acting.",
    solution:
      "A tight narrative structure: specific promise, product visual, three proof points, objection handling, and a short demo form. Performance and event tracking are treated as part of the design.",
    features: [
      "Conversion-focused single-page narrative",
      "Annotated product interface preview",
      "Short demo request form with spam protection",
      "Event tracking for scroll depth and form starts",
      "Fast, image-light build with strong Core Web Vitals",
      "Accessible motion with reduced-motion fallbacks",
    ],
    technologies: [
      "Next.js",
      "Tailwind CSS",
      "Motion",
      "Zod",
      "React Hook Form",
      "Vercel",
    ],
    process: [
      {
        title: "Offer map",
        description:
          "Wrote the promise, audience, objections, and proof sequence before layout.",
      },
      {
        title: "Wireframe",
        description:
          "Tested section order and message hierarchy at both mobile and desktop widths.",
      },
      {
        title: "Build",
        description:
          "Implemented the page, form, and analytics events with performance budgets.",
      },
      {
        title: "Measure",
        description:
          "Verified form states, event firing, and Lighthouse scores before sign-off.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2025,
    featured: false,
    isConcept: true,
    accent: "glacier",
    sortOrder: 5,
  },
  {
    slug: "meridian-journal",
    title: "Meridian Journal",
    category: "redesign",
    summary:
      "A redesign concept that gives a long-form publication its reading rhythm back.",
    overview:
      "Meridian Journal is a self-initiated redesign of a fictional independent publication. The concept focuses on readability, archive structure, and a homepage that respects both breaking stories and slow journalism.",
    problem:
      "Legacy publication layouts accumulate banners, widgets, and inconsistent type. Readers struggle to find the story, and the archive becomes a list of undifferentiated links.",
    solution:
      "A strict editorial grid with one primary story, a single secondary column, and consistent article typography. The archive is organized by theme and date, with clear series pages.",
    features: [
      "Editorial homepage with a single lead story",
      "Consistent long-form article template",
      "Theme-based archive with pagination",
      "Reading time and series labels",
      "Accessible type scale and contrast",
      "Responsive images with art direction",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "Prisma",
    ],
    process: [
      {
        title: "Audit the fictional original",
        description:
          "Catalogued hierarchy, navigation, and type inconsistencies worth fixing.",
      },
      {
        title: "Reading system",
        description:
          "Built a type scale and article template around long-form comfort.",
      },
      {
        title: "Rebuild",
        description:
          "Implemented the homepage, archive, and article pages with CMS-ready models.",
      },
      {
        title: "Review",
        description:
          "Checked contrast, line length, keyboard navigation, and small-screen reading.",
      },
    ],
    liveUrl: null,
    githubUrl: null,
    year: 2025,
    featured: false,
    isConcept: true,
    accent: "rose",
    sortOrder: 6,
  },
];

export function getProjectContent(slug: string): ProjectContent | undefined {
  return projectsContent.find((project) => project.slug === slug);
}

export function projectCategoryLabel(slug: string): string {
  return projectCategories.find((category) => category.slug === slug)?.label ?? slug;
}
