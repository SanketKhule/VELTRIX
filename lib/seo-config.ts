/**
 * Centralised, non-visual SEO / GEO / AIO configuration.
 *
 * Everything in this file is machine-readable metadata only: it never renders
 * visible copy, never alters layout, and never touches branding. It exists so
 * titles, descriptions, structured data, and crawler directives all derive from
 * one source of truth.
 *
 * Only genuine, owner-supplied information is recorded here. No addresses,
 * phone numbers, offices, credentials, or qualifications are invented.
 */

/** Primary service area labels used across metadata (owner-supplied market). */
export const serviceArea = {
  locality: "Chhatrapati Sambhajinagar",
  alternateLocality: "Aurangabad",
  region: "Maharashtra",
  regionCode: "MH",
  country: "India",
  countryCode: "IN",
  /** Natural-language label used in titles and descriptions. */
  label: "Chhatrapati Sambhajinagar (Aurangabad)",
  /** Short label for tighter title tags. */
  shortLabel: "Aurangabad",
} as const;

export const locations = {
  /** Primary target market. */
  primary: [
    "Chhatrapati Sambhajinagar",
    "Chhatrapati Sambhaji Nagar",
    "Aurangabad",
    "Aurangabad Maharashtra",
    "CSN",
    "CSN Maharashtra",
    "Sambhajinagar",
    "छत्रपती संभाजीनगर",
    "औरंगाबाद",
    "संभाजीनगर",
  ],
  /** Nearby industrial and municipal areas. */
  nearby: [
    "CIDCO",
    "Waluj MIDC",
    "Shendra MIDC",
    "Chikalthana",
    "Aurangabad MIDC",
    "Paithan",
    "Gangapur",
    "Kannad",
    "Sillod",
    "Vaijapur",
    "Jalna",
    "Beed",
    "Ahmednagar",
    "Ahilyanagar",
    "Parbhani",
    "Nanded",
    "Dharashiv",
    "Latur",
  ],
  /** National reach. */
  national: [
    "Pune",
    "Mumbai",
    "Navi Mumbai",
    "Nashik",
    "Nagpur",
    "Kolhapur",
    "Thane",
    "Hyderabad",
    "Bengaluru",
    "Delhi",
    "Ahmedabad",
    "Chennai",
    "Maharashtra",
    "India",
  ],
  /** International remote markets served from India. */
  international: [
    "United Arab Emirates",
    "Dubai",
    "Sharjah",
    "Abu Dhabi",
    "Ajman",
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Italy",
    "Singapore",
    "Japan",
    "Saudi Arabia",
    "Qatar",
    "Oman",
    "Kuwait",
    "Bahrain",
    "New Zealand",
    "Netherlands",
    "Switzerland",
    "South Africa",
  ],
} as const;

/**
 * Compact `areaServed` list for JSON-LD. Locality + region + country first,
 * then national markets, then international. Kept as plain text names, which
 * Schema.org accepts for `areaServed`.
 */
export function areaServedList(): string[] {
  return [
    serviceArea.locality,
    serviceArea.alternateLocality,
    `${serviceArea.region}, ${serviceArea.country}`,
    ...locations.national,
    ...locations.international,
  ];
}

/**
 * PostalAddress without a street line. A locality/region/country-only address
 * reflects the owner-supplied operating market; no street, postal code, or
 * office location is fabricated.
 */
export function postalAddress() {
  return {
    "@type": "PostalAddress",
    addressLocality: serviceArea.locality,
    addressRegion: serviceArea.region,
    addressCountry: serviceArea.countryCode,
  };
}

/**
 * Optional search-engine verification tokens. Read from public environment
 * variables so no secret is embedded in the bundle.
 *
 * - Google Search Console: NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
 * - Bing Webmaster Tools:  NEXT_PUBLIC_BING_SITE_VERIFICATION (msvalidate.01)
 */
export function verificationMeta(): MetadataVerification | undefined {
  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
  const other: Record<string, string> = {};
  if (bing) other["msvalidate.01"] = bing;
  if (!google && Object.keys(other).length === 0) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(Object.keys(other).length > 0 ? { other } : {}),
  };
}

type MetadataVerification = {
  google?: string;
  other?: Record<string, string>;
};

/**
 * AI search crawler groups. These bots are explicitly permitted to crawl the
 * public site with the same path restrictions as everyone else.
 *
 * Training-only crawlers (GPTBot, ClaudeBot, etc.) are deliberately NOT listed
 * here: their access is governed by the existing catch-all rule and is never
 * changed without owner approval.
 */
export const aiSearchUserAgents = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "DuckDuckBot",
  "Applebot",
  "YouBot",
] as const;

/**
 * Paths that must never be crawled or indexed: admin, API, and tokenised
 * private utility pages (client feedback invitations, email reminder opt-out).
 */
export const privatePathPatterns = [
  "/admin",
  "/api",
  "/feedback/request",
  "/email-preferences",
];

/** Experimental llms.txt discovery surface (public pages only). */
export const llmsTxtEnabled = true;
