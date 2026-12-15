export type ProcessStep = {
  title: string;
  description: string;
};

export type ServiceContent = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  benefits: string[];
  deliverables: string[];
  technologies: string[];
  process: ProcessStep[];
  startingPrice: number;
  priceNote?: string;
  sortOrder: number;
  published: boolean;
};

export const servicesContent: ServiceContent[] = [
  {
    slug: "business-website-development",
    title: "Business Website Development",
    tagline: "A credible digital home for your business.",
    description:
      "A fast, well-structured website that makes your business look as capable online as it is in person. Built for clarity, search visibility, and easy content updates — not just a pretty homepage.",
    icon: "globe",
    benefits: [
      "Turn first impressions into enquiries with clear messaging and calls to action",
      "Own a site that loads quickly on real-world mobile connections",
      "Give search engines a clean, semantic structure to index",
      "Update text, images, and pages without rebuilding the site",
    ],
    deliverables: [
      "Custom responsive design (mobile, tablet, desktop)",
      "Up to 8–12 core pages with SEO structure",
      "Contact and enquiry forms with spam protection",
      "Basic on-page SEO, sitemap, and analytics setup",
      "Content management for key sections where needed",
      "Deployment, domain and email configuration guidance",
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Vercel",
    ],
    process: [
      {
        title: "Discovery",
        description:
          "We clarify your audience, offers, and the one action a visitor should take.",
      },
      {
        title: "Information architecture",
        description:
          "Page structure, messaging hierarchy, and content requirements are mapped before design.",
      },
      {
        title: "Design and build",
        description:
          "A custom interface is designed and implemented as a responsive, accessible build.",
      },
      {
        title: "Launch",
        description:
          "Performance, metadata, forms, and cross-device behaviour are tested before going live.",
      },
    ],
    startingPrice: 14999,
    priceNote: "Typical range ₹14,999–₹45,000 depending on scope.",
    sortOrder: 1,
    published: true,
  },
  {
    slug: "custom-full-stack-development",
    title: "Custom Full Stack Development",
    tagline: "Software shaped around how your business actually works.",
    description:
      "For products and internal tools that off-the-shelf software can't handle. We design the data model, build the interface, and wire the backend into a coherent system that can grow with you.",
    icon: "layers",
    benefits: [
      "Replace manual spreadsheets and disconnected tools with one system",
      "Build a product MVP you can validate with real users",
      "Get clean, typed, maintainable code that another developer can inherit",
      "Adapt features as your business model evolves",
    ],
    deliverables: [
      "Discovery, user flows, and technical architecture",
      "Custom frontend and backend implementation",
      "Database schema, migrations, and seed data",
      "Authentication, roles, and permission boundaries",
      "Admin tooling for day-to-day operations",
      "Documentation and deployment pipeline",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Auth.js",
    ],
    process: [
      {
        title: "Define the system",
        description:
          "We map users, roles, data, and the core jobs the product must do well.",
      },
      {
        title: "Prototype the core",
        description:
          "The most important workflow is designed and built first to validate decisions early.",
      },
      {
        title: "Build in slices",
        description:
          "Features are delivered in reviewable increments with working software at every stage.",
      },
      {
        title: "Harden and hand over",
        description:
          "Validation, error states, security checks, documentation, and deployment are completed.",
      },
    ],
    startingPrice: 49999,
    priceNote: "Projects are quoted after a scoping session.",
    sortOrder: 2,
    published: true,
  },
  {
    slug: "ecommerce-development",
    title: "E-Commerce Development",
    tagline: "A storefront designed to sell, not just to exist.",
    description:
      "A considered shopping experience with clean product discovery, a frictionless cart, and checkout that works for Indian and international customers. Fast pages, honest product presentation, and an admin you can run yourself.",
    icon: "shopping-bag",
    benefits: [
      "Reduce drop-off with a focused, fast purchase path",
      "Present products with editorial-quality layouts",
      "Manage inventory, orders, and content without developer help",
      "Support payment and shipping options suited to your market",
    ],
    deliverables: [
      "Storefront design and responsive build",
      "Product catalogue, search, filters, and collections",
      "Cart, checkout flow, and payment gateway integration",
      "Order management and inventory dashboard",
      "Transactional email templates",
      "SEO for products and collections",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Razorpay or Stripe",
      "Resend",
    ],
    process: [
      {
        title: "Catalogue and journey mapping",
        description:
          "We define product structure, pricing, shipping, and the ideal purchase journey.",
      },
      {
        title: "Storefront design",
        description:
          "Product pages, collections, and checkout are designed as one continuous experience.",
      },
      {
        title: "Build and integrate",
        description:
          "Cart logic, payments, inventory, and order notifications are implemented and tested.",
      },
      {
        title: "Launch and train",
        description:
          "Test orders, refunds, and fulfilment flows are verified; you are walked through the admin.",
      },
    ],
    startingPrice: 34999,
    priceNote: "Payment gateway and platform fees are billed separately.",
    sortOrder: 3,
    published: true,
  },
  {
    slug: "mobile-application-development",
    title: "Mobile Application Development",
    tagline: "Native-feeling mobile products without doubled effort.",
    description:
      "Cross-platform mobile applications built with React Native and Expo, sharing a typed codebase across iOS and Android while keeping interaction quality and performance front of mind.",
    icon: "smartphone",
    benefits: [
      "Reach both app stores with one focused codebase",
      "Ship a usable MVP before committing to a large mobile team",
      "Keep the experience consistent with your web product",
      "Add backend features without rebuilding the app architecture",
    ],
    deliverables: [
      "Product and screen-flow design",
      "React Native application for iOS and Android",
      "Authentication and secure session handling",
      "API and database integration",
      "Push notifications where required",
      "Build configuration and store submission guidance",
    ],
    technologies: [
      "React Native",
      "Expo",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "EAS",
    ],
    process: [
      {
        title: "Scope the MVP",
        description:
          "We isolate the smallest version of the app that proves the core value.",
      },
      {
        title: "Flows and prototypes",
        description:
          "Key screens and gestures are designed and validated before build.",
      },
      {
        title: "Build and connect",
        description:
          "Screens, state, offline behaviour, and APIs are implemented and tested on devices.",
      },
      {
        title: "Beta and release",
        description:
          "A TestFlight/internal track beta is run before store submission support.",
      },
    ],
    startingPrice: 59999,
    priceNote: "App store accounts and developer fees are billed separately.",
    sortOrder: 4,
    published: true,
  },
  {
    slug: "landing-page-development",
    title: "Landing Page Development",
    tagline: "One page, one goal, zero friction.",
    description:
      "High-intent landing pages for campaigns, product launches, and lead generation. Structured around a single conversion goal with fast loading, sharp copy hierarchy, and measurement built in.",
    icon: "rocket",
    benefits: [
      "Convert paid traffic instead of losing it to slow, unclear pages",
      "Test offers quickly without touching your main website",
      "Give sales and marketing a page they can actually update",
      "Track conversions with clean event instrumentation",
    ],
    deliverables: [
      "Conversion-focused page design",
      "Responsive implementation with motion polish",
      "Lead capture form with validation and spam protection",
      "Analytics and conversion event setup",
      "SEO and social sharing metadata",
      "Deployment to your domain or subdomain",
    ],
    technologies: [
      "Next.js",
      "Tailwind CSS",
      "Motion",
      "Vercel",
      "Vercel Analytics or GA4",
    ],
    process: [
      {
        title: "Offer clarity",
        description:
          "We define the audience, promise, proof, and single next action.",
      },
      {
        title: "Page architecture",
        description:
          "Sections are sequenced to answer objections in the order they arise.",
      },
      {
        title: "Design and build",
        description:
          "The page is designed, built, and optimized for mobile-first loading.",
      },
      {
        title: "Measure",
        description:
          "Forms, events, and analytics are verified before traffic is sent.",
      },
    ],
    startingPrice: 6999,
    priceNote: "Good fit for a first launch or a single campaign.",
    sortOrder: 5,
    published: true,
  },
  {
    slug: "ui-ux-website-redesign",
    title: "UI/UX & Website Redesign",
    tagline: "The same business, finally seen in the right light.",
    description:
      "A redesign that fixes what is confusing, slow, or dated — without throwing away what already works. Grounded in content hierarchy, accessibility, and the actual paths your visitors take.",
    icon: "pen-tool",
    benefits: [
      "Make a credible first impression in the first few seconds",
      "Reduce support questions with clearer navigation and labels",
      "Improve conversion by removing unnecessary steps",
      "Leave with reusable design foundations, not one-off screens",
    ],
    deliverables: [
      "UX audit of the existing site and key flows",
      "New visual direction and design tokens",
      "High-fidelity page designs for priority templates",
      "Responsive frontend implementation",
      "Accessibility and consistency review",
      "Before/after performance check",
    ],
    technologies: [
      "Figma",
      "Next.js",
      "Tailwind CSS",
      "Motion",
      "Lighthouse",
    ],
    process: [
      {
        title: "Audit",
        description:
          "Screens, analytics, and user questions reveal where the current site loses people.",
      },
      {
        title: "Direction",
        description:
          "Two visual directions are explored; one is refined into a complete system.",
      },
      {
        title: "Rebuild",
        description:
          "Priority templates are implemented first, then the system is extended across the site.",
      },
      {
        title: "Compare",
        description:
          "Performance, accessibility, and flow completion are compared against the previous version.",
      },
    ],
    startingPrice: 12999,
    priceNote: "Full redesigns are scoped per site and page count.",
    sortOrder: 6,
    published: true,
  },
  {
    slug: "backend-rest-api-development",
    title: "Backend & REST API Development",
    tagline: "Endpoints your product can rely on.",
    description:
      "Well-structured backend services and APIs with predictable contracts, validation, authentication, and documentation — designed for a frontend you control or integrations you don't.",
    icon: "server",
    benefits: [
      "Give web, mobile, and partner clients one reliable contract",
      "Protect business logic behind server-side validation and authorization",
      "Scale without rewriting the schema every quarter",
      "Hand over a documented API another team can consume",
    ],
    deliverables: [
      "Domain model and endpoint design",
      "Route handlers with Zod validation",
      "Authentication and role-based authorization",
      "Rate limiting and abuse protection",
      "Database queries with indexes and migrations",
      "OpenAPI-style documentation",
    ],
    technologies: [
      "Node.js",
      "Next.js Route Handlers",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Zod",
    ],
    process: [
      {
        title: "Contract design",
        description:
          "Resources, payloads, error shapes, and permissions are agreed before implementation.",
      },
      {
        title: "Implementation",
        description:
          "Endpoints are built with validation, consistent responses, and tests for core logic.",
      },
      {
        title: "Security pass",
        description:
          "Authorization boundaries, rate limits, and input handling are reviewed.",
      },
      {
        title: "Documentation",
        description:
          "Examples and environment setup are written for the integrating team.",
      },
    ],
    startingPrice: 24999,
    priceNote: "Ongoing API maintenance can be added monthly.",
    sortOrder: 7,
    published: true,
  },
  {
    slug: "database-integration",
    title: "Database Integration",
    tagline: "A single source of truth for your data.",
    description:
      "Design and integration for PostgreSQL-based systems using Prisma. From schema modelling and migrations to connecting existing applications and reporting views.",
    icon: "database",
    benefits: [
      "Stop reconciling data between spreadsheets and apps",
      "Keep historical records with sensible relationships and constraints",
      "Give future features a schema they can build on",
      "Reduce data errors with validation at the database boundary",
    ],
    deliverables: [
      "Entity-relationship modelling",
      "Prisma schema with indexes and constraints",
      "Migration history and rollback plan",
      "Data import or migration scripts",
      "Typed query layer for the application",
      "Backup and recovery recommendations",
    ],
    technologies: [
      "PostgreSQL",
      "Prisma",
      "SQL",
      "TypeScript",
      "Docker",
    ],
    process: [
      {
        title: "Model",
        description:
          "Entities, relationships, and lifecycle rules are mapped from real workflows.",
      },
      {
        title: "Schema",
        description:
          "Tables, indexes, and constraints are defined with future queries in mind.",
      },
      {
        title: "Integrate",
        description:
          "The application is connected through a typed data access layer.",
      },
      {
        title: "Validate",
        description:
          "Imports and critical queries are tested against representative data.",
      },
    ],
    startingPrice: 14999,
    priceNote: "Priced by schema complexity and data volume.",
    sortOrder: 8,
    published: true,
  },
  {
    slug: "website-performance-optimization",
    title: "Website Performance Optimization",
    tagline: "Faster pages, measurably.",
    description:
      "A focused performance engagement for sites that look fine but feel slow. We diagnose the real bottlenecks, fix them, and leave you with a baseline and a budget for future work.",
    icon: "gauge",
    benefits: [
      "Improve Core Web Vitals and real-device loading",
      "Reduce bounce caused by slow first paint",
      "Cut unnecessary JavaScript and rendering work",
      "Establish a performance budget your team can maintain",
    ],
    deliverables: [
      "Lighthouse and field-data audit",
      "Image, font, and asset optimization",
      "Code-splitting and rendering cleanup",
      "Caching and delivery configuration",
      "Third-party script rationalization",
      "Before/after report with remaining recommendations",
    ],
    technologies: [
      "Lighthouse",
      "Chrome DevTools",
      "Next.js",
      "WebPageTest",
      "Vercel",
    ],
    process: [
      {
        title: "Measure",
        description:
          "Laboratory and field metrics establish the real starting point.",
      },
      {
        title: "Diagnose",
        description:
          "Rendering, network, and asset costs are traced to concrete causes.",
      },
      {
        title: "Fix",
        description:
          "The highest-impact issues are corrected in order of user effect.",
      },
      {
        title: "Verify",
        description:
          "Metrics are re-run and documented so improvements are attributable.",
      },
    ],
    startingPrice: 9999,
    priceNote: "Fixed-scope audit and fix engagement.",
    sortOrder: 9,
    published: true,
  },
  {
    slug: "website-maintenance-support",
    title: "Website Maintenance & Support",
    tagline: "Keep the site healthy after launch.",
    description:
      "A monthly support arrangement for updates, dependency and security patches, small improvements, and monitoring so your website keeps working while you run the business.",
    icon: "life-buoy",
    benefits: [
      "Avoid surprise breakages from updates or expired dependencies",
      "Get small changes made without starting a new project",
      "Keep an eye on uptime, forms, and critical flows",
      "Have a technical point of contact who knows the codebase",
    ],
    deliverables: [
      "Monthly dependency and security updates",
      "Uptime and form monitoring review",
      "A block of small content or feature changes",
      "Database backup verification guidance",
      "Priority response for urgent issues",
      "Monthly summary of changes and findings",
    ],
    technologies: ["Next.js", "Prisma", "PostgreSQL", "Vercel", "GitHub"],
    process: [
      {
        title: "Baseline",
        description:
          "Current hosting, dependencies, and failure points are reviewed.",
      },
      {
        title: "Plan",
        description:
          "A monthly cadence and response expectations are agreed in writing.",
      },
      {
        title: "Support",
        description:
          "Updates, changes, and monitoring run on a predictable schedule.",
      },
      {
        title: "Review",
        description:
          "Each month closes with a short report of work done and open risks.",
      },
    ],
    startingPrice: 2999,
    priceNote: "Monthly retainer, billed in advance. ₹2,999/month starting.",
    sortOrder: 10,
    published: true,
  },
];

export function getServiceContent(slug: string): ServiceContent | undefined {
  return servicesContent.find((service) => service.slug === slug);
}
