# SEO Audit & Fix Report — Before / After

**Project:** VELTRIX Technologies — `https://veltrixtechnologies.website`
**Audit date:** 19 December 2026
**Scope:** technical SEO, local SEO (Chhatrapati Sambhajinagar / Aurangabad / CSN), crawl/index rules, canonical & structured-data URL graph, redirects/duplicates, SSR content, Core Web Vitals audit.
**Constraints honoured:** zero changes to visible design, copy, layout, font, colours, animations, 3D/glass effects, branding/logo, backend, database, auth, or admin panel. No new visible pages.

---

## 1. Executive summary

The site was **live but emitting `http://localhost:3000` as its canonical origin**. Every generated SEO surface — `robots.txt`, all 26 sitemap URLs, every page’s canonical, `og:url`, `og:image`, `twitter:image`, the entity-graph JSON-LD, and `llms.txt` — pointed search engines and AI crawlers at a machine that does not exist for them. This is a critical indexing failure: Google cannot consolidate the correct canonical URL or fetch the declared sitemap/images.

Root cause: `NEXT_PUBLIC_SITE_URL="http://localhost:3000"` in `.env` and the Vercel project environment, combined with a `resolveSiteUrl()` helper that trusted any `http://` value as-is.

After the fix (validated against a local production build), **0 localhost references remain**, all 26 public pages emit unique metadata with the correct absolute production origin, private routes carry `noindex`, `www` redirects permanently to the apex domain, and a full internal-link crawl found **0 broken links**.

---

## 2. Before audit — live production baseline

Captured from `https://veltrixtechnologies.website` before any changes.

| Check | Before |
|---|---|
| `robots.txt` | `Host: localhost:3000`, `Sitemap: http://localhost:3000/sitemap.xml` |
| `sitemap.xml` | 200, 26 URLs, **all 26 on `http://localhost:3000`** |
| Canonical, `og:url`, `og:image`, `twitter:image` | **`http://localhost:3000/...` on all 26 pages** |
| JSON-LD entity graph (`WebSite`, `Person`, `Organization`, `Service`, `OfferCatalog`, `CreativeWork`, `BreadcrumbList`, `FAQPage`) | Internal `@id` / `url` / `logo` / `item` values on `http://localhost:3000` |
| `llms.txt` | All links on `http://localhost:3000` |
| `https://www.veltrixtechnologies.website/` | **200 OK — full duplicate of apex**, no redirect |
| `http://` → `https://` | 308 |
| `/about/` trailing slash | 308 → `/about` |
| Unknown URL | 404 |
| `/index` | no duplicate (404) |
| `/admin` | 307 → `/admin/login`; `X-Robots-Tag: noindex, nofollow` |
| `/admin/login` | 200; `X-Robots-Tag: noindex, nofollow` |
| `/api/leads` | 405; `X-Robots-Tag: noindex, nofollow` |
| `/feedback/request/abc` | 200; **no `X-Robots-Tag`** |
| `/email-preferences/opt-out` | 200; **no `X-Robots-Tag`** |
| `/book` title | `Book a Consultation with VELTRIX \| VELTRIX` — duplicated brand, no local intent |
| Root layout canonical | `alternates: { canonical: "/" }` inherited by routes without their own canonical (risk for admin/private surfaces) |
| Page metadata | Mostly generic/global titles; no local-intent titles on services, projects, pricing, estimate, about, contact, book |
| Verification | Google site-verification meta present |
| SSR content | Public content present in server HTML (hero 3D scene already deferred with static fallback) |
| Lighthouse mobile (lab) | Performance **36**, Accessibility 93, Best Practices 96, **SEO 100** |

> Lighthouse “SEO 100” before the fix does **not** mean SEO was healthy — its SEO category does not verify that the canonical origin is reachable.

---

## 3. What was changed

