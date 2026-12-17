# VELTRIX Security

This document records the security controls implemented in this repository,
the findings from the hardening pass, deployment requirements, and operating
procedures. It is a living document: update it whenever authentication,
authorization, data handling, or infrastructure changes.

> No application is "hacker-proof". These controls reduce risk and satisfy the
> intent of OWASP Top 10:2025 and OWASP ASVS 5.0 for this codebase. They are not
> a substitute for independent penetration testing or a formal compliance audit.

---

## 1. Architecture Summary

- Next.js 16 App Router, React 19, TypeScript, Prisma 7, PostgreSQL.
- Single-role administration (`ADMIN`) with Auth.js v5 JWT sessions.
- Server-side rendered public site with static/PPR caching.
- Server actions and two public JSON endpoints (`/api/leads`, `/api/estimate`).
- No file uploads, no public registration, no user-generated rich content.
- Admin surface: `/admin/*`; authentication: `/admin/login`.

Trust boundaries:

1. Browser to Next.js (public forms and admin UI).
2. Next.js to PostgreSQL (Prisma).
3. Next.js to Resend (email) and Upstash (rate limits).
4. Administrator browser to deployed environment (credentials, second factor).

---

## 2. Implemented Controls

### Authentication

- Passwords hashed with bcrypt, cost 12. Existing weaker hashes are upgraded on
  successful sign-in.
- Login always returns the same generic failure and performs a dummy bcrypt
  comparison for unknown accounts to reduce user enumeration and timing leaks.
- Failed sign-ins are throttled per account (5 attempts / 15 minutes) and per IP
  (20 attempts / 15 minutes). A broader IP cap (30 attempts / 15 minutes) limits
  malformed login floods.
- Successful sign-in clears the failure counters for that account and IP.
- TOTP two-factor authentication (`otpauth`, SHA-1 / 6 digits / 30 s window Â±1)
  with single-use recovery codes. Recovery codes are stored only as SHA-256
  hashes. The TOTP secret is encrypted at rest with AES-256-GCM using a key
  derived from `AUTH_SECRET`.
- JWT sessions expire after 8 hours; the signing secret is `AUTH_SECRET`.
- Password policy: 12â€“200 characters, blocklists for common passwords,
  sequences, repeated characters, and name/email reuse (case/punctuation
  normalised).
- Password reset: 32-byte single-use tokens stored only as SHA-256 hashes,
  expire after 30 minutes, delivered by email, and rate limited (3 per email /
  hour, 10 per IP / hour). Requests always answer generically. A successful
  reset revokes all sessions and remaining reset links.
- Password change requires the current password, applies the same policy, and
  revokes all sessions.

### Authorization and destructive actions

- `proxy.ts` rejects unauthenticated `/admin/*` requests with a 307 to the login
  page before rendering (fast gate based on the Auth.js session cookie).
- `requireAdmin()` re-checks the database on every admin render: the user must
  still exist, still have role `ADMIN`, and the JWT `sessionVersion` must match
  the database. A forged cookie therefore cannot reach data or actions.
- Deleting projects, services, or pricing packages requires a recent
  reauthentication (password + second factor when enabled) recorded in an
  HMAC-signed, `HttpOnly`, `SameSite=Strict`, admin-scoped cookie valid for
  15 minutes.
- MFA disable, recovery-code rotation, password change, and "sign out all
  devices" also require recent reauthentication and are rate limited.
- "Sign out all devices" increments `sessionVersion`, invalidating every
  previously issued JWT immediately.

### Public endpoints

- Same-host `Origin` check, `application/json` content-type requirement, and a
  32 KiB body cap.
- Per-IP limits: 60 requests / minute on each public endpoint, plus 5 accepted
  submissions / 10 minutes for contact and 7 / 10 minutes for estimates.
- Honeypot field and minimum completion-time check.
- Server-side re-computation of estimator pricing; client totals are ignored.
- Duplicate inquiry detection over a 10-minute window.
- Responses are `Cache-Control: no-store`; validation errors are field-level and
  do not leak internals.

### Admin actions and audit trail

- Every admin mutation (create/update/delete, status/notes, settings) writes an
  `AuditLog` row with actor, IP, user agent, and sanitized metadata.
- Authentication events (success, failure, throttle, MFA, recovery-code use,
  password reset/change, reauth, logout-all), rate limiting, suspicious
  requests, and duplicate inquiries are audited.
- Audit metadata redacts keys matching password/secret/token/code/cookie/hash and
  is size-limited. Audit writes never break the request.
- The 25 most recent events are visible at `/admin/security`.

### Transport and headers

- `next.config.ts` sends on every route:
  `Content-Security-Policy`, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy`, restrictive `Permissions-Policy`,
  `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`,
  `X-DNS-Prefetch-Control`, `X-Permitted-Cross-Domain-Policies`, and HSTS in
  production.
- CSP: `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`,
  `form-action 'self'`, `frame-ancestors 'none'`,
  `upgrade-insecure-requests` in production.
- `/admin/*` responses are `private, no-store` with `X-Robots-Tag: noindex`.
- `/api/*` responses are `no-store`.
- `poweredByHeader` disabled; admin metadata is `noindex, nofollow`.

### Configuration and dependencies

- Zod-validated environment schema. Production startup refuses to run when
  `DATABASE_URL`, `AUTH_SECRET` (32+ characters), or Upstash pairing is invalid.
- Optional CSP report endpoint via `CSP_REPORT_URI`.
- npm `overrides` pin `effect@3.22.6`, fixing GHSA-7589-6fvf-x4pw (ReDoS) pulled
  transitively through Prisma tooling. `npm audit` reports zero vulnerabilities
  after the override.
- `.env*` is ignored except `.env.example`.

---

## 3. Findings and Remediation Status

Severity reflects exploitability and impact in the pre-hardening state.
"Fixed" means implemented and verified by typecheck, lint, tests, and build.

| ID | Severity | Finding | Status |
|----|----------|---------|--------|
| H-01 | High | Admin access relied on a single password; no MFA, no recovery code path. | Fixed â€” TOTP + hashed recovery codes + reauth. |
| H-02 | High | Password changes or suspected compromise could not revoke issued JWTs. | Fixed â€” DB-backed `sessionVersion` checked on every admin request. |
| H-03 | High | No password reset flow; password loss required manual database changes. | Fixed â€” hashed single-use tokens, email delivery, throttling. |
| H-04 | High | Authentication and public endpoints had no reliable distributed rate limiting. | Fixed â€” Upstash REST limiter with per-IP/account windows; memory fallback. |
| H-05 | High | No bot mitigation beyond honeypot/timing; forms could be scripted at scale. | Mitigated â€” honeypot, minimum completion time, origin checks, and rate limits. |
| H-06 | High | Transitive `effect` dependency vulnerable to ReDoS (GHSA-7589-6fvf-x4pw). | Fixed â€” npm override to 3.22.6; audit clean. |
| M-01 | Medium | No audit trail for authentication or administrative changes. | Fixed â€” `AuditLog` + `/admin/security` viewer. |
| M-02 | Medium | Missing CSP and several hardening headers. | Fixed â€” enforced baseline CSP and headers. |
| M-03 | Medium | Destructive admin actions had only a client-side confirm. | Fixed â€” recent reauthentication required. |
| M-04 | Medium | Login revealed account existence through timing and error differences. | Fixed â€” dummy bcrypt compare and identical failure response. |
| M-05 | Medium | Public APIs accepted arbitrary content types and unbounded bodies. | Fixed â€” JSON-only, 32 KiB cap, origin check. |
| M-06 | Medium | No duplicate-submission control; repeat posts created duplicate leads and emails. | Fixed â€” 10-minute duplicate window. |
| M-07 | Medium | Password reset emails could leak tokens via a forged Host header if the URL were derived from the request. | Fixed - links derive from configured `NEXT_PUBLIC_SITE_URL` / deployment URL only; missing configuration disables delivery. |
| M-08 | Medium | Admin and API responses lacked explicit no-store policy. | Fixed â€” headers plus no-store JSON helpers. |
| L-01 | Low | Missing environment validation could start production with weak/missing secrets. | Fixed â€” `assertRuntimeEnv()`. |
| L-02 | Low | Event metadata could accidentally retain passwords/tokens. | Fixed â€” key-based redaction and length limits. |
| R-01 | Residual | CSP uses `script-src 'unsafe-inline'` because the app relies on static/PPR rendering and has no nonce pipeline. | Accepted and documented; strict-dynamic nonces require abandoning static rendering or a larger refactor. |
| R-02 | Residual | Rate limiting falls back to per-instance memory if Upstash is absent or unreachable. | Accepted; production checklist requires Upstash. Fallback is fail-open for availability. |
| R-04 | Residual | Admin dashboard renders a shell using the JWT if the database is unreachable (all data and actions fail). | Accepted for availability; documented trade-off. |
| R-05 | Residual | Audit logs grow without automatic retention limits. | Operational task: schedule export/retention. |
| R-06 | Residual | JWT sessions remain valid until expiry unless revoked via `sessionVersion`. | Mitigated by 8-hour lifetime and revocation controls. |
| R-07 | Residual | No independent penetration test or WAF/DDoS service is part of the repo. | Recommend external test and edge WAF/rate limits. |
| R-08 | Residual | `trustHost` and forwarding headers trust the hosting proxy. If a proxy forwards attacker-controlled `Host`/`X-Forwarded-For`, canonical-host and IP-based controls weaken. | Edge must enforce the canonical host and overwrite forwarding headers. |

---

## 4. Deployment Checklist

Complete every item before exposing the admin dashboard to the internet.

### Configuration

- [ ] `DATABASE_URL` points at the production database with TLS
  (`sslmode=verify-full` recommended).
- [ ] `AUTH_SECRET` is at least 32 random characters (`openssl rand -base64 48`).
- [ ] `NEXT_PUBLIC_SITE_URL` is the canonical HTTPS origin (required for reset
  links; otherwise the platform deployment URL is used when available).
- [ ] `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` configured and
  domain verified in Resend.
- [ ] `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` configured (both).
- [ ] `RATE_LIMIT_MAX` left at `5` unless there is a measured reason to change it.
- [ ] No secrets in the repository; `.env.example` contains placeholders only.

### Database

- [ ] Apply committed migrations with `npm run db:deploy`. Never use
  `prisma migrate dev` or `db push` in production.
- [ ] Backups/PITR enabled and a restore has been tested.
- [ ] Seed the admin once with a unique 12+ character password, then remove
  `SEED_ADMIN_*` from the runtime environment (seed reruns would overwrite the
  password hash).

### Account hardening

- [ ] Sign in at `/admin/login`, open `/admin/security`, and enable TOTP.
- [ ] Store the 10 recovery codes offline (password manager or printed safe).
- [ ] Confirm a fresh sign-in requires the authenticator code.
- [ ] Confirm reauthentication unlocks deletes and "sign out all devices".
- [ ] At the edge/proxy, overwrite client-supplied forwarding headers
  (`X-Forwarded-For`, `X-Real-IP`) rather than appending to them; otherwise
  per-IP limits can be spoofed. Trusted forwarding headers take
  precedence here.
- [ ] Enforce the canonical host at the edge; `trustHost` is enabled for
  platform compatibility.
- [ ] Restrict `/admin` at the edge (IP allowlist, VPN, or SSO proxy) in
  addition to application controls.

### Verification

- [ ] `curl -I https://your-domain` shows CSP, HSTS, nosniff, DENY, and
  referrer/permissions policies.
- [ ] `/admin` redirects to `/admin/login` when signed out; admin pages send
  `Cache-Control: private, no-store`.
- [ ] 6+ failed logins trigger a block; a valid login clears the counters.
- [ ] Contact/estimator forms: honeypot and timing checks apply, 429 after the
  configured window, 413 for large bodies, 415 for non-JSON.
- [ ] Reset request always shows the generic message; the emailed link works
  once, expires, and revokes sessions after use.
- [ ] Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`,
  and `npm audit` in CI.

---

## 5. Incident Response Runbook

1. **Confirm and scope.** Preserve `AuditLog` rows and hosting logs. Identify
   accounts, IPs, endpoints, and time range. Do not delete evidence.
2. **Contain.**
   - Revoke all sessions: increment `sessionVersion` for the affected user(s)
     or all users (`UPDATE "User" SET "sessionVersion" = "sessionVersion" + 1;`).
   - Disable a compromised account (`UPDATE "User" SET role = ...` is not enough
     with a single role; remove/rotate its password and MFA, or delete it after
     backup). Rotate credentials used by the application.
   - Block offending IPs/ASNs at the edge if abusive.
3. **Rotate secrets.** In order: admin password, `AUTH_SECRET`, database
   credentials, Resend API key, and Upstash token. Rotating
   `AUTH_SECRET` invalidates sessions and makes existing TOTP secrets
   undecryptable; users can still sign in with a recovery code, then must
   re-enroll the authenticator. Rotate during a maintenance window.
4. **Eradicate.** Patch the vector, review server actions and API logs for
   injected data, check for unauthorized content changes or outbound email.
5. **Recover.** Restore from a known-good backup if data integrity is uncertain.
   After restore, bump `sessionVersion` for all users and rotate `AUTH_SECRET`
   so tokens issued before the incident cannot be replayed.
6. **Notify.** Follow applicable privacy/contractual obligations. Provide facts,
   scope, and remediation; avoid speculation.
7. **Post-mortem.** Record timeline, root cause, detection gaps, and follow-up
   actions. Add new audit events or alerts where detection was late.

Escalation triggers worth alerting on:

- `LOGIN_FAILED`, `LOGIN_BLOCKED`, `REAUTH_FAILED` spikes.
- `LOGIN_RECOVERY_CODE_USED` or `PASSWORD_RESET_COMPLETED` events.
- `MFA_DISABLED`, `LOGOUT_ALL_DEVICES`, `PASSWORD_CHANGED`.
- `RATE_LIMITED` and `SUSPICIOUS_REQUEST` spikes.
- `ADMIN_ACTION` with `result=failure` or unexpected target IDs.

---

## 6. Backup and Recovery

- Use the database provider's point-in-time recovery plus a daily encrypted
  logical dump. `npm run db:backup` writes a timestamped custom-format dump to
  `backups/` (gitignored) using `pg_dump`; move it offsite immediately and
  encrypt it at rest. Restore with
  `pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL" backups/file.dump`
  against a staging database first.
- Define RPO/RTO with the business; a 30-day PITR window and 24-hour dumps is a
  reasonable baseline.
- Test a restore quarterly in a staging database. After any restore:
  1. Rotate database and application secrets.
  2. Increment `sessionVersion` for every user.
  3. Review `AuditLog` for the gap window.
- Restoring an older user row can reintroduce an old `sessionVersion`; the
  post-restore bump prevents pre-incident tokens from matching.

---

## 7. Secret and Credential Rotation

| Secret | Impact of rotation | Procedure |
|--------|--------------------|-----------|
| Admin password | All sessions revoked. | Change at `/admin/security`; sign in again. |
| `AUTH_SECRET` | All sessions invalid; TOTP secrets unreadable. | Rotate during maintenance; sign in with recovery code or reset, re-enroll TOTP. |
| `DATABASE_URL` credentials | Brief downtime. | Rotate in provider, update env, redeploy, verify migrations/health. |
| Resend API key | Email notifications stop until updated. | Create new key, update env, revoke old key. |
| Upstash token | Limiter falls back to per-instance memory until updated. | Rotate tokens, redeploy, verify 429 behavior. |
| Seed credentials | None at runtime. | Remove from runtime after seeding. |

Never print secrets in logs, tickets, or chat. Audit metadata intentionally
redacts secret-like keys, but code must not log raw payloads either.

---

## 8. Verification Performed

- `npm run typecheck` â€” pass.
- `npm run lint` â€” pass.
- `npm run test` â€” 37 tests pass (pricing, validation, password policy, tokens,
  TOTP, headers, rate limiting, API body/limits/origin).
- `npm run build` â€” pass (Next.js 16.5.1, 53 routes).
- `npm audit` â€” 0 vulnerabilities after the `effect` override.
- `prisma migrate status` â€” "Database schema is up to date."

Manual verification is still required for deployment-specific behavior
(real Upstash, Resend, HTTPS headers, email deliverability).

Local production smoke test (Next.js 16.5.1) additionally confirmed:

- Public home page returns the full security header set and CSP.
- `/admin` and `/admin/security` return `307` to `/admin/login` when signed out.
- Admin responses carry `Cache-Control: private, no-store` and
  `X-Robots-Tag: noindex, nofollow`.
- `/api/leads` returns `415` for `text/plain` and `413` for bodies over 32 KiB
  with `Cache-Control: no-store`.

---

## 9. Known Limitations

- CSP allows inline scripts; XSS defense therefore relies primarily on React
  escaping, validation, and escaping `<` in the JSON-LD scripts that use
  `dangerouslySetInnerHTML`.
- Rate limiting is fail-open to memory on Redis errors; a sustained outage
  weakens distributed enforcement.
- Upstash is optional locally but required by this checklist for production.
- JWT sessions cannot be selectively listed; revocation is all-or-nothing via
  `sessionVersion`.
- Audit logging is application-level. It does not capture host-level or
  database-level events; pair it with provider logging.
- No automated vulnerability scanning or dependency update bot is configured.
- The repository has not undergone an independent penetration test.

---

## 10. Reporting a Vulnerability

Do not open a public issue for a suspected vulnerability. Contact the site owner
through the private channel published on the contact page, include reproduction
steps, and allow reasonable time for remediation before disclosure.



