import "server-only";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_API = "https://www.googleapis.com/calendar/v3";
const TIMEOUT_MS = 10_000;

type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  calendarId: string;
  timeZone: string;
};

type TokenCache = {
  value: string;
  expiresAt: number;
};

let tokenCache: TokenCache | null = null;

function config(): GoogleConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) return null;
  return {
    clientId,
    clientSecret,
    refreshToken,
    calendarId: process.env.GOOGLE_CALENDAR_ID?.trim() || "primary",
    timeZone: process.env.GOOGLE_TIME_ZONE?.trim() || "Asia/Kolkata",
  };
}

export function isGoogleMeetingConfigured(): boolean {
  return config() !== null;
}

export function googleMeetingTimeZone(): string {
  return config()?.timeZone || "Asia/Kolkata";
}

function safeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.slice(0, 300);
}

async function accessToken(active: GoogleConfig): Promise<string | null> {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.value;
  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: active.clientId,
        client_secret: active.clientSecret,
        refresh_token: active.refreshToken,
        grant_type: "refresh_token",
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("[google] Token refresh failed:", response.status);
      return null;
    }
    const data = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) return null;
    tokenCache = {
      value: data.access_token,
      expiresAt:
        Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
    };
    return data.access_token;
  } catch (error) {
    console.error("[google] Token refresh failed:", safeError(error));
    return null;
  }
}

function localDateTime(value: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "00";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}`;
}

export type MeetingEventInput = {
  requestId: string;
  name: string;
  email: string;
  title: string;
  description?: string | null;
  startsAt: Date;
  endsAt: Date;
};

export type MeetingEventResult =
  | { ok: true; eventId: string; meetLink: string; calendarLink: string | null }
  | { ok: false; error: string };

export async function createMeetingEvent(
  input: MeetingEventInput,
): Promise<MeetingEventResult> {
  const active = config();
  if (!active) return { ok: false, error: "Google Calendar is not configured." };
  const token = await accessToken(active);
  if (!token) return { ok: false, error: "Google Calendar authentication failed." };

  const description = [
    input.description?.trim() || "",
    `Booked by ${input.name} (${input.email}) through VELTRIX.`,
    "Join this event using the Google Meet link attached to the invitation.",
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 4000);

  const endpoint = new URL(
    `${CALENDAR_API}/calendars/${encodeURIComponent(active.calendarId)}/events`,
  );
  endpoint.searchParams.set("conferenceDataVersion", "1");
  endpoint.searchParams.set("sendUpdates", "all");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: `VELTRIX consultation — ${input.title}`,
        description,
        start: {
          dateTime: localDateTime(input.startsAt, active.timeZone),
          timeZone: active.timeZone,
        },
        end: {
          dateTime: localDateTime(input.endsAt, active.timeZone),
          timeZone: active.timeZone,
        },
        attendees: [{ email: input.email, displayName: input.name }],
        conferenceData: {
          createRequest: {
            requestId: input.requestId,
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
        reminders: { useDefault: true },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("[google] Calendar create failed:", response.status);
      return {
        ok: false,
        error: `Google Calendar rejected the event (${response.status}).`,
      };
    }

    const data = (await response.json()) as {
      id?: string;
      hangoutLink?: string;
      htmlLink?: string;
    };
    if (!data.id || !data.hangoutLink) {
      return { ok: false, error: "Google Meet link was not returned." };
    }
    return {
      ok: true,
      eventId: data.id,
      meetLink: data.hangoutLink,
      calendarLink: data.htmlLink ?? null,
    };
  } catch (error) {
    console.error("[google] Calendar create failed:", safeError(error));
    return { ok: false, error: "Could not create the calendar event." };
  }
}

export async function deleteMeetingEvent(
  eventId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const active = config();
  if (!active) return { ok: false, error: "Google Calendar is not configured." };
  const token = await accessToken(active);
  if (!token) return { ok: false, error: "Google Calendar authentication failed." };

  try {
    const endpoint = new URL(
      `${CALENDAR_API}/calendars/${encodeURIComponent(active.calendarId)}/events/${encodeURIComponent(eventId)}`,
    );
    endpoint.searchParams.set("sendUpdates", "all");
    const response = await fetch(endpoint, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok && response.status !== 404) {
      return {
        ok: false,
        error: `Google Calendar delete failed (${response.status}).`,
      };
    }
    return { ok: true };
  } catch (error) {
    console.error("[google] Calendar delete failed:", safeError(error));
    return { ok: false, error: "Could not cancel the calendar event." };
  }
}
