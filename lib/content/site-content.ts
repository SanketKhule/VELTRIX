export type PricingPackageContent = {
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  timeline: string;
  features: string[];
  highlighted: boolean;
  sortOrder: number;
  published: boolean;
};

export const pricingPackagesContent: PricingPackageContent[] = [
  {
    slug: "starter",
    name: "Starter",
    description:
      "For a focused launch page or a compact business presence that needs to look credible from day one.",
    price: 4999,
    currency: "INR",
    timeline: "7–10 days",
    features: [
      "1–3 page responsive website",
      "Custom design direction",
      "Contact form with validation",
      "Basic SEO setup and sitemap",
      "WhatsApp and email links",
      "2 rounds of revisions",
      "7 days post-launch support",
    ],
    highlighted: false,
    sortOrder: 1,
    published: true,
  },
  {
    slug: "professional",
    name: "Professional",
    description:
      "For growing businesses that need a complete website with room for content, motion, and search visibility.",
    price: 14999,
    currency: "INR",
    timeline: "2–3 weeks",
    features: [
      "Up to 8 custom-designed pages",
      "Bespoke interactions and motion",
      "Blog or insights structure",
      "Advanced on-page SEO and metadata",
      "Analytics and conversion events",
      "3 rounds of revisions",
      "30 days post-launch support",
      "Performance budget check",
    ],
    highlighted: true,
    sortOrder: 2,
    published: true,
  },
  {
    slug: "business-premium",
    name: "Business Premium",
    description:
      "For products and operational websites that need authentication, data, and an admin you can run.",
    price: 29999,
    currency: "INR",
    timeline: "4–6 weeks",
    features: [
      "Everything in Professional",
      "Up to 15 pages or core app screens",
      "Authentication and user roles",
      "Database and admin dashboard",
      "Payment gateway integration option",
      "API integrations where required",
      "4 rounds of revisions",
      "60 days post-launch support",
    ],
    highlighted: false,
    sortOrder: 3,
    published: true,
  },
];

export const addOns = [
  {
    name: "Payment gateway integration",
    price: "from ₹7,999",
    note: "Razorpay, Stripe, or another provider; gateway fees separate.",
  },
  {
    name: "Authentication & user accounts",
    price: "from ₹7,999",
    note: "Email/password, roles, and protected routes.",
  },
  {
    name: "Admin dashboard",
    price: "from ₹14,999",
    note: "Custom CRUD, search, and operational views.",
  },
  {
    name: "Copywriting support",
    price: "from ₹3,999",
    note: "Page-level messaging in your brand voice.",
  },
  {
    name: "Priority delivery",
    price: "+20%",
    note: "Re-sequenced timeline for time-sensitive launches.",
  },
  {
    name: "Maintenance retainer",
    price: "from ₹2,999/mo",
    note: "Updates, monitoring, and a block of small changes.",
  },
];

export const techStack = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "PostgreSQL",
  "Prisma",
  "Auth.js",
  "React Native",
  "Expo",
  "Zod",
  "Motion",
  "GSAP",
  "Figma",
  "Vercel",
  "Git",
];

