"use server";

const CALENDAR_ID = "primary";

function isGoogleConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_API_KEY);
}

async function getGoogleAccessToken(): Promise<string | null> {
  const token = process.env.GOOGLE_ACCESS_TOKEN?.trim();
  return token || null;
}

export interface CalendarEvent {
  summary: string;
  description: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  reminders?: {
    useDefault: boolean;
    overrides: { method: string; minutes: number }[];
  };
}

export async function createCalendarEvent(
  event: CalendarEvent,
): Promise<{ ok: true; eventId: string } | { ok: false; error: string }> {
  if (!isGoogleConfigured()) {
    return { ok: false, error: "Google Calendar is not configured." };
  }

  try {
    const token = await getGoogleAccessToken();
    const url = `https://www.googleapis.com/calendar/v3/calendars/${CALENDAR_ID}/events?access_token=${token || ""}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      const text = await response.text();
      return { ok: false, error: `Google Calendar API error: ${response.status}` };
    }

    const data = await response.json();
    return { ok: true, eventId: data.id };
  } catch (error) {
    console.error("[google-calendar] Failed to create event:", error);
    return { ok: false, error: "Failed to create calendar event." };
  }
}

export async function deleteCalendarEvent(
  eventId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isGoogleConfigured()) {
    return { ok: false, error: "Google Calendar is not configured." };
  }

  try {
    const token = await getGoogleAccessToken();
    const url = `https://www.googleapis.com/calendar/v3/calendars/${CALENDAR_ID}/events/${eventId}?access_token=${token || ""}`;

    const response = await fetch(url, {
      method: "DELETE",
    });

    if (!response.ok) {
      return { ok: false, error: `Google Calendar delete error: ${response.status}` };
    }

    return { ok: true };
  } catch (error) {
    console.error("[google-calendar] Failed to delete event:", error);
    return { ok: false, error: "Failed to delete calendar event." };
  }
}

export function googleCalendarConsent(): boolean {
  return isGoogleConfigured();
}

export function getGoogleSiteKey(): string | undefined {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined;
}