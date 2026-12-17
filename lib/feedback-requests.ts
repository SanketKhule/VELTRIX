import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { sendTransactionalEmail } from "@/lib/email";
import {
  feedbackRequestSubject,
  renderFeedbackRequestEmail,
} from "@/lib/email-templates";
import {
  cancelQstashMessage,
  isQstashEnabled,
  publishQstashJob,
} from "@/lib/qstash";
import { siteConfig } from "@/lib/site";

const MAX_ATTEMPTS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

function feedbackDelayDays(): number {
  const value = Number(process.env.FEEDBACK_REQUEST_DAYS);
  return Number.isFinite(value) && value >= 1 && value <= 60 ? value : 7;
}

export function feedbackRequestsEnabled(): boolean {
  return (
    process.env.FEEDBACK_REQUESTS_ENABLED?.trim().toLowerCase() !== "false"
  );
}

function signingSecret(): string | null {
  return process.env.AUTH_SECRET?.trim() || null;
}

function requestToken(requestId: string): string | null {
  const secret = signingSecret();
  if (!secret) return null;
  return createHmac("sha256", secret)
    .update(`veltrix-feedback-request:${requestId}`)
    .digest("base64url");
}

function tokenHash(requestId: string, token: string): string {
  return createHash("sha256")
    .update(`${requestId}:${token}`)
    .digest("hex");
}

export function feedbackRequestUrl(requestId: string): string | null {
  const token = requestToken(requestId);
  if (!token) return null;
  const url = new URL(`/feedback/request/${requestId}`, siteConfig.url);
  url.searchParams.set("token", token);
  return url.toString();
}

export async function verifyFeedbackRequestToken(
  requestId: string,
  token: string,
): Promise<boolean> {
  const secret = signingSecret();
  if (!secret || !requestId || !token || token.length > 256) return false;
  const request = await prisma.feedbackRequest.findUnique({
    where: { id: requestId },
    select: { tokenHash: true, status: true },
  });
  if (!request || request.status === "CANCELLED") return false;
  const expected = request.tokenHash;
  const actual = tokenHash(requestId, token);
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}

async function publishRequest(requestId: string, scheduledFor: Date) {
  if (!isQstashEnabled()) return { enabled: false, messageId: null };
  const delaySeconds = Math.max(
    0,
    Math.ceil((scheduledFor.getTime() - Date.now()) / 1000),
  );
  const result = await publishQstashJob(
    { kind: "feedback-request", requestId },
    {
      path: "/api/qstash/feedback-request",
      delaySeconds,
      deduplicationId: `veltrix-feedback-${requestId}`,
    },
  );
  if (!result.messageId) return result;
  const claimed = await prisma.feedbackRequest.updateMany({
    where: { id: requestId, qstashMessageId: null },
    data: { qstashMessageId: result.messageId },
  });
  if (claimed.count !== 1) await cancelQstashMessage(result.messageId);
  return result;
}

export async function scheduleFeedbackRequests() {
  if (!feedbackRequestsEnabled() || !signingSecret()) {
    return { created: 0, scheduled: 0, disabled: true };
  }

  const completed = await prisma.engagement.findMany({
    where: {
      status: "COMPLETED",
      feedbackRequests: { none: {} },
    },
    select: {
      id: true,
      clientId: true,
      completedAt: true,
      updatedAt: true,
      client: { select: { email: true } },
    },
  });

  let created = 0;
  let scheduled = 0;
  const delayMs = feedbackDelayDays() * DAY_MS;

  for (const engagement of completed) {
    const completedAt = engagement.completedAt || engagement.updatedAt;
    const scheduledFor = new Date(
      Math.max(completedAt.getTime() + delayMs, Date.now()),
    );
    const token = requestToken(engagement.id);
    if (!token) continue;

    let request;
    try {
      request = await prisma.feedbackRequest.create({
        data: {
          engagementId: engagement.id,
          clientId: engagement.clientId,
          email: engagement.client.email,
          tokenHash: tokenHash(engagement.id, token),
          scheduledFor,
          status: "SCHEDULED",
        },
        select: { id: true },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        continue;
      }
      throw error;
    }
    created += 1;
    const published = await publishRequest(request.id, scheduledFor);
    if (published.messageId) scheduled += 1;
  }

  return { created, scheduled, disabled: false };
}

export type FeedbackRequestResult = {
  requestId: string;
  outcome: "sent" | "failed" | "skipped" | "deferred" | "ignored";
};

export async function sendFeedbackRequest(
  requestId: string,
  options: { force?: boolean } = {},
): Promise<FeedbackRequestResult> {
  const request = await prisma.feedbackRequest.findUnique({
    where: { id: requestId },
    include: { engagement: { select: { title: true } }, client: { select: { name: true } } },
  });
  if (!request) return { requestId, outcome: "ignored" };
  if (!["SCHEDULED", "SENT"].includes(request.status)) {
    return { requestId, outcome: "ignored" };
  }
  if (!feedbackRequestsEnabled()) return { requestId, outcome: "deferred" };
  if (request.attemptCount >= MAX_ATTEMPTS && !options.force) {
    return { requestId, outcome: "ignored" };
  }
  if (!options.force && request.scheduledFor > new Date()) {
    return { requestId, outcome: "deferred" };
  }

  const url = feedbackRequestUrl(request.id);
  if (!url || !request.email.trim()) {
    await prisma.feedbackRequest.update({
      where: { id: request.id },
      data: {
        lastError: "Feedback request link or recipient is not configured.",
        attemptCount: { increment: 1 },
      },
    });
    return { requestId, outcome: "failed" };
  }

  const claimed = await prisma.feedbackRequest.updateMany({
    where: {
      id: request.id,
      attemptCount: request.attemptCount,
      status: { in: ["SCHEDULED", "SENT"] },
    },
    data: { attemptCount: { increment: 1 } },
  });
  if (claimed.count !== 1) return { requestId, outcome: "ignored" };

  const rendered = renderFeedbackRequestEmail({
    clientName: request.client.name,
    projectTitle: request.engagement.title,
    feedbackUrl: url,
  });
  const result = await sendTransactionalEmail({
    to: request.email,
    email: { ...rendered, subject: feedbackRequestSubject() },
    idempotencyKey: `veltrix-feedback-${request.id}`,
  });

  if (result.ok) {
    await prisma.feedbackRequest.update({
      where: { id: request.id },
      data: { status: "SENT", sentAt: new Date(), lastError: null },
    });
    return { requestId, outcome: "sent" };
  }

  await prisma.feedbackRequest.update({
    where: { id: request.id },
    data: { lastError: result.error.slice(0, 500) },
  });
  return { requestId, outcome: "failed" };
}

export async function processDueFeedbackRequests(limit = 20) {
  if (!feedbackRequestsEnabled()) {
    return { processed: 0, results: [] as FeedbackRequestResult[], disabled: true };
  }
  const requests = await prisma.feedbackRequest.findMany({
    where: {
      status: { in: ["SCHEDULED", "SENT"] },
      scheduledFor: { lte: new Date() },
      attemptCount: { lt: MAX_ATTEMPTS },
    },
    orderBy: { scheduledFor: "asc" },
    take: Math.min(Math.max(limit, 1), 50),
    select: { id: true },
  });
  const results = await Promise.all(
    requests.map((request) => sendFeedbackRequest(request.id)),
  );
  return { processed: results.length, results, disabled: false };
}

export async function markFeedbackRequestCompleted(requestId: string) {
  await prisma.feedbackRequest.updateMany({
    where: { id: requestId, status: { in: ["SCHEDULED", "SENT"] } },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
}
