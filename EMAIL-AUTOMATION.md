# VELTRIX inquiry email automation

## Required production configuration

1. Apply Prisma migrations with `npm run db:deploy` before deploying the new application build.
2. In Resend, verify the domain used by the email address inside `EMAIL_FROM`. The application preserves that address and always normalizes its display name to `VELTRIX`.
3. Configure the Resend webhook URL as `https://YOUR_DOMAIN/api/webhooks/resend`, subscribe to the supported `email.*` delivery events listed in `.env.example`, and copy its signing secret to `RESEND_WEBHOOK_SECRET`.
4. Add a long random `CRON_SECRET` in the production environment. Schedule an hourly POST/GET to `/api/cron/inquiry-reminders` with `Authorization: Bearer <CRON_SECRET>` (Netlify Scheduled Function or external cron). The endpoint fails closed without the matching token.
5. Set `EMAIL_REMINDERS_ENABLED=true` after the database, sender domain, webhook, and cron have been verified. Set it to `false` to globally pause scheduled processing without deleting queued events.

Schedule both cron endpoints on your host (hourly reminders, daily summary) using a trusted scheduler and `CRON_SECRET`.

## Delivery semantics

- Inquiry and estimate records are committed before any email is attempted.
- Each inquiry has one unique event for the acknowledgment, admin notification, three client reminders, and one admin pending reminder.
- Resend idempotency keys prevent duplicate sends during controlled retries.
- `Sent` means Resend accepted the API request. `Delivered` is assigned only after a verified Resend webhook.
- Client reminders stop when the lead leaves `NEW`, the administrator pauses them, or the client opts out. Automatic client reminders require recorded inquiry consent.
- Event timestamps are stored as UTC and rendered in the admin dashboard using Asia/Kolkata.

## Safe development testing

Resend may allow `onboarding@resend.dev` for limited development tests, subject to the account's current restrictions. Do not use it as a production sender or assume delivery to arbitrary recipients. Production delivery is not verified until the sending domain, API key, recipient policy, webhook, database migration, and scheduler have all been tested in the target environment.