export const techGroups = [
  {
    label: "Frontend",
    items: ["Next.js App Router", "React 19", "TypeScript", "Tailwind CSS", "Motion", "GSAP"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Route Handlers", "Server Actions", "Auth.js", "Zod", "REST APIs"],
  },
  {
    label: "Data",
    items: ["PostgreSQL", "Prisma ORM", "Migrations", "Indexing", "Data modelling"],
  },
  {
    label: "Mobile",
    items: ["React Native", "Expo", "EAS builds", "Offline-first patterns"],
  },
  {
    label: "Craft",
    items: ["Figma", "Design tokens", "Accessibility", "Core Web Vitals", "SEO"],
  },
];

export const whyPoints = [
  {
    title: "One accountable team, start to finish",
    description:
      "Strategy, design, and engineering operate as one system. Decisions stay connected from the first brief through launch and support.",
    icon: "user-round",
  },
  {
    title: "Design and engineering, integrated",
    description:
      "Interfaces are designed with implementation in mind, so the final product keeps its ambition instead of losing it between disciplines.",
    icon: "layers",
  },
  {
    title: "Business framing before pixels",
    description:
      "Every page has a job. We map the audience, offer, and conversion path before choosing a layout or a colour.",
    icon: "target",
  },
  {
    title: "Performance is part of the brief",
    description:
      "Fast loading, semantic markup, and responsive behaviour are treated as requirements — not as a cleanup phase.",
    icon: "gauge",
  },
  {
    title: "Clear scope, honest timelines",
    description:
      "Written deliverables, explicit exclusions, and realistic schedules. If something is out of scope, it is discussed before it costs you.",
    icon: "file-check",
  },
];

export const processSteps = [
  {
    number: "01",
    title: "Discover",
    description:
      "A focused conversation about the business, the audience, and what success looks like. We ask precise questions before proposing solutions.",
    detail: "Business context, goals, references, constraints",
  },
  {
    number: "02",
    title: "Define",
    description:
      "You receive a clear scope: pages or screens, features, timeline, investment, and what is explicitly excluded.",
    detail: "Scope document, sitemap, milestone plan",
  },
  {
    number: "03",
    title: "Design",
    description:
      "The visual direction and key templates are designed first, so the build begins with agreement rather than guesswork.",
    detail: "Design direction, key screens, content structure",
  },
  {
    number: "04",
    title: "Build",
    description:
      "Implementation happens in reviewable stages on a live preview. You see real software, not status percentages.",
    detail: "Frontend, backend, integrations, review rounds",
  },
  {
    number: "05",
    title: "Launch & support",
    description:
      "Performance, accessibility, SEO, forms, and deployment are checked. Then the site is handed over with documentation.",
    detail: "QA, deployment, handover, support window",
  },
];

export const homeFaqs = [
  {
    question: "How does a project usually start?",
    answer:
      "You send a short brief through the contact form or estimator. The Veltrix team replies with clarifying questions, then a scope and quote with a timeline. If the fit is right, we schedule the work. No long discovery engagement is required before you see a number.",
  },
  {
    question: "Are the prices on this site final?",
    answer:
      "No. They are honest starting points. Final quotations depend on page count, functionality, integrations, content readiness, and delivery expectations. You will always receive an itemised scope before work begins.",
  },
  {
    question: "Do you work with international clients?",
    answer:
      "Yes. Veltrix Technologies is based in India and works with clients across time zones. Communication is asynchronous-first with scheduled calls when useful. Currency can be quoted in INR or USD.",
  },
  {
    question: "Who owns the website or application?",
    answer:
      "On full payment, you own the custom code and content produced for your project. Third-party libraries, fonts, services, and assets remain governed by their own licences. Handover includes repository access where agreed.",
  },
  {
    question: "What is not included in a project quote?",
    answer:
      "Domain registration, hosting, paid font or stock licences, payment gateway fees, app store accounts, SMS or email service fees, and third-party API subscriptions are billed separately at actual cost unless explicitly included.",
  },
  {
    question: "Why are the portfolio projects labelled concepts?",
    answer:
      "Because they are self-initiated demonstration builds, not paid client engagements. Labelling them honestly lets you evaluate the thinking and craft without invented client names or performance claims. Client work will be added only with permission and will be labelled as such.",
  },
  {
    question: "Can you maintain the site after launch?",
    answer:
      "Yes. Every project includes a post-launch support window. After that, a monthly maintenance retainer is available for updates, monitoring, and small improvements.",
  },
  {
    question: "How do payments work?",
    answer:
      "Typically 50% to begin and the balance at delivery, split across milestones for larger projects. A written agreement covers scope, payment schedule, revisions, and ownership before any invoice is issued.",
  },
];

export const homeFaqSubset = homeFaqs.slice(0, 6);

export const aboutValues = [
  {
    title: "Clarity over decoration",
    description:
      "A beautiful interface that does not explain the offer is decoration. The work starts with hierarchy, language, and a clear next step.",
  },
  {
    title: "Craft you can inspect",
    description:
      "Typed code, accessible components, real error states, and tested flows. The details behind the visible layer are part of the product.",
  },
  {
    title: "Honest positioning",
    description:
      "Concept work is labelled. Results are not invented. If something falls outside our expertise, we say so and, where possible, point you elsewhere.",
  },
  {
    title: "Systems that outlast the launch",
    description:
      "Design tokens, reusable components, documented setup, and sensible data models mean the site can evolve without a rebuild.",
  },
];

export const personalStatement =
  "Extraordinary technology begins with a clear business decision. Our role is to make that decision visible, then engineer it without compromise.";

export const notIncluded = [
  "Domain and hosting subscriptions",
  "Paid fonts, stock imagery, or icon sets",
  "Payment gateway transaction fees",
  "App Store / Play Store developer accounts",
  "Third-party API or SaaS subscriptions",
  "Content writing beyond the agreed scope",
];
