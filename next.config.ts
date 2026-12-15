import type { NextConfig } from "next";
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "./lib/security/headers";

const nodeEnvAtLoad = process.env.NODE_ENV;
const isProduction = nodeEnvAtLoad === "production";

const securityHeaders = buildSecurityHeaders({ production: isProduction });
const contentSecurityPolicy = buildContentSecurityPolicy({
  development: !isProduction,
  reportUri: process.env.CSP_REPORT_URI?.trim() || undefined,
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
  async headers() {
    const common = Object.entries(securityHeaders).map(([key, value]) => ({
      key,
      value,
    }));
    common.push({
      key: "Content-Security-Policy",
      value: contentSecurityPolicy,
    });

    // Never allow staging surfaces (Vercel preview deployments, local dev) to
    // be indexed. Production responses are untouched.
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
      common.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    } else if (!isProduction) {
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
      ...[
        "/icon-192.png",
        "/icon-512.png",
        "/icon-maskable-192.png",
        "/icon-maskable-512.png",
        "/icon.svg",
        "/favicon.ico",
        "/apple-icon.png",
        "/portrait.jpg",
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
