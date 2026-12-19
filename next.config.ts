import type { NextConfig } from "next";
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "./lib/security/headers";
import { PRODUCTION_SITE_URL } from "./lib/site";

const productionHost = new URL(PRODUCTION_SITE_URL).host;
const wwwHost = `www.${productionHost}`;

const nodeEnvAtLoad = process.env.NODE_ENV;
const isProduction = nodeEnvAtLoad === "production";

const securityHeaders = buildSecurityHeaders({ production: isProduction });
const contentSecurityPolicy = buildContentSecurityPolicy({
  development: !isProduction,
  reportUri: process.env.CSP_REPORT_URI?.trim() || undefined,
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["exceljs", "pdfmake"],
  experimental: {
    agentFeedback: true,
    optimizePackageImports: ["lucide-react"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Canonicalise the www host to the apex domain so both variants never
    // compete as duplicate URLs in search results.
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: wwwHost }],
        destination: `${PRODUCTION_SITE_URL}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    const common = Object.entries(securityHeaders).map(([key, value]) => ({
      key,
      value,
    }));
    common.push({
      key: "Content-Security-Policy",
      value: contentSecurityPolicy,
    });

    // Never allow staging surfaces (preview deployments, local dev) to be indexed.
    const isNonProductionDeploy = process.env.CONTEXT
      ? process.env.CONTEXT !== "production"
      : !isProduction;
    if (isNonProductionDeploy) {
      common.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }

    return [
      {
        source: "/:path*",
        headers: common,
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/feedback/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/email-preferences/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      ...[
        "/icon-192.png",
        "/icon-512.png",
        "/icon-maskable-192.png",
        "/icon-maskable-512.png",
        "/icon.svg",
        "/favicon.ico",
        "/apple-icon.png",
        "/portrait.jpg",
        "/opengraph-image",
      ].map((source) => ({
        source,
        headers: [
          {
            // Long-lived caching for immutable public brand assets (icons,
            // portraits) reduces repeat requests and improves Core Web Vitals
            // without altering any visual behaviour.
            key: "Cache-Control",
            value: "public, max-age=604800",
          },
        ],
      })),
    ];
  },
};

export default nextConfig;
