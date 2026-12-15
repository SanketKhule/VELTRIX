import { z } from "zod";

export const projectTypeOptions = [
  {
    id: "business-website",
    label: "Business website",
    description: "A credible multi-page presence for a company or practice.",
    base: 14999,
    includedPages: 5,
    perPage: 1500,
    weeks: 3,
    pageNoun: "pages",
  },
  {
    id: "ecommerce",
    label: "E-commerce store",
    description: "Catalogue, cart, checkout, orders, and store admin.",
    base: 34999,
    includedPages: 8,
    perPage: 1800,
    weeks: 5,
    pageNoun: "pages",
  },
  {
    id: "web-application",
    label: "Web application",
    description: "Custom product logic, accounts, data, and dashboards.",
    base: 49999,
    includedPages: 6,
    perPage: 3500,
    weeks: 7,
    pageNoun: "screens",
  },
  {
    id: "mobile-application",
    label: "Mobile application",
    description: "Cross-platform iOS and Android product build.",
    base: 59999,
    includedPages: 5,
    perPage: 4000,
    weeks: 9,
    pageNoun: "screens",
  },
  {
    id: "landing-page",
    label: "Landing page",
    description: "A single high-intent page for a launch or campaign.",
    base: 6999,
    includedPages: 1,
    perPage: 2500,
    weeks: 1,
    pageNoun: "sections",
  },
  {
    id: "redesign",
    label: "Website redesign",
    description: "Audit, new direction, and a rebuild of priority pages.",
    base: 12999,
    includedPages: 5,
    perPage: 1400,
    weeks: 3,
    pageNoun: "pages",
  },
] as const;

export type ProjectTypeId = (typeof projectTypeOptions)[number]["id"];

export const uiuxOptions = [
  {
    id: "essentials",
    label: "Essentials",
    description: "Clean, responsive layout using a focused design direction.",
    price: 0,
  },
  {
    id: "elevated",
    label: "Elevated",
    description: "Custom visual system, refined motion, and bespoke sections.",
    price: 7999,
  },
  {
    id: "bespoke",
    label: "Bespoke",
    description: "Full art direction, editorial detail, and custom components.",
    price: 19999,
  },
] as const;

export type UiuxId = (typeof uiuxOptions)[number]["id"];

export const addOnOptions = [
  {
    id: "authentication",
    label: "Authentication",
    description: "Sign-up, login, sessions, and protected routes.",
    price: 7999,
    weeks: 1,
  },
  {
    id: "admin-dashboard",
    label: "Admin dashboard",
    description: "Private views to manage content or operations.",
    price: 14999,
    weeks: 2,
  },
  {
    id: "database",
    label: "Database & models",
    description: "Modelled relational data with migrations.",
    price: 8999,
    weeks: 1,
  },
  {
    id: "payment-gateway",
    label: "Payment gateway",
    description: "Checkout or subscription payments wired end to end.",
    price: 7999,
    weeks: 1,
  },
  {
    id: "api-integration",
    label: "API integration",
    description: "Connect a third-party service or build custom endpoints.",
    price: 6999,
    weeks: 1,
  },
  {
    id: "seo",
    label: "SEO foundation",
    description: "Metadata, structured data, sitemap, and technical basics.",
    price: 4999,
    weeks: 0.5,
  },
  {
    id: "animations",
    label: "Motion & interactions",
    description: "Scroll reveals, transitions, and considered micro-interactions.",
    price: 4999,
    weeks: 1,
  },
  {
    id: "copywriting",
    label: "Copy polish",
    description: "Page-level messaging support in your existing brand voice.",
    price: 3999,
    weeks: 1,
  },
] as const;

export type AddOnId = (typeof addOnOptions)[number]["id"];

export const maintenanceOption = {
  id: "maintenance" as const,
  label: "Monthly maintenance",
  price: 2999,
  description: "Updates, monitoring, and a small monthly change block.",
};

export const deliveryOptions = [
  {
    id: "standard",
    label: "Standard",
    description: "Normal scheduling with a realistic review rhythm.",
    multiplier: 1,
    weeksFactor: 1,
  },
  {
    id: "priority",
    label: "Priority",
    description: "Re-sequenced delivery with an added rush fee.",
    multiplier: 1.2,
    weeksFactor: 0.8,
  },
] as const;

export type DeliveryId = (typeof deliveryOptions)[number]["id"];

export const currencyOptions = [
  { id: "INR", label: "INR ₹", symbol: "₹", rate: 1 },
  { id: "USD", label: "USD $", symbol: "$", rate: 1 / 84 },
] as const;

export type CurrencyId = (typeof currencyOptions)[number]["id"];

