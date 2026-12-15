import { prisma } from "@/lib/db";
import {
  inquiryEmailEventRows,
  processImmediateInquiryEmails,
  scheduleQstashRemindersForLead,
} from "@/lib/email-automation";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import {
  isLikelyBotTiming,
  isSameOriginRequest,
  noStoreJson,
  readJsonBody,
} from "@/lib/security/api";
import { rateLimitMax } from "@/lib/security/env";
import { notifyNewInquiry } from "@/lib/telegram";
import { leadRequestSchema } from "@/lib/validation";

const WINDOW_MS = 10 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

function firstIssue(error: {
  flatten: () => {
    fieldErrors: Record<string, string[] | undefined>;
    formErrors: string[];
  };
}): string {
  const flattened = error.flatten();
  const fieldMessage = Object.values(flattened.fieldErrors)
    .flat()
    .find((message): message is string => Boolean(message));
  return (
    fieldMessage ??
    flattened.formErrors[0] ??
    "Please check the form and try again."
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    await recordAuditEvent({
      type: AUDIT_TYPES.SUSPICIOUS_REQUEST,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/leads", reason: "cross_origin" },
    });
    return noStoreJson({ error: "Request rejected." }, { status: 403 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const minuteLimit = await rateLimit(`lead:minute:${ip}`, 60, 60 * 1000);
  if (!minuteLimit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/leads", scope: "per_minute" },
    });
    return noStoreJson(
      { error: "Too many requests. Slow down and try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(minuteLimit.retryAfterSeconds) },
      },
    );
  }
  const limit = await rateLimit(`lead:${ip}`, rateLimitMax(5), WINDOW_MS);

  if (!limit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/leads" },
    });
    return noStoreJson(
      {
        error:
          "Too many submissions from this connection. Please wait a little before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) return parsedBody.response;
  const body = parsedBody.body as Record<string, unknown>;

  const honeypot = body.website;
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    await recordAuditEvent({
      type: AUDIT_TYPES.SUSPICIOUS_REQUEST,
      severity: "INFO",
      headers: request.headers,
      metadata: { route: "/api/leads", reason: "honeypot" },
    });
    return noStoreJson({ ok: true });
  }

  if (isLikelyBotTiming(body.startedAt)) {
    await recordAuditEvent({
      type: AUDIT_TYPES.SUSPICIOUS_REQUEST,
      severity: "INFO",
      headers: request.headers,
      metadata: { route: "/api/leads", reason: "timing" },
    });
    return noStoreJson({ ok: true });
  }

  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: firstIssue(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  const leadPayload = {
    name: data.name,
    email: data.email,
    phone: data.phone ?? null,
    company: data.company ?? null,
    service: data.service ?? null,
    budget: data.budget ?? null,
    deadline: data.deadline ?? null,
    message: data.message,
    source: data.source ?? "website",
  };

  let leadId: string | null = null;
  let duplicate = false;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.lead.findFirst({
        where: {
          email: data.email,
          message: data.message,
          createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
        },
        select: { id: true },
      });
      if (existing) return { duplicate: true, leadId: existing.id };

      const lead = await tx.lead.create({
        data: {
          ...leadPayload,
          status: "NEW",
          emailConsentAt: new Date(),
        },
      });
      await tx.emailEvent.createMany({
        data: inquiryEmailEventRows({
          leadId: lead.id,
          leadName: lead.name,
          leadEmail: lead.email,
          createdAt: lead.createdAt,
        }),
      });
      return { duplicate: false, leadId: lead.id };
    });
    duplicate = result.duplicate;
    leadId = result.leadId;
  } catch (error) {
    console.error("[leads] Failed to persist lead.", error);
    return noStoreJson(
      {
        error:
          "The inquiry could not be saved right now. Please try again shortly or use the email address on the contact page.",
      },
      { status: 503 },
    );
  }

  if (duplicate) {
    await recordAuditEvent({
      type: AUDIT_TYPES.DUPLICATE_INQUIRY,
      severity: "INFO",
      headers: request.headers,
      metadata: { route: "/api/leads", leadId },
    });
    return noStoreJson({ ok: true, duplicate: true });
  }

  if (leadId) {
    try {
      await processImmediateInquiryEmails(leadId);
    } catch (error) {
      console.error("[leads] Immediate email processing failed.", error);
    }
    try {
      await notifyNewInquiry({
        ...leadPayload,
        source: data.source ?? "website",
        id: leadId,
      });
    } catch (error) {
      console.error("[leads] Telegram notification failed.", error);
    }
    try {
      await scheduleQstashRemindersForLead(leadId);
    } catch (error) {
      console.error("[leads] Reminder scheduling failed.", error);
    }
  }

  return noStoreJson({ ok: true, leadId });
}
