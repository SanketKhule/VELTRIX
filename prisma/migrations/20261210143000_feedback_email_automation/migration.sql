-- Additive feedback moderation and durable inquiry email automation.
ALTER TYPE "LeadStatus" ADD VALUE IF NOT EXISTS 'CLOSED';

CREATE TYPE "FeedbackStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "EmailType" AS ENUM (
  'CLIENT_ACKNOWLEDGEMENT',
  'ADMIN_NOTIFICATION',
  'CLIENT_REMINDER_1',
  'CLIENT_REMINDER_2',
  'CLIENT_REMINDER_3',
  'ADMIN_PENDING_REMINDER'
);
CREATE TYPE "EmailDeliveryStatus" AS ENUM (
  'PENDING',
  'SCHEDULED',
  'SENT',
  'DELIVERED',
  'FAILED',
  'CANCELLED',
  'SKIPPED'
);

ALTER TABLE "Lead"
  ADD COLUMN "emailConsentAt" TIMESTAMP(3),
  ADD COLUMN "remindersPaused" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "remindersOptedOutAt" TIMESTAMP(3);

CREATE TABLE "Feedback" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "company" TEXT,
  "project" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "message" TEXT NOT NULL,
  "status" "FeedbackStatus" NOT NULL DEFAULT 'PENDING',
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EmailEvent" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "type" "EmailType" NOT NULL,
  "recipient" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "status" "EmailDeliveryStatus" NOT NULL DEFAULT 'PENDING',
  "scheduledFor" TIMESTAMP(3) NOT NULL,
  "nextAttemptAt" TIMESTAMP(3),
  "lastAttemptAt" TIMESTAMP(3),
  "sentAt" TIMESTAMP(3),
  "deliveredAt" TIMESTAMP(3),
  "failedAt" TIMESTAMP(3),
  "cancelledAt" TIMESTAMP(3),
  "skippedAt" TIMESTAMP(3),
  "attemptCount" INTEGER NOT NULL DEFAULT 0,
  "providerEmailId" TEXT,
  "lastError" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "EmailEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EmailDeliveryAttempt" (
  "id" TEXT NOT NULL,
  "emailEventId" TEXT NOT NULL,
  "attemptNumber" INTEGER NOT NULL,
  "status" "EmailDeliveryStatus" NOT NULL,
  "providerEmailId" TEXT,
  "errorMessage" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EmailDeliveryAttempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Lead_status_remindersPaused_remindersOptedOutAt_idx"
  ON "Lead"("status", "remindersPaused", "remindersOptedOutAt");
CREATE INDEX "Feedback_status_createdAt_idx" ON "Feedback"("status", "createdAt");
CREATE INDEX "Feedback_status_featured_createdAt_idx" ON "Feedback"("status", "featured", "createdAt");
CREATE INDEX "Feedback_rating_status_idx" ON "Feedback"("rating", "status");
CREATE INDEX "Feedback_email_idx" ON "Feedback"("email");
CREATE UNIQUE INDEX "EmailEvent_providerEmailId_key" ON "EmailEvent"("providerEmailId");
CREATE UNIQUE INDEX "EmailEvent_leadId_type_key" ON "EmailEvent"("leadId", "type");
CREATE INDEX "EmailEvent_status_scheduledFor_idx" ON "EmailEvent"("status", "scheduledFor");
CREATE INDEX "EmailEvent_status_nextAttemptAt_idx" ON "EmailEvent"("status", "nextAttemptAt");
CREATE INDEX "EmailEvent_leadId_createdAt_idx" ON "EmailEvent"("leadId", "createdAt");
CREATE UNIQUE INDEX "EmailDeliveryAttempt_emailEventId_attemptNumber_key"
  ON "EmailDeliveryAttempt"("emailEventId", "attemptNumber");
CREATE INDEX "EmailDeliveryAttempt_emailEventId_createdAt_idx"
  ON "EmailDeliveryAttempt"("emailEventId", "createdAt");

ALTER TABLE "Feedback"
  ADD CONSTRAINT "Feedback_reviewedById_fkey"
  FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "EmailEvent"
  ADD CONSTRAINT "EmailEvent_leadId_fkey"
  FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EmailDeliveryAttempt"
  ADD CONSTRAINT "EmailDeliveryAttempt_emailEventId_fkey"
  FOREIGN KEY ("emailEventId") REFERENCES "EmailEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