export const estimateSelectionSchema = z.object({
  projectType: z.enum(
    projectTypeOptions.map((option) => option.id) as [ProjectTypeId, ...ProjectTypeId[]],
  ),
  pages: z.number().int().min(1).max(40),
  uiux: z.enum(uiuxOptions.map((option) => option.id) as [UiuxId, ...UiuxId[]]),
  addOns: z
    .array(
      z.enum(addOnOptions.map((option) => option.id) as [AddOnId, ...AddOnId[]]),
    )
    .max(addOnOptions.length)
    .default([]),
  maintenance: z.boolean().default(false),
  delivery: z.enum(
    deliveryOptions.map((option) => option.id) as [DeliveryId, ...DeliveryId[]],
  ),
  currency: z.enum(
    currencyOptions.map((option) => option.id) as [CurrencyId, ...CurrencyId[]],
  ),
});

export type EstimateSelection = z.infer<typeof estimateSelectionSchema>;

export type QuoteLine = {
  label: string;
  amount: number;
  note?: string;
};

export type Quote = {
  currency: CurrencyId;
  lines: QuoteLine[];
  subtotal: number;
  totalMin: number;
  totalMax: number;
  monthlyMaintenance: number;
  timelineWeeksMin: number;
  timelineWeeksMax: number;
  includedPages: number;
  extraPages: number;
  pageNoun: string;
  rushApplied: boolean;
};

const INR_STEP = 500;

function roundInr(value: number): number {
  return Math.max(0, Math.round(value / INR_STEP) * INR_STEP);
}

export function computeEstimate(selection: EstimateSelection): Quote {
  const input = estimateSelectionSchema.parse(selection);
  const projectType =
    projectTypeOptions.find((option) => option.id === input.projectType) ??
    projectTypeOptions[0];
  const uiux =
    uiuxOptions.find((option) => option.id === input.uiux) ?? uiuxOptions[0];
  const delivery =
    deliveryOptions.find((option) => option.id === input.delivery) ??
    deliveryOptions[0];

  const extraPages = Math.max(0, input.pages - projectType.includedPages);
  const pageCost = extraPages * projectType.perPage;

  const lines: QuoteLine[] = [
    {
      label: `${projectType.label} base`,
      amount: projectType.base,
      note: `Includes ${projectType.includedPages} ${projectType.pageNoun}`,
    },
  ];

  if (pageCost > 0) {
    lines.push({
      label: `Additional ${projectType.pageNoun}`,
      amount: pageCost,
      note: `${extraPages} × ₹${projectType.perPage.toLocaleString("en-IN")}`,
    });
  }

  if (uiux.price > 0) {
    lines.push({ label: `UI/UX — ${uiux.label}`, amount: uiux.price });
  }

  const selectedAddOns = addOnOptions.filter((option) =>
    input.addOns.includes(option.id),
  );
  for (const addOn of selectedAddOns) {
    lines.push({ label: addOn.label, amount: addOn.price, note: addOn.description });
  }

  const core = lines.reduce((total, line) => total + line.amount, 0);
  const rushAmount = Math.round(core * (delivery.multiplier - 1));
  if (rushAmount > 0) {
    lines.push({ label: "Priority delivery", amount: rushAmount });
  }

  const subtotal = core + rushAmount;
  const totalMin = roundInr(subtotal);
  const totalMax = roundInr(subtotal * 1.2 + 4000);

  const addOnWeeks = selectedAddOns.reduce((total, addOn) => total + addOn.weeks, 0);
  const baseWeeks = projectType.weeks + Math.ceil(addOnWeeks);
  const timelineWeeksMin = Math.max(
    1,
    Math.round(baseWeeks * delivery.weeksFactor),
  );
  const timelineWeeksMax = timelineWeeksMin + 2;

  return {
    currency: input.currency,
    lines,
    subtotal,
    totalMin,
    totalMax,
    monthlyMaintenance: input.maintenance ? maintenanceOption.price : 0,
    timelineWeeksMin,
    timelineWeeksMax,
    includedPages: projectType.includedPages,
    extraPages,
    pageNoun: projectType.pageNoun,
    rushApplied: rushAmount > 0,
  };
}

export function convertFromInr(
  amountInr: number,
  currency: CurrencyId,
): number {
  if (currency === "INR") return amountInr;
  return Math.round(amountInr / 84);
}

export function formatMoney(amountInr: number, currency: CurrencyId): string {
  const amount = convertFromInr(amountInr, currency);
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function projectTypeLabel(id: string): string {
  return projectTypeOptions.find((option) => option.id === id)?.label ?? id;
}

export function selectionSummary(selection: EstimateSelection): string {
  const projectType = projectTypeLabel(selection.projectType);
  const addOns = addOnOptions
    .filter((option) => selection.addOns.includes(option.id))
    .map((option) => option.label);
  return [
    projectType,
    `${selection.pages} ${selection.pages === 1 ? "page/section" : "pages/screens"}`,
    ...addOns,
    selection.maintenance ? "Maintenance" : null,
    selection.delivery === "priority" ? "Priority delivery" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
