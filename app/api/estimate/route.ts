import { prisma } from "@/lib/db";
import {
  inquiryEmailEventRows,
  processImmediateInquiryEmails,
  scheduleQstashRemindersForLead,
} from "@/lib/email-automation";
import { computeEstimate, projectTypeLabel } from "@/lib/pricing";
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
import { estimateRequestSchema } from "@/lib/validation";

const WINDOW_MS = 10 * 60 * 1000;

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
      metadata: { route: "/api/estimate", reason: "cross_origin" },
    });
    return noStoreJson({ error: "Request rejected." }, { status: 403 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const minuteLimit = await rateLimit(
    `estimate:minute:${ip}`,
    60,
    60 * 1000,
  );
  if (!minuteLimit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/estimate", scope: "per_minute" },
    });
    return noStoreJson(
      { error: "Too many requests. Slow down and try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(minuteLimit.retryAfterSeconds) },
      },
    );
  }
  const limit = await rateLimit(
    `estimate:${ip}`,
    rateLimitMax(5) + 2,
    WINDOW_MS,
  );

  if (!limit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/estimate" },
    });
    return noStoreJson(
      {
        error:
          "Too many estimates from this connection. Please wait a little before trying again.",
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
      metadata: { route: "/api/estimate", reason: "honeypot" },
    });
    return noStoreJson({ ok: true });
  }

  if (isLikelyBotTiming(body.startedAt)) {
    await recordAuditEvent({
      type: AUDIT_TYPES.SUSPICIOUS_REQUEST,
      severity: "INFO",
      headers: request.headers,
      metadata: { route: "/api/estimate", reason: "timing" },
    });
    return noStoreJson({ ok: true });
  }

  const parsed = estimateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: firstIssue(parsed.error) }, { status: 400 });
  }

  const { selection, ...contact } = parsed.data;

  // Pricing is always recalculated on the server from the validated selection.
  // Client-supplied totals, discounts, or identifiers are never trusted.
  let quote;
  try {
    quote = computeEstimate(selection);
  } catch {
    return noStoreJson(
      { error: "The selected configuration is not valid." },
      { status: 400 },
    );
  }

  const leadPayload = {
    name: contact.name,
    email: contact.email,
    phone: contact.phone ?? null,
    company: contact.company ?? null,
    service: projectTypeLabel(selection.projectType),
    budget: `${quote.totalMin}–${quote.totalMax} ${selection.currency} (estimate)`,
    deadline: null,
    message: contact.message,
    source: "estimator",
  };

  let estimateId: string | null = null;
  let leadId: string | null = null;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const estimate = await tx.estimate.create({
        data: {
          projectType: selection.projectType,
          pages: selection.pages,
          currency: selection.currency,
          subtotal: quote.subtotal,
          totalMin: quote.totalMin,
          totalMax: quote.totalMax,
          breakdown: {
            selection,
            quote: {
              lines: quote.lines,
              timelineWeeksMin: quote.timelineWeeksMin,
              timelineWeeksMax: quote.timelineWeeksMax,
              monthlyMaintenance: quote.monthlyMaintenance,
              extraPages: quote.extraPages,
              includedPages: quote.includedPages,
              pageNoun: quote.pageNoun,
            },
          },
          contact: {
            name: contact.name,
            email: contact.email,
            phone: contact.phone ?? null,
            company: contact.company ?? null,
          },
        },
      });

      const lead = await tx.lead.create({
        data: {
          ...leadPayload,
          status: "NEW",
          emailConsentAt: new Date(),
          estimateId: estimate.id,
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

      return { estimate, lead };
    }, {
      // Allow for cold database connections and multiple remote write round trips.
      maxWait: 20_000,
      timeout: 20_000,
    });
    estimateId = result.estimate.id;
    leadId = result.lead.id;
  } catch (error) {
    console.error("[estimate] Failed to persist estimate.", error);
    return noStoreJson(
      {
        error:
          "The estimate could not be saved right now. Please try again shortly or use the contact page.",
      },
      { status: 503 },
    );
  }

  if (leadId) {
    try {
      await processImmediateInquiryEmails(leadId);
    } catch (error) {
      console.error("[estimate] Immediate email processing failed.", error);
    }
    try {
      await notifyNewInquiry({ ...leadPayload, id: leadId });
    } catch (error) {
      console.error("[estimate] Telegram notification failed.", error);
    }
    try {
      await scheduleQstashRemindersForLead(leadId);
    } catch (error) {
      console.error("[estimate] Reminder scheduling failed.", error);
    }
  }

  return noStoreJson({
    ok: true,
    estimateId: estimateId ?? leadId,
    quote: {
      totalMin: quote.totalMin,
      totalMax: quote.totalMax,
      currency: selection.currency,
    },
  });
}