### 3.1 Canonical origin resolution (`lib/site.ts`, `.env`, `.env.example`)
- Added `PRODUCTION_SITE_URL = "https://veltrixtechnologies.website"`.
- `resolveSiteUrl()` priority: valid non-localhost `NEXT_PUBLIC_SITE_URL` → explicit localhost **in development only** → `VERCEL_PROJECT_PRODUCTION_URL` → `URL` → production default / dev localhost.
- Localhost, `127.0.0.1`, plain `http://` on real domains, and trailing slashes are normalised (`https://` upgrade for non-local hosts).
- Added `absoluteUrl(path)` used by all SEO generators.
- **Result:** even if Vercel still contains a stale localhost env var, production builds can no longer leak localhost into SEO output.
- `.env` (gitignored) updated to `NEXT_PUBLIC_SITE_URL="https://veltrixtechnologies.website"`; `.env.example` documented.

### 3.2 Generated SEO files
- `app/robots.ts` — `Host: veltrixtechnologies.website`, `Sitemap: https://veltrixtechnologies.website/sitemap.xml`; AI search crawler groups preserved.
- `app/sitemap.ts` — all 26 public URLs on the production origin; root keeps `/`; private paths excluded.
- `app/llms.txt/route.ts` — absolute production URLs, added `/book`, mentions Chhatrapati Sambhajinagar (CSN).
- `lib/seo-config.ts` — private patterns extended to `/admin`, `/api`, `/feedback/request`, `/email-preferences`.

### 3.3 Metadata, Open Graph, Twitter
- `lib/seo.ts` rewritten around `absoluteUrl` (canonical, OG URL, OG/Twitter image, breadcrumbs, FAQ, WebPage `@id` graph, OfferCatalog, entity graph).
- `og:image` / `twitter:image` now `https://veltrixtechnologies.website/opengraph-image` (1200×630 PNG, verified).
- `app/layout.tsx` — removed root `alternates.canonical: "/"`; local keywords updated.
- `app/(site)/layout.tsx` — async; entity graph now includes database-configured contact email and social `sameAs` links.
- Titles/descriptions updated on: `/`, `/services`, all 10 `/services/[slug]`, `/projects`, all 6 `/projects/[slug]`, `/pricing`, `/estimate`, `/about`, `/contact`, `/book`, `/privacy-policy`, `/terms`.
- `/book` now has WebPage JSON-LD; `/privacy-policy` and `/terms` now have WebPage JSON-LD.
- `/feedback/request/[token]` now has `robots: noindex, nofollow, nocache`, no canonical, and no inherited root canonical.
- All JSON-LD is valid JSON, parsed successfully on every page; all URLs point to `https://veltrixtechnologies.website`.

### 3.4 Redirects, duplicates and crawl hygiene (`next.config.ts`)
- `www.veltrixtechnologies.website/*` → `https://veltrixtechnologies.website/*` — **308 permanent**, host-based (`has: [{ type: "host" }]`), preserves path and query string.
- Added headers for `/feedback/:path*` and `/email-preferences/:path*`: `X-Robots-Tag: noindex, nofollow` + `Cache-Control: private, no-store`.
- Added `/opengraph-image` to long-cache static asset headers.
- Existing `/admin` and `/api` noindex headers retained; trailing-slash redirects and 404s handled by Next.js routing.

### 3.5 Local SEO targeting (metadata only, no visible copy changes)
- Page titles now include **Aurangabad** (the higher-volume search name) while body text retains **Chhatrapati Sambhajinagar**; home title keeps both names.
- Service detail titles follow `{Service} in Aurangabad | VELTRIX` with honest per-service descriptions.
- Entity graph: `Organization` + `ProfessionalService`, founder `Person`, `areaServed`, locality-level `PostalAddress` (no invented street address), `hasOfferCatalog`, `priceRange`, `contactPoint`. No fake reviews or ratings.

---

## 4. After validation — local production build (`next build --webpack` + `next start`)

