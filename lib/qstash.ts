import "server-only";
import { Client, Receiver } from "@upstash/qstash";
import { siteConfig } from "@/lib/site";

const MAX_RETRIES = 3;

export type QstashJob =
  | { kind: "email"; eventId: string }
  | { kind: "daily-summary" }
  | { kind: "feedback-request"; requestId: string }
  | { kind: "payment-reminder"; reminderId: string };

export type QstashConfig = {
  token: string;
  currentSigningKey: string;
  nextSigningKey: string;
};

function config(): QstashConfig | null {
  const token = process.env.QSTASH_TOKEN?.trim();
  const currentSigningKey = process.env.QSTASH_CURRENT_SIGNING_KEY?.trim();
  const nextSigningKey = process.env.QSTASH_NEXT_SIGNING_KEY?.trim();
  if (!token || !currentSigningKey || !nextSigningKey) return null;
  return { token, currentSigningKey, nextSigningKey };
}

/** QStash is optional; every caller must handle `false` with a disabled state. */
export function isQstashEnabled(): boolean {
  return config() !== null && !/localhost|127\.0\.0\.1/.test(siteConfig.url);
}

function client(): Client | null {
  const active = config();
  if (!active) return null;
  const baseUrl = process.env.QSTASH_URL?.trim() || undefined;
  return new Client({ token: active.token, ...(baseUrl ? { baseUrl } : {}) });
}

export function qstashEndpoint(path: string): string {
  return `${siteConfig.url.replace(/\/+$/, "")}${path}`;
}

/**
 * Publishes a job with a stable deduplication id. Re-publishing the same job
 * never enqueues a duplicate, and a non-2xx response triggers QStash retries.
 */
export async function publishQstashJob(
  job: QstashJob,
  options: { delaySeconds?: number; deduplicationId: string; path: string },
): Promise<{ enabled: false; messageId: null } | { enabled: true; messageId: string }> {
  if (!isQstashEnabled()) return { enabled: false, messageId: null };
  const active = client();
  if (!active) return { enabled: false, messageId: null };

  try {
    const response = await active.publishJSON({
      url: qstashEndpoint(options.path),
      body: job,
      deduplicationId: options.deduplicationId,
      retries: MAX_RETRIES,
      ...(options.delaySeconds && options.delaySeconds > 0
        ? { delay: Math.min(Math.ceil(options.delaySeconds), 60 * 60 * 24 * 30) }
        : {}),
    });
    return { enabled: true, messageId: response.messageId };
  } catch (error) {
    console.error(
      "[qstash] Publish failed:",
      error instanceof Error ? error.message : "",
    );
    return { enabled: false, messageId: null };
  }
}

/** Cancels a pending delivery. Always best-effort; never blocks a DB write. */
export async function cancelQstashMessage(messageId: string | null | undefined): Promise<boolean> {
  if (!messageId || !isQstashEnabled()) return false;
  const active = client();
  if (!active) return false;
  try {
    const result = await active.messages.cancel(messageId);
    return result.cancelled > 0;
  } catch (error) {
    console.error(
      "[qstash] Cancellation failed:",
      error instanceof Error ? error.message : "",
    );
    return false;
  }
}

export type QstashVerification =
  | { ok: true; body: unknown }
  | { ok: false; status: 401; error: string };

/**
 * Verifies the HMAC signature and the exact destination URL. Checking the URL
 * prevents a signed message for another endpoint of the same account from being
 * replayed here. Signing keys never leave the server.
 */
export async function verifyQstashRequest(
  request: Request,
  path: string,
): Promise<QstashVerification> {
  const active = config();
  if (!active) {
    return { ok: false, status: 401, error: "QStash is not configured." };
  }
  const signature = request.headers.get("upstash-signature");
  if (!signature) {
    return { ok: false, status: 401, error: "Missing signature." };
  }
  const body = await request.text();
  if (body.length > 16_384) {
    return { ok: false, status: 401, error: "Payload too large." };
  }
  try {
    const receiver = new Receiver({
      currentSigningKey: active.currentSigningKey,
      nextSigningKey: active.nextSigningKey,
    });
    const valid = await receiver.verify({
      signature,
      body,
      url: qstashEndpoint(path),
    });
    if (!valid) {
      return { ok: false, status: 401, error: "Invalid signature." };
    }
    return { ok: true, body: JSON.parse(body) as unknown };
  } catch (error) {
    console.error(
      "[qstash] Verification failed:",
      error instanceof Error ? error.message : "",
    );
    return { ok: false, status: 401, error: "Invalid signature." };
  }
}
