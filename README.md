# VELTRIX â€” Technology Company Platform

A production-oriented company, work, and lead platform for **Veltrix Technologies**, founded by Sanket Khule. The site presents services, concept work, pricing, and an interactive project estimator, backed by a PostgreSQL database and a private VELTRIX command dashboard.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, Prisma 7, Auth.js v5, and Resend.

## Features

- **Public site** â€” home, services (10 detail pages), concept projects (6 case studies), pricing, estimator, about, contact, privacy, and terms.
- **Project estimator** â€” live INR/USD scoping tool with add-ons, delivery options, and a saved estimate that can be submitted as a qualified lead.
- **Lead pipeline** â€” validated server endpoints, honeypot + timing checks, in-memory rate limiting, optional Resend email notifications, and a persisted estimate snapshot.
- **Feedback moderation** â€” pending-by-default client reviews, admin approval/feature controls, and approved-only public display.
- **Durable inquiry email flow** â€” branded acknowledgment/admin templates, idempotent reminder scheduling, delivery webhooks, retries, opt-out, and admin email history.
- **Admin dashboard** â€” credential login, lead statuses and notes, estimate review, CRUD for projects, services, and pricing packages, and site settings (availability, contact channels, social links).
- **Resilient content** â€” if the database is unavailable, public pages serve maintained static fallback content while admin actions surface a clear database warning.
- **SEO & sharing** â€” metadata templates, JSON-LD for services/projects/FAQ, sitemap, robots rules, and a static Open Graph image.
- **Accessibility & craft** â€” semantic landmarks, skip link, visible focus states, reduced-motion-friendly animation, dark/light theming, and responsive layouts.

All portfolio pieces are self-initiated **concept work** and are labelled as such. No client names, testimonials, or performance claims are invented.

## Requirements

- Node.js 20.9 or newer (developed on Node 24)
- PostgreSQL 14 or newer
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env
```

Create the database and configure `.env`:

```sql
CREATE DATABASE sk_digital_studio;
```

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sk_digital_studio?schema=public"
AUTH_SECRET="generate-with: npx auth secret"
SEED_ADMIN_NAME="Your Name"
SEED_ADMIN_EMAIL="you@example.com"
SEED_ADMIN_PASSWORD="a-long-password-at-least-12-chars"
```

Apply the schema and seed baseline content:

```bash
npm run db:migrate   # creates/applies migrations
npm run db:seed      # admin user + services/projects/pricing/settings
npm run dev
```

Open `http://localhost:3000`. The dashboard is at `http://localhost:3000/admin/login` using the `SEED_ADMIN_*` credentials. Change that password before deploying.

> The public site still renders without a database, so you can work on the UI before PostgreSQL is ready. Admin pages, lead capture, and login require a reachable database.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma and the app. |
| `AUTH_SECRET` | Yes | Auth.js JWT/session signing secret. |
| `AUTH_TRUST_HOST` | Production | Set to `true` behind a trusted proxy/hosted platform. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical site URL, no trailing slash. |
| `SEED_ADMIN_*` | Seed only | Bootstrap admin name, email, and password. |
| `RESEND_API_KEY` | Optional | Enables transactional email via Resend. |
| `EMAIL_FROM` / `ADMIN_NOTIFICATION_EMAIL` | With Resend | Sender and notification recipient. |
| `RESEND_WEBHOOK_SECRET` | For delivery tracking | Verifies Resend webhooks before marking email delivered. |
| `CRON_SECRET` | For reminders | Protects cron endpoints (Bearer token). |
| `EMAIL_REMINDERS_ENABLED` | Optional | Set `false` to globally pause scheduled processing. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional | Public email; hidden when blank. |
| `NEXT_PUBLIC_CONTACT_PHONE` | Optional | Public phone; hidden when blank. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Digits incl. country code; enables WhatsApp links. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional | Calendar/booking link. |
| `NEXT_PUBLIC_{GITHUB,LINKEDIN,X,INSTAGRAM}_URL` | Optional | Social profiles; hidden when blank. |
| `TELEGRAM_BOT_TOKEN` / `CHAT_ID` | Optional | Send a Telegram message to this chat for every new lead, contact, and estimate. Both must be set. |
| `RATE_LIMIT_MAX` | Optional | Requests per 10 minutes per IP (default `8`). |