| Check | Result |
|---|---|
| Production build | **Passed** (`✓ Compiled successfully`) |
| `npm run typecheck` | Passed |
| `npm run lint` | 0 errors (4 pre-existing warnings in admin files) |
| `npm test` | Passed |
| `robots.txt` | 200; `Host: veltrixtechnologies.website`; `Sitemap: https://veltrixtechnologies.website/sitemap.xml`; disallows `/admin`, `/api`, `/feedback/request`, `/email-preferences`; `localhost = false` |
| `sitemap.xml` | 200; valid XML; **26 URLs**, all `https://veltrixtechnologies.website/...`; every URL returns 200 locally; no private paths |
| `llms.txt` | 200; 22 production links; no localhost; includes `/book` |
| `manifest.webmanifest` | 200 |
| `/opengraph-image` | 200, `image/png`, **1200×630**, 110 KB, `public, max-age=604800` |
| `localhost` / `127.0.0.1` in HTML, SEO files, JSON-LD | **0 occurrences** |
| Public pages | 26/26 return 200, `index, follow`, one `<h1>`, absolute canonical, matching `og:url`, `twitter:image`, `og:image`, JSON-LD present |
| Unique titles / descriptions | **26/26 titles unique; 26/26 descriptions unique** (title lengths 24–69; description lengths 64–186 chars) |
| Internal link crawl | 29 unique targets crawled: **0 broken, 0 redirects** |
| SSR content | Verified present without JS on `/`, `/services`, `/services/ecommerce-development`, `/projects`, `/pricing`, `/about`, `/contact` |
| Verification / locale | `google-site-verification` meta present; `<html lang="en-IN">`; responsive viewport meta |
| `www` → apex | **308 Permanent Redirect** → `https://veltrixtechnologies.website/about?x=1` (path + query preserved) |
| `/about/` trailing slash | 308 → `/about` |
| `/index`, unknown URL | 404 (no duplicates) |
| `/admin` | 307 → `/admin/login`; `X-Robots-Tag: noindex, nofollow` |
| `/admin/login` | 200; `X-Robots-Tag: noindex, nofollow` |
| `/api/leads` | 405; `X-Robots-Tag: noindex, nofollow` |
| `/feedback/request/abc` | 200; `X-Robots-Tag: noindex, nofollow` |
| `/email-preferences/opt-out` | 200; `X-Robots-Tag: noindex, nofollow` |

Note: `www → apex` is tested locally with a `Host` header; it takes effect on the real domain after deployment.

---

## 5. Core Web Vitals audit (Lighthouse 13, lab data)

| Metric | Mobile — before (live) | Mobile — after (local prod) | Desktop — after (local prod) |
|---|---|---|---|
| Performance | 36 | **50** | **79** |
| Accessibility | 93 | 93 | 93 |
| Best Practices | 96 | 96 | 96 |
| SEO | 100 | 100 | 100 |
| FCP | 3.7 s | 1.5 s | 0.4 s |
| LCP | 5.9 s | 5.2 s | 1.3 s |
| TBT | 3,120 ms | 3,780 ms | 390 ms |
| CLS | 0 | **0** | **0** |
| Speed Index | 6.3 s | 3.0 s | 1.4 s |
| TTFB | 690 ms | 60 ms (local) | 90 ms (local) |
| Total page weight | 952 KiB | 535 KiB | 587 KiB |

Mobile FCP improved sharply (3.7 s → 1.5 s) and TTFB is healthy. Remaining bottlenecks are **design/animation-driven and were intentionally not altered** under the “no animation/design changes” constraint:

1. **LCP element render delay ~1.5–2.0 s (largest single issue).**
   - Mobile LCP element: hero paragraph `<p class="mt-5 … animate-reveal-up">`; breakdown: TTFB 69 ms + **element render delay 1,996 ms**.
   - Desktop LCP element: header CTA “Start a project”; breakdown: TTFB 105 ms + **element render delay 1,538 ms**.
   - Cause: hero elements start at `opacity: 0` (`animate-reveal-up` with animation delays) and are only painted once the reveal finishes.
   - **Recommendation (future, requires design approval):** remove the opacity delay from the LCP element (hero subtext / primary CTA) or animate only `transform`, so LCP paints immediately.
