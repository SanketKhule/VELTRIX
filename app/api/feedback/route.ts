import { prisma } from "@/lib/db";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import {
  isLikelyBotTiming,
  isSameOriginRequest,
  noStoreJson,
  readJsonBody,
} from "@/lib/security/api";
import { feedbackRequestSchema } from "@/lib/validation";
import { notifyNewFeedback } from "@/lib/telegram";

const WINDOW_MS = 60 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

function firstIssue(error: {
  flatten: () => {
    fieldErrors: Record<string, string[] | undefined>;
    formErrors: string[];
  };
}): string {
  const flattened = error.flatten();
  return (
    Object.values(flattened.fieldErrors)
      .flat()
      .find((message): message is string => Boolean(message)) ??
    flattened.formErrors[0] ??
    "Please check the form and try again."
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Request rejected." }, { status: 403 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const minuteLimit = await rateLimit(`feedback:minute:${ip}`, 20, 60_000);
  const limit = await rateLimit(`feedback:${ip}`, 3, WINDOW_MS);
  if (!minuteLimit.ok || !limit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/feedback" },
    });
    const retryAfter = Math.max(
      minuteLimit.retryAfterSeconds,
      limit.retryAfterSeconds,
    );
    return noStoreJson(
      { error: "Too many feedback submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) return parsedBody.response;
  const body = parsedBody.body as Record<string, unknown>;

  if (typeof body.website === "string" && body.website.trim()) {
    return noStoreJson({ ok: true });
  }
  if (isLikelyBotTiming(body.startedAt)) {
    return noStoreJson({ ok: true });
  }

  const parsed = feedbackRequestSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: firstIssue(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  let created: { id: string } | null = null;
  try {
    const duplicate = await prisma.feedback.findFirst({
      where: {
        email: data.email,
        message: data.message,
        createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      },
      select: { id: true },
    });
    if (!duplicate) {
      created = await prisma.feedback.create({
        data: {
          name: data.name,
          email: data.email,
          company: data.company ?? null,
          project: data.project,
          rating: data.rating,
          message: data.message,
          status: "PENDING",
        },
        select: { id: true },
      });
    }
  } catch (error) {
    console.error("[feedback] Failed to save feedback.", error);
    return noStoreJson(
      { error: "Feedback could not be saved right now. Please try again later." },
      { status: 503 },
    );
  }

  if (created) {
    try {
      await notifyNewFeedback({
        ...data,
        id: created.id,
      });
    } catch (error) {
      console.error("[feedback] Telegram notification failed.", error);
    }
  }

  return noStoreJson({ ok: true });
}
