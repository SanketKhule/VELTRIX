import "server-only";
import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value))
  .optional();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: optionalString,
  AUTH_SECRET: optionalString,
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,
  ADMIN_NOTIFICATION_EMAIL: optionalString,
  UPSTASH_REDIS_REST_URL: optionalString,
  UPSTASH_REDIS_REST_TOKEN: optionalString,
  CSP_REPORT_URI: optionalString,
});

export type ServerEnv = z.infer<typeof envSchema>;

function load(): ServerEnv {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Invalid environment configuration: ${keys.join(", ")}`);
  }
  return parsed.data;
}

export const env = load();

export const isProduction = env.NODE_ENV === "production";

export function rateLimitMax(fallback = 5): number {
  const raw = Number(process.env.RATE_LIMIT_MAX);
  if (!Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.min(1000, Math.floor(raw));
}

export function assertRuntimeEnv(): void {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (!isProduction) return;

  const problems: string[] = [];
  if (!env.DATABASE_URL) problems.push("DATABASE_URL");
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) {
    problems.push("AUTH_SECRET (32+ characters)");
  }
  const hasRedisUrl = Boolean(env.UPSTASH_REDIS_REST_URL);
  const hasRedisToken = Boolean(env.UPSTASH_REDIS_REST_TOKEN);
  if (hasRedisUrl !== hasRedisToken) {
    problems.push("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (set both or neither)");
  }
  if (problems.length > 0) {
    throw new Error(
      `Refusing to start with incomplete production security configuration: ${problems.join(", ")}.`,
    );
  }
}
