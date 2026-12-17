import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { sendTransactionalEmail } from "@/lib/email";
import { renderMeetingConfirmationEmail } from "@/lib/email-templates";
import {
  createMeetingEvent,
  deleteMeetingEvent,
  googleMeetingTimeZone,
  isGoogleMeetingConfigured,
} from "@/lib/google-calendar";
import { clientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import {
  isLikelyBotTiming,
  isSameOriginRequest,
  noStoreJson,
  readJsonBody,
} from "@/lib/security/api";
import { meetingRequestSchema } from "@/lib/validation";

const WINDOW_MS = 60 * 60 * 1000;
const SLOT_MINUTES = 30;
const IST_OFFSET = "+05:30";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Request rejected." }, { status: 403 });
  }
  if (!isGoogleMeetingConfigured()) {
    return noStoreJson(
      { error: "Online meeting booking is not configured yet." },
      { status: 503 },
    );
  }

  const ip = clientIpFromHeaders(request.headers);
  const limit = await rateLimit(`meeting:${ip}`, 5, WINDOW_MS);
  if (!limit.ok) {
    return noStoreJson(
      { error: "Too many booking attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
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

  const parsed = meetingRequestSchema.safeParse(body);
  if (!parsed.success) {
    const issue = Object.values(parsed.error.flatten().fieldErrors)
      .flat()
      .find((message): message is string => Boolean(message));
    return noStoreJson({ error: issue || "Please check the booking details." }, { status: 400 });
  }

  const data = parsed.data;
  const startsAt = new Date(`${data.date}T${data.time}:00${IST_OFFSET}`);
  if (Number.isNaN(startsAt.getTime())) {
    return noStoreJson({ error: "Select a valid date and time." }, { status: 400 });
  }
  const endsAt = new Date(startsAt.getTime() + SLOT_MINUTES * 60_000);
  const now = Date.now();
  const day = startsAt.getUTCDay();
  if (
    startsAt.getTime() < now + 2 * 60 * 60 * 1000 ||
    startsAt.getTime() > now + 60 * 24 * 60 * 60 * 1000 ||
    day === 0 ||
    day === 6
  ) {
    return noStoreJson(
      { error: "Choose a weekday slot at least two hours from now, within 60 days." },
      { status: 400 },
    );
  }

  try {
    const conflict = await prisma.meeting.findFirst({
      where: { email: data.email, startsAt, status: "CONFIRMED" },
      select: { id: true },
    });
    if (conflict) {
      return noStoreJson(
        { error: "You already have a meeting booked for this slot." },
        { status: 409 },
      );
    }

    const calendar = await createMeetingEvent({
      requestId: randomUUID(),
      name: data.name,
      email: data.email,
      title: data.title,
      description: data.details ?? null,
      startsAt,
      endsAt,
    });
    if (!calendar.ok) {
      return noStoreJson({ error: calendar.error }, { status: 503 });
    }

    let meetingId: string;
    try {
      const meeting = await prisma.meeting.create({
        data: {
          name: data.name,
          email: data.email,
          title: data.title,
          description: data.details ?? null,
          startsAt,
          endsAt,
          timeZone: googleMeetingTimeZone(),
          calendarEventId: calendar.eventId,
          meetLink: calendar.meetLink,
          calendarLink: calendar.calendarLink,
          status: "CONFIRMED",
        },
        select: { id: true },
      });
      meetingId = meeting.id;
    } catch (error) {
      await deleteMeetingEvent(calendar.eventId);
      throw error;
    }

    try {
      const confirmation = renderMeetingConfirmationEmail({
        name: data.name,
        title: data.title,
        startsAt,
        timeZone: googleMeetingTimeZone(),
        meetLink: calendar.meetLink,
        calendarLink: calendar.calendarLink,
      });
      const sent = await sendTransactionalEmail({
        to: data.email,
        email: confirmation,
        idempotencyKey: `veltrix-meeting-${meetingId}`,
      });
      if (!sent.ok) console.error("[meetings] Confirmation email failed.", sent.error);
    } catch (error) {
      console.error("[meetings] Confirmation email failed.", error);
    }

    return noStoreJson({
      ok: true,
      meetLink: calendar.meetLink,
      calendarLink: calendar.calendarLink,
    });
  } catch (error) {
    console.error("[meetings] Booking failed.", error);
    return noStoreJson(
      { error: "The meeting could not be booked right now." },
      { status: 503 },
    );
  }
}
