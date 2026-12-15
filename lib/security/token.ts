import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const VERSION = "v1";
const REAUTH_TTL_MS = 15 * 60 * 1000;

function secretKey(purpose: string): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be configured with at least 32 characters for cryptographic operations.",
    );
  }
  return createHash("sha256").update(`veltrix:${purpose}:${secret}`).digest();
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashOpaqueToken(token: string): string {
  return sha256Hex(`veltrix-token:${token}`);
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function generateOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secretKey("secret-box"), iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    VERSION,
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptSecret(payload: string): string {
  const [version, iv, tag, data] = payload.split(".");
  if (version !== VERSION || !iv || !tag || !data) {
    throw new Error("Invalid encrypted payload.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    secretKey("secret-box"),
    Buffer.from(iv, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(data, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

type ReauthPayload = {
  sub: string;
  exp: number;
};

function signReauth(body: string): string {
  return createHmac("sha256", secretKey("reauth")).update(body).digest("base64url");
}

export function createReauthToken(userId: string, now = Date.now()): string {
  const payload: ReauthPayload = { sub: userId, exp: now + REAUTH_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${signReauth(body)}`;
}

export function verifyReauthToken(
  token: string | undefined,
  userId: string,
  now = Date.now(),
): boolean {
  if (!token) return false;
  const [body, signature] = token.split(".");
  if (!body || !signature) return false;
  try {
    if (!safeEqual(signReauth(body), signature)) return false;
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as ReauthPayload;
    return payload.sub === userId && payload.exp > now;
  } catch {
    return false;
  }
}

export function generateRecoveryCodes(count = 10): string[] {
  return Array.from({ length: count }, () => {
    const raw = randomBytes(8).toString("hex").toUpperCase();
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  });
}

export function hashRecoveryCode(code: string): string {
  return sha256Hex(`veltrix-recovery:${code.trim().toUpperCase()}`);
}

export const reauthCookieName = "veltrix-reauth";
export const reauthTtlMs = REAUTH_TTL_MS;
