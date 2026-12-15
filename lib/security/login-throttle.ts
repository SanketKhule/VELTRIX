import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { sha256Hex } from "@/lib/security/token";

export const LOGIN_EMAIL_LIMIT = 5;
export const LOGIN_IP_LIMIT = 20;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function emailKey(email: string): string {
  return `login:email:${sha256Hex(email.trim().toLowerCase()).slice(0, 32)}`;
}

function ipKey(ip: string): string {
  return `login:ip:${ip}`;
}

export type LoginThrottleState = {
  limited: boolean;
  retryAfterSeconds: number;
};

export async function checkLoginThrottle(
  email: string,
  ip: string,
): Promise<LoginThrottleState> {
  const [byEmail, byIp] = await Promise.all([
    rateLimit(emailKey(email), LOGIN_EMAIL_LIMIT, LOGIN_WINDOW_MS, {
      consume: false,
    }),
    rateLimit(ipKey(ip), LOGIN_IP_LIMIT, LOGIN_WINDOW_MS, { consume: false }),
  ]);
  return {
    limited: !byEmail.ok || !byIp.ok,
    retryAfterSeconds: Math.max(
      byEmail.ok ? 0 : byEmail.retryAfterSeconds,
      byIp.ok ? 0 : byIp.retryAfterSeconds,
    ),
  };
}

export async function recordLoginFailure(email: string, ip: string): Promise<void> {
  await Promise.all([
    rateLimit(emailKey(email), LOGIN_EMAIL_LIMIT, LOGIN_WINDOW_MS),
    rateLimit(ipKey(ip), LOGIN_IP_LIMIT, LOGIN_WINDOW_MS),
  ]);
}

export async function clearLoginFailures(email: string, ip: string): Promise<void> {
  await Promise.all([resetRateLimit(emailKey(email)), resetRateLimit(ipKey(ip))]);
}
