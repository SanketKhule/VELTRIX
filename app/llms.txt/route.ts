import { getServices } from "@/lib/content/loaders";
import { absoluteUrl, siteConfig } from "@/lib/site";

/**
 * Experimental `llms.txt` discovery file (https://llmstxt.org).
 *
 * Optional, non-visual, and limited to information that is already public on
 * this website: brand, founder, published services, and public page URLs.
 * It contains no private data, no environment values, no credentials, and no
 * claims that are not present in the site's own content.
 */
const description = `${siteConfig.description} Founded by ${siteConfig.founder} and based in India, the company works with clients locally in Chhatrapati Sambhajinagar (Aurangabad, CSN), across India, and with international remote clients worldwide.`;

export async function GET(): Promise<Response> {
  const services = await getServices();

  const serviceLinks = services
    .map(
      (service) =>
        `- [${service.title}](${absoluteUrl(`/services/${service.slug}`)}): ${service.tagline}`,
    )
    .join("\n");

  const body = [
    `# ${siteConfig.companyName} (${siteConfig.brand})`,
    "",
    `> ${description}`,
    "",
    `${siteConfig.brand} builds business websites, e-commerce stores, full stack web applications, mobile applications, landing pages, UI/UX redesigns, REST APIs, databases, performance optimisation, and ongoing website maintenance. Quotes are in INR or USD and every engagement starts with a written scope.`,
    "",
    "## Services",
    "",
    serviceLinks,
    "",
    "## Pages",
    "",
    `- [Home](${absoluteUrl("/")}): Overview of ${siteConfig.companyName}.`,
    `- [Services](${absoluteUrl("/services")}): All development services with starting prices.`,
    `- [Selected work](${absoluteUrl("/projects")}): Self-initiated concept case studies (clearly labelled as concept work, not client engagements).`,
    `- [Pricing](${absoluteUrl("/pricing")}): Starting prices, packages, add-ons, and exclusions.`,
    `- [Cost estimator](${absoluteUrl("/estimate")}): Interactive INR/USD project budget calculator.`,
    `- [Book a consultation](${absoluteUrl("/book")}): 30-minute Google Meet consultation booking.`,
    `- [About](${absoluteUrl("/about")}): Company and founder profile.`,
    `- [Contact](${absoluteUrl("/contact")}): Project enquiry form.`,
    "",
    "## Optional",
    "",
    `- [Privacy policy](${absoluteUrl("/privacy-policy")})`,
    `- [Terms of service](${absoluteUrl("/terms")})`,
    `- [Robots](${absoluteUrl("/robots.txt")}): crawl directives.`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")}): indexable public URLs.`,
    "",
    siteConfig.email ? `Contact: ${siteConfig.email}` : `Contact: ${absoluteUrl("/contact")}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
