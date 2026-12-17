const globalStore = globalThis as unknown as {
  __veltrixRateLimit?: Map<string, number[]>;
  __veltrixRateLimitWarnedAt?: number;
};

const memoryStore: Map<string, number[]> =
  globalStore.__veltrixRateLimit ?? (globalStore.__veltrixRateLimit = new Map());

const MAX_KEYS = 5000;
const REDIS_TIMEOUT_MS = 1500;

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export type RateLimitOptions = {
  consume?: boolean;
  now?: number;
};

function sanitizeKey(key: string): string {
  return key.replace(/[^a-zA-Z0-9:_\-@.]/g, "_").slice(0, 200);
}

function memoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number,
  consume: boolean,
): RateLimitResult {
  const windowStart = now - windowMs;
  const existing = memoryStore.get(key) ?? [];
  const recent = existing.filter((timestamp) => timestamp > windowStart);

  const result: RateLimitResult = {
    ok: recent.length < limit,
    remaining: Math.max(0, limit - recent.length - (consume ? 1 : 0)),
    retryAfterSeconds: recent.length
      ? Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000))
      : 0,
  };

  if (result.ok && consume) {
    recent.push(now);
  }
  memoryStore.set(key, recent);

  if (memoryStore.size > MAX_KEYS) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey) memoryStore.delete(oldestKey);
  }

  return result;
}

const INCR_WITH_TTL_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
return {count, ttl}
`;

const PEEK_WITH_TTL_SCRIPT = `
local count = tonumber(redis.call('GET', KEYS[1]) or '0')
local ttl = redis.call('PTTL', KEYS[1])
return {count, ttl}
`;

type RedisConfig = { url: string; token: string };

function redisConfig(): RedisConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function warnRedisFailure(error: unknown): void {
  const now = Date.now();
  if (
    !globalStore.__veltrixRateLimitWarnedAt ||
    now - globalStore.__veltrixRateLimitWarnedAt > 60_000
  ) {
    globalStore.__veltrixRateLimitWarnedAt = now;
    console.warn(
      "[rate-limit] Distributed rate limiter unavailable — falling back to in-memory limiting.",
      error instanceof Error ? error.message : "",
    );
  }
}

async function redisRateLimit(
  config: RedisConfig,
  key: string,
  limit: number,
  windowMs: number,
  consume: boolean,
): Promise<RateLimitResult> {
  const command = consume
    ? ["EVAL", INCR_WITH_TTL_SCRIPT, "1", key, windowMs]
    : ["EVAL", PEEK_WITH_TTL_SCRIPT, "1", key];

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Redis responded with ${response.status}.`);
  }

  const payload = (await response.json()) as {
    result?: [number | string, number | string];
    error?: string;
  };
  if (payload.error || !Array.isArray(payload.result)) {
    throw new Error(payload.error ?? "Unexpected Redis response.");
  }

  const count = Number(payload.result[0]);
  const ttl = Number(payload.result[1]);
  if (!Number.isFinite(count)) {
    throw new Error("Unexpected Redis counter.");
  }

  return {
    ok: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfterSeconds: ttl > 0 ? Math.max(1, Math.ceil(ttl / 1000)) : Math.ceil(windowMs / 1000),
  };
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const now = options.now ?? Date.now();
  const consume = options.consume ?? true;
  const safeKey = sanitizeKey(key);
  const config = redisConfig();

  if (config) {
    try {
      return await redisRateLimit(config, `veltrix:rl:${safeKey}`, limit, windowMs, consume);
    } catch (error) {
      warnRedisFailure(error);
    }
  }

  return memoryRateLimit(safeKey, limit, windowMs, now, consume);
}

export async function resetRateLimit(key: string): Promise<void> {
  const safeKey = sanitizeKey(key);
  memoryStore.delete(safeKey);
  const config = redisConfig();
  if (!config) return;
  try {
    await fetch(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["DEL", `veltrix:rl:${safeKey}`]),
      cache: "no-store",
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
  } catch (error) {
    warnRedisFailure(error);
  }
}

function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.split(",")[0]?.trim() ?? "";
  if (!value) return null;
  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    value = end > 0 ? value.slice(1, end) : value;
  } else if (value.includes(":") && value.split(":").length === 2) {
    value = value.split(":")[0] ?? value;
  }
  if (value.length > 64) return null;
  if (!/^[0-9a-fA-F:.]+$/.test(value)) return null;
  return value.toLowerCase();
}

export function clientIpFromHeaders(headers: Headers): string {
  const forwarded =
    normalizeIp(headers.get("x-nf-client-connection-ip")) ??
    normalizeIp(headers.get("x-real-ip")) ??
    normalizeIp(headers.get("cf-connecting-ip")) ??
    normalizeIp(headers.get("x-forwarded-for"));
  return forwarded ?? "unknown";
}

export function formatRetryAfter(seconds: number): string {
  return String(Math.max(1, Math.ceil(seconds)));
}
