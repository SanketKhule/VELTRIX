# VELTRIX transactional email automation

## Required production configuration


1. Apply Prisma migrations with `npm run db:deploy` before deploying the new application build.
2. In Resend, verify the domain used by the email address inside `EMAIL_FROM`. The application preserves that address and always normalizes its display name to `VELTRIX`.
3. Configure the Resend webhook URL as `https://YOUR_DOMAIN/api/webhooks/resend`, subscribe to the supported `email.*` delivery events listed in `.env.example`, and copy its signing secret to `RESEND_WEBHOOK_SECRET`.
4. Add a long random `CRON_SECRET` in the production environment. Schedule an hourly POST/GET to `/api/cron/inquiry-reminders` with `Authorization: Bearer <CRON_SECRET>` (Netlify Scheduled Function or external cron). The endpoint fails closed without the matching token.
5. Set `EMAIL_REMINDERS_ENABLED=true` after the database, sender domain, webhook, and cron have been verified. Set it to `false` to globally pause scheduled processing without deleting queued events.

6. Set `PAYMENT_REMINDERS_ENABLED=true` to email clients before due dates and after overdue dates. Schedule `GET /api/cron/payment-reminders` with `Authorization: Bearer <CRON_SECRET>`. Tune `PAYMENT_REMINDER_DAYS` and `PAYMENT_OVERDUE_REMINDER_DAYS`.
7. Set `FEEDBACK_REQUESTS_ENABLED=true` to email signed invite links for delivered, completed engagements. Schedule `GET /api/cron/feedback-requests` with the same `CRON_SECRET` header. `AUTH_SECRET` signs the one-time links.
8. Optional but recommended: set the three `QSTASH_*` values to durably retry payment and feedback deliveries. QStash calls `/api/qstash/payment-reminder` and `/api/qstash/feedback-request`; their signatures are verified before processing.
9. Optional: set the five `GOOGLE_*` values to enable `/book`. The OAuth refresh token must grant `https://www.googleapis.com/auth/calendar.events`. Successful bookings create a Calendar event with Google Meet conference data and email the client a confirmation.

Schedule these cron endpoints on your host with a trusted scheduler and `CRON_SECRET`:

- `GET /api/cron/inquiry-reminders` — hourly inquiry follow-ups.
- `GET /api/cron/daily-summary` — daily admin digest.
- `GET /api/cron/payment-reminders` — due-soon and overdue payment reminders.
- `GET /api/cron/feedback-requests` — post-delivery feedback invitations.

All four endpoints fail closed when `CRON_SECRET` is missing or the bearer token does not match.

## Delivery semantics


- Inquiry and estimate records are committed before any email is attempted.
- Each inquiry has one unique event for the acknowledgment, admin notification, three client reminders, and one admin pending reminder.
- Resend idempotency keys prevent duplicate sends during controlled retries.
- `Sent` means Resend accepted the API request. `Delivered` is assigned only after a verified Resend webhook.
- Client reminders stop when the lead leaves `NEW`, the administrator pauses them, or the client opts out. Automatic client reminders require recorded inquiry consent.
- Event timestamps are stored as UTC and rendered in the admin dashboard using Asia/Kolkata.
- Payment reminders are one due-soon and one overdue email per payment, with idempotent rescheduling and up to three retry attempts.
- Feedback invitations use HMAC-signed, single-use links tied to a specific feedback request; email addresses are not exposed in the URL.
- Meeting confirmations are sent with a stable idempotency key derived from the stored meeting id.
- QStash publication is optional. When disabled, cron processing still sends due items directly.

## Safe development testing


Resend may allow `onboarding@resend.dev` for limited development tests, subject to the account's current restrictions. Do not use it as a production sender or assume delivery to arbitrary recipients. Production delivery is not verified until the sending domain, API key, recipient policy, webhook, database migration, and scheduler have all been tested in the target environment.

