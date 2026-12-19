import type { MetadataRoute } from "next";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { aiSearchUserAgents, privatePathPatterns } from "@/lib/seo-config";

/**
 * Robots rules.
 *
 * - Every crawler (human, search, and AI) may index the public site with the
 *   same restrictions; private application surfaces stay disallowed.
 * - AI *search* crawlers are listed explicitly with identical rules so their
 *   access is documented without changing any behaviour.
 * - AI *training* crawlers (GPTBot, ClaudeBot, Google-Extended, …) are
 *   intentionally not given their own group: they continue to follow the
 *   catch-all rule exactly as before, so training permissions are untouched.
 * - Indexing of `/admin` and `/api` is additionally enforced by response
 *   headers and metadata directives; robots.txt alone is never relied on.
 */
export default function robots(): MetadataRoute.Robots {
  const disallow = [...privatePathPatterns];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      ...aiSearchUserAgents.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow,
      })),
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: new URL(siteConfig.url).host,
  };
}