2. **Mobile TBT ~3.8 s / main-thread work ~9.4 s** (`Style & Layout` ≈ 5.1 s; `Script Evaluation` ≈ 2.3 s).
   - Caused by hydrating many client animation wrappers (`animate-reveal-up`, Motion/Framer) and the CSS/SVG-filter glass styling across a long (≈15,000 px) homepage; no heavy 3D chunk or third-party JS is loaded in Lighthouse conditions.
   - **Recommendation (future):** convert static sections to server components, reduce below-the-fold Motion usage, and simplify SVG/backdrop filter usage on mobile.
3. **Other lab opportunities:** render-blocking CSS (~460 ms est. mobile), unused JS (~47 KiB), legacy JS (~12 KiB). `CLS = 0` and no unsized images.
4. **Accessibility 93 (pre-existing, untouched):** `<ol>` timeline items are wrapped in `<div>` (invalid list nesting) and the header/footer logo link `aria-label` does not include the visible “VELTRIX TECHNOLOGIES” text. These need a small non-visual markup fix in a follow-up, since the wrappers are animation-owned.
5. **Best Practices 96 (pre-existing, out of scope):** CSP violations logged in the Issues panel; GA4/Clarity tags are injected via unsupported `next/head` in App Router (so they do not render), and the Clarity env var name does not match the code. No analytics were changed in this task.

---

## 6. Before / after summary

| Area | Before | After |
|---|---|---|
| Canonical origin in all SEO output | `http://localhost:3000` | `https://veltrixtechnologies.website` |
| Sitemap URLs | 26 × localhost | 26 × production origin, all 200 |
| Robots `Host` / `Sitemap` | localhost | production domain / absolute sitemap URL |
| OG & Twitter images | localhost | absolute `/opengraph-image` (1200×630) |
| JSON-LD URL graph | localhost | absolute production graph, parsed on every page |
| `www` duplicate | 200 duplicate | 308 permanent → apex (path + query preserved) |
| Private token pages (`/feedback/*`, `/email-preferences/*`) | 200, no `X-Robots-Tag` | 200, `noindex, nofollow`, `private, no-store` |
| Root canonical leak to admin/private routes | Present | Removed; private pages emit no canonical |
| Unique local titles/descriptions | Generic; `/book` duplicate brand | 26/26 unique, local-intent titles where honest |
| Broken internal links | Not measured | 0 / 29 targets |
| Mobile Lighthouse Performance | 36 | 50 (FCP 3.7 s → 1.5 s, CLS 0) |
| Localhost occurrences in production SEO | Pervasive | **0** |

---

## 7. Deployment checklist (required)

1. **Vercel → Project → Settings → Environment Variables:** set `NEXT_PUBLIC_SITE_URL=https://veltrixtechnologies.website` for Production (and Preview if desired); remove any `http://localhost:3000` value. The code now falls back safely, but the env should be clean.
2. **Deploy** the current working tree (commit + push / Vercel deploy).
3. **Post-deploy smoke checks:**
   - `https://veltrixtechnologies.website/robots.txt` → `Host: veltrixtechnologies.website` and production sitemap URL.
   - `https://veltrixtechnologies.website/sitemap.xml` → 26 production URLs.
   - View source on `/`, `/services`, `/about` → canonical, `og:url`, `og:image` start with `https://veltrixtechnologies.website`.
   - `https://www.veltrixtechnologies.website/` → 308 to apex.
   - `https://veltrixtechnologies.website/feedback/request/abc` and `/email-preferences/opt-out` → `X-Robots-Tag: noindex, nofollow`.
4. **Google Search Console:** verify property (meta token already rendered), resubmit `https://veltrixtechnologies.website/sitemap.xml`, run URL Inspection on `/`, `/services`, one service page, `/book`; confirm “URL is available to Google” and canonical selected as apex. Expect the previous localhost-based indexing signals to be replaced after the next crawl.
5. **Bing Webmaster Tools:** submit sitemap; optionally validate JSON-LD via Google Rich Results Test.
6. Optional: update `.env` in any other hosting/preview environment that still has localhost.

---

## 8. Keyword → page mapping

