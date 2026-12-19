/** Canonical production origin. Used whenever no valid public URL is configured. */
export const PRODUCTION_SITE_URL = "https://veltrixtechnologies.website";

const LOCAL_SITE_URL = "http://localhost:3000";

function isLocalHost(url: string): boolean {
  return /localhost|127\.0\.0\.1/.test(url);
}

/**
 * Canonicalises the public site URL: adds a scheme when missing, strips
 * trailing slashes, and upgrades plain `http://` to `https://` for real
 * domains so canonical tags, sitemaps, Open Graph URLs, and structured data
 * never disagree on the scheme. Localhost keeps `http://` so local
 * development still works.
 */
function canonicaliseUrl(raw: string): string {
  let trimmed = raw.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  if (!isLocalHost(trimmed) && /^http:\/\//i.test(trimmed)) {
    return `https://${trimmed.slice("http://".length)}`;
  }
  return trimmed;
}

function publicUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed || isLocalHost(trimmed)) return null;
  return canonicaliseUrl(trimmed);
}

/**
 * Resolves the public origin used across SEO output.
 *
 * Priority:
 * 1. `NEXT_PUBLIC_SITE_URL` when it is a real (non-localhost) URL.
 * 2. `NEXT_PUBLIC_SITE_URL` in development only, so local dev can use localhost.
 * 3. Vercel's stable production domain (`VERCEL_PROJECT_PRODUCTION_URL`).
 * 4. Netlify's primary site URL (`URL`).
 * 5. The canonical production origin in production builds — localhost can
 *    never leak into production metadata, sitemaps, robots.txt, or JSON-LD.
 * 6. localhost in development.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const production = process.env.NODE_ENV === "production";

  const explicitPublic = publicUrl(explicit);
  if (explicitPublic) return explicitPublic;

  if (explicit && !production) {
    return canonicaliseUrl(explicit);
  }

  const deploymentUrl =
    publicUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    publicUrl(process.env.URL) ??
    (production ? null : publicUrl(process.env.DEPLOY_PRIME_URL));
  if (deploymentUrl) return deploymentUrl;

  return production ? PRODUCTION_SITE_URL : LOCAL_SITE_URL;
}

const siteUrl = resolveSiteUrl();

/**
 * Builds an absolute URL on the canonical public origin. Root paths keep a
 * trailing slash (`https://domain/`) so sitemap, canonical, Open Graph, and
 * JSON-LD URLs match exactly.
 */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${suffix}`;
}

function optional(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function whatsappDigits(value: string | undefined): string | null {
  const digits = value?.replace(/[^\d]/g, "");
  return digits && digits.length >= 8 ? digits : null;
}

export const siteConfig = {
  name: "Veltrix Technologies",
  brand: "VELTRIX",
  companyName: "Veltrix Technologies",
  founder: "Sanket Khule",
  designation: "Technology & Digital Product Company",
  tagline: "Engineering the Extraordinary.",
  description:
    "Veltrix Technologies engineers high-performance websites, digital products, applications, and intelligent systems for ambitious companies worldwide.",
  url: siteUrl,
  email: optional(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  phone: optional(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  whatsapp: whatsappDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  bookingUrl: optional(process.env.NEXT_PUBLIC_BOOKING_URL),
  github: optional(process.env.NEXT_PUBLIC_GITHUB_URL),
  linkedin: optional(process.env.NEXT_PUBLIC_LINKEDIN_URL),
  x: optional(process.env.NEXT_PUBLIC_X_URL),
  instagram: optional(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
  availability: true,
  availabilityLabel: "Available for new projects",
  location: "India",
  working: "Working worldwide",
  currency: "INR",
} as const;

const legacySiteNames = new Set(["SK Digital Studio"]);
const legacyTaglines = new Set([
  "Designed to impress. Built to perform.",
  "Turning Ideas Into Exceptional Digital Experiences.",
]);

export function currentBrandSettings(siteName: string, tagline: string) {
  return {
    siteName: legacySiteNames.has(siteName) ? siteConfig.brand : siteName,
    tagline: legacyTaglines.has(tagline) ? siteConfig.tagline : tagline,
  };
}

export const navLinks = [
  { href: "/projects", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "Company" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
] as const;

export const socialLinks = [
  { href: siteConfig.github, label: "GitHub", icon: "github" },
  { href: siteConfig.linkedin, label: "LinkedIn", icon: "linkedin" },
  { href: siteConfig.x, label: "X", icon: "x" },
  { href: siteConfig.instagram, label: "Instagram", icon: "instagram" },
].filter((link): link is { href: string; label: string; icon: string } =>
  Boolean(link.href),
);

export function whatsappLink(message?: string): string | null {
  if (!siteConfig.whatsapp) return null;
  const base = `https://wa.me/${siteConfig.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
