import { prisma } from "@/lib/db";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import { AUDIT_TYPES, recordAuditEvent } from "@/lib/audit";
import {
  isLikelyBotTiming,
  isSameOriginRequest,
  noStoreJson,
  readJsonBody,
} from "@/lib/security/api";
import { notifyNewInquiry } from "@/lib/telegram";
import { visitorContactSchema } from "@/lib/validation";

const WINDOW_MS = 10 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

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
    "Please check your details and try again."
  );
}

function displayNameFromEmail(email: string): string {
  const local = email
    .split("@")[0]
    ?.replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!local) return "Website Visitor";
  const formatted = local
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return formatted.slice(0, 80) || "Website Visitor";
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Request rejected." }, { status: 403 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const minuteLimit = await rateLimit(`visitor:minute:${ip}`, 10, 60_000);
  const limit = await rateLimit(`visitor:${ip}`, 5, WINDOW_MS);
  if (!minuteLimit.ok || !limit.ok) {
    await recordAuditEvent({
      type: AUDIT_TYPES.RATE_LIMITED,
      severity: "WARNING",
      headers: request.headers,
      metadata: { route: "/api/visitor" },
    });
    return noStoreJson(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(minuteLimit.retryAfterSeconds, limit.retryAfterSeconds),
          ),
        },
      },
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

  const parsed = visitorContactSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: firstIssue(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;

  try {
    const existing = await prisma.lead.findFirst({
      where: {
        email: data.email,
        createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      },
      orderBy: { createdAt: "desc" },
      select: { id: true, phone: true, source: true },
    });

    if (existing) {
      if (
        existing.source === "website-visitor" &&
        existing.phone !== data.phone
      ) {
        await prisma.lead.update({
          where: { id: existing.id },
          data: { phone: data.phone },
        });
      }
      return noStoreJson({ ok: true });
    }

    const name = displayNameFromEmail(data.email);
    const message =
      "Contact details submitted through the website visitor check-in.";

    const lead = await prisma.lead.create({
      data: {
        name,
        email: data.email,
        phone: data.phone,
        message,
        source: "website-visitor",
        status: "NEW",
      },
      select: { id: true },
    });

    try {
      await notifyNewInquiry({
        id: lead.id,
        name,
        email: data.email,
        phone: data.phone,
        message,
        source: "website-visitor",
      });
    } catch (error) {
      console.error("[visitor] Telegram notification failed.", error);
    }

    return noStoreJson({ ok: true });
  } catch (error) {
    console.error("[visitor] Failed to save visitor contact.", error);
    return noStoreJson(
      {
        error:
          "Your details could not be saved right now. Please try again shortly.",
      },
      { status: 503 },
    );
  }
}
