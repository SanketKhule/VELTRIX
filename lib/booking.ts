import "server-only";
import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site";

const GOOGLE_BOOKING_HOSTS = new Set([
  "calendar.google.com",
  "calendar.app.google",
  "calendar.googleusercontent.com",
]);

export type BookingConfig = {
  url: string;
  source: "settings" | "environment";
  isGoogleCalendar: boolean;
};

/**
 * Returns the configured consultation URL. The database setting wins so the
 * admin dashboard stays the single source of truth; the public env value is a
 * safe fallback when the database is unavailable. Missing or malformed values
 * produce `null` so every consumer can render a clear disabled state.
 */
export async function getBookingConfig(): Promise<BookingConfig | null> {
  let configured: string | null = null;
  try {
    const settings = await prisma.websiteSettings.findUnique({
      where: { id: "site" },
      select: { bookingUrl: true },
    });
    configured = settings?.bookingUrl?.trim() || null;
  } catch {
    configured = null;
  }
  if (!configured) configured = siteConfig.bookingUrl;
  if (!configured) return null;

  try {
    const parsed = new URL(configured);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.username || parsed.password) return null;
    return {
      url: parsed.toString(),
      source: configured === siteConfig.bookingUrl ? "environment" : "settings",
      isGoogleCalendar: GOOGLE_BOOKING_HOSTS.has(parsed.hostname.toLowerCase()),
    };
  } catch {
    return null;
  }
}

/**
 * Builds a Google Calendar event draft for a consultation. The configured
 * booking URL is carried in the description so the invitee always reaches the
 * canonical scheduling page. No personal data is sent to Google by this app.
 */
export function consultationCalendarUrl(
  bookingUrl: string,
  details: { name?: string; email?: string; service?: string },
): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Consultation with VELTRIX",
    details: [
      "Scheduled via the VELTRIX consultation booking link.",
      `Book or confirm a slot: ${bookingUrl}`,
      details.name ? `Contact: ${details.name}` : "",
      details.email ? `Email: ${details.email}` : "",
      details.service ? `Topic: ${details.service}` : "",
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 1500),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
