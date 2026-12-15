-- Rebrand only legacy default identity values. User-configured contact data,
-- credentials, client records, and every other application table stay intact.
ALTER TABLE "WebsiteSettings"
  ALTER COLUMN "siteName" SET DEFAULT 'VELTRIX',
  ALTER COLUMN "tagline" SET DEFAULT 'Engineering the Extraordinary.';

UPDATE "WebsiteSettings"
SET "siteName" = 'VELTRIX'
WHERE "siteName" = 'SK Digital Studio';

UPDATE "WebsiteSettings"
SET "tagline" = 'Engineering the Extraordinary.'
WHERE "tagline" IN (
  'Designed to impress. Built to perform.',
  'Turning Ideas Into Exceptional Digital Experiences.'
);