Email is skipped safely when Resend variables are absent. Contact channels left blank are removed from the UI rather than rendered as placeholders.

### Telegram inquiries

Set both `TELEGRAM_BOT_TOKEN` (from [@BotFather](https://t.me/BotFather)) and `CHAT_ID` to receive a message whenever a contact, lead, or estimate form is submitted successfully. Add the bot to the destination group before using a group chat id. Notifications are best-effort: a failed or slow Telegram request is logged and never blocks or fails the form submission. If either variable is blank, no request is made.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server (webpack). |
| `npm run build` | Prisma generate + production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | ESLint (includes React Compiler checks). |
| `npm run typecheck` | TypeScript without emit. |
| `npm test` | Node test runner via `tsx` (pricing + validation). |
| `npm run test:watch` | Tests in watch mode. |
| `npm run db:migrate` | Create/apply a development migration. |
| `npm run db:deploy` | Apply committed migrations in production. |
| `npm run db:seed` | Seed admin, content, and settings. |
| `npm run db:studio` | Open Prisma Studio. |

## Architecture

```
app/
  (site)/            Public marketing site (shared shell + metadata)
  admin/             Auth-gated dashboard (server actions in actions.ts)
  api/               Auth, lead, and estimate route handlers
  sitemap.ts robots.ts opengraph-image.png
components/
  home/ services/ projects/ pricing/ contact/ legal/ site/ admin/
lib/
  content/           Static content + cached DB loaders (fallbacks)
  pricing.ts         Estimator rules and quote calculation
  validation.ts      Zod schemas for public forms and admin editors
  db.ts email.ts rate-limit.ts admin-auth.ts site.ts
prisma/
  schema.prisma migrations/ seed.ts
```

**Caching.** Public content loaders use `use cache`, `cacheLife`, and cache tags. Admin mutations call `updateTag(...)` + `revalidatePath(...)` so published changes invalidate the cached public views. Admin data is request-scoped and never cached.

**Auth.** Auth.js credentials with bcrypt hashes and JWT sessions. The protected layout and every server action call `requireAdmin()`. Login attempts are rate-limited and admin routes are excluded from indexing.

## Deployment

1. Provision PostgreSQL (Neon, Supabase, RDS, etc.) and set all required environment variables in the host.
2. Run `npm run db:deploy` against the production database.
3. Run `npm run db:seed` once to create the admin user and baseline content (or manage content entirely from the dashboard after creating the admin).
4. Deploy the app (Netlify/VPS). Set `NEXT_PUBLIC_SITE_URL` to the final domain and schedule `/api/cron/*` with `CRON_SECRET`.
5. Send a test inquiry and verify: dashboard lead appears, optional confirmation email arrives, estimator range matches the pricing tables, and `/sitemap.xml` / `/robots.txt` resolve.

## Security notes

- Never commit `.env` or real credentials. Rotate `AUTH_SECRET` and the seeded admin password for production.
- The in-memory rate limiter is per-instance; for multi-instance deployments use a shared store (for example Upstash Redis) or an edge WAF rule.
- Authorization is enforced at the data boundary: the protected admin layout and every admin page/server action re-check the session before reading or mutating data. Do not move those checks behind a client component.
- `npm audit` reports a high-severity advisory in the Prisma CLI's config parser (`effect`). It is development-tooling only and is not shipped in the runtime bundle; upgrade when Prisma publishes a patched release rather than downgrading to Prisma 6.
- Lead data contains personal contact details. Restrict database access, keep backups encrypted, and confirm your privacy policy matches your actual retention practices.

## Verification

Before shipping: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` must all pass. The build intentionally tolerates an unreachable database so the marketing site can deploy independently; verify admin and form flows against a real database as part of release QA.

