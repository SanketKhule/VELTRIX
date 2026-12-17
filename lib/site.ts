function isLocalHost(url: string): boolean {
  return /localhost|127\.0\.0\.1/.test(url);
}

/**
 * Canonicalises the public site URL: strips trailing slashes and upgrades
 * plain `http://` to `https://` for real domains so canonical tags, sitemaps,
 * Open Graph URLs, and structured data never disagree on the scheme.
 * Localhost keeps `http://` so local development still works.
 */
function canonicaliseUrl(raw: string): string {
  const trimmed = raw.replace(/\/+$/, "");
  if (!isLocalHost(trimmed) && trimmed.startsWith("http://")) {
    return `https://${trimmed.slice("http://".length)}`;
  }
  return trimmed;
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit && !isLocalHost(explicit)) {
    return canonicaliseUrl(explicit);
  }
  if (process.env.URL) {
    return process.env.URL;
  }

  if (process.env.DEPLOY_PRIME_URL) {
    return process.env.DEPLOY_PRIME_URL;
  }
  return canonicaliseUrl(explicit || "http://localhost:3000");
}

const siteUrl = resolveSiteUrl();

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