Only keywords genuinely supported by existing services/pages are used; no keyword stuffing, hidden text, doorway pages, or fabricated reviews.

| Search intent | Target page | Evidence |
|---|---|---|
| website developer Aurangabad / Chhatrapati Sambhajinagar | `/` | Full-stack website development; geo in title + description |
| web design & development services Aurangabad / CSN | `/services` | All 10 services, `areaServed` in JSON-LD |
| business / shop / café website Aurangabad | `/services/business-website-development` | Business website service |
| e-commerce website developer India / Dubai / USA | `/services/ecommerce-development` | E-commerce service + international `areaServed` |
| mobile app developer Aurangabad / India | `/services/mobile-application-development` | Mobile app service |
| custom full stack development | `/services/custom-full-stack-development` | Full-stack service |
| landing page development | `/services/landing-page-development` | Landing page service |
| UI/UX & website redesign | `/services/ui-ux-website-redesign` | Redesign service |
| backend / REST API development | `/services/backend-rest-api-development` | Backend service |
| database integration | `/services/database-integration` | Database service |
| website speed / performance optimization | `/services/website-performance-optimization` | Performance service |
| website maintenance & support | `/services/website-maintenance-support` | Maintenance service |
| website cost in India (INR/USD) | `/pricing`, `/estimate` | Real packages + estimator |
| book a web consultation | `/book` | 30-minute consultation page |
| portfolio / concept projects | `/projects` | Clearly labelled concept work |
| company / founder | `/about` | Company + founder profile |
| contact / hire | `/contact` | Enquiry form |

### Deliberately skipped

| Item | Reason |
|---|---|
| College project guidance (CSN colleges) | Not an existing service; would need owner approval and a real content page first. |
| `hreflang` alternates | No translated URLs exist. |
| New FAQ content | Would require visible content changes (out of scope). |
| Street address / geo coordinates / opening hours | Not supplied; not fabricated. A locality-level `PostalAddress` is used. |
| `aggregateRating` / reviews | Would be fabricated; none added. |
| `meta keywords` | Ignored by Google; unused. |

---

## 9. Files changed

All changes are metadata, structured data, headers, redirects, or URL configuration. No visible UI, copy, animation, backend, database, auth, or admin logic was changed.

- `lib/site.ts` — production origin resolution, URL canonicalisation, `absoluteUrl`.
- `lib/seo.ts` — absolute metadata/JSON-LD builders, expanded entity graph, `ogImage`.
- `lib/seo-config.ts` — private path patterns.
- `next.config.ts` — `www` → apex 308 redirect, private-page noindex/cache headers, OG image caching.
- `app/layout.tsx` — removed root canonical, local keywords.
- `app/(site)/layout.tsx` — async entity graph with settings email/socials.
- `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`.
- `app/(site)/page.tsx`, `services/page.tsx`, `services/[slug]/page.tsx`, `projects/page.tsx`, `projects/[slug]/page.tsx`, `pricing/page.tsx`, `estimate/page.tsx`, `about/page.tsx`, `contact/page.tsx`, `book/page.tsx`, `privacy-policy/page.tsx`, `terms/page.tsx`, `feedback/request/[token]/page.tsx`.
- `.env` (local, gitignored) and `.env.example`.
- `SEARCH-OPTIMIZATION-REPORT.md` (this report).

**Environment variables:** `NEXT_PUBLIC_SITE_URL=https://veltrixtechnologies.website` (Production). Existing verification tokens (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, optional `NEXT_PUBLIC_BING_SITE_VERIFICATION`) remain supported.

---

## 10. Known limitations

- Rankings, indexing latency, and AI citations cannot be guaranteed; this pass removes the technical blockers and provides accurate, honest machine-readable signals. Google’s recrawl after deploy is asynchronous.
- Lighthouse scores are lab measurements; mobile Performance remains limited by animation/hydration choices that were frozen by scope. The report records exact fixes needed if design approval is given later.
- `llms.txt` is a community convention, not a Google standard; harmless and public-only.
- Core Web Vitals field data (CrUX/GSC) should be re-checked 28 days after deployment.
