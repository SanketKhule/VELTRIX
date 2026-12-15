import { TOTP, Secret } from "otpauth";
import {
  decryptSecret,
  encryptSecret,
  hashRecoveryCode,
  generateRecoveryCodes,
  safeEqual,
} from "@/lib/security/token";

const ISSUER = "VELTRIX";
const PERIOD_SECONDS = 30;
const DIGITS = 6;

export type TotpEnrollment = {
  secret: string;
  uri: string;
};

export function createTotpEnrollment(email: string): TotpEnrollment {
  const secret = new Secret({ size: 20 });
  const totp = new TOTP({
    issuer: ISSUER,
    label: email,
    algorithm: "SHA1",
    digits: DIGITS,
    period: PERIOD_SECONDS,
    secret,
  });
  return {
    secret: secret.base32,
    uri: totp.toString(),
  };
}

export function verifyTotpCode(encryptedSecret: string, code: string): boolean {
  const normalized = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  try {
    const secret = decryptSecret(encryptedSecret);
    const totp = new TOTP({
      issuer: ISSUER,
      algorithm: "SHA1",
      digits: DIGITS,
      period: PERIOD_SECONDS,
      secret: Secret.fromBase32(secret),
    });
    const delta = totp.validate({ token: normalized, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

export function verifyRecoveryCode(
  code: string,
  hashes: string[],
): { ok: true; remaining: string[] } | { ok: false } {
  const candidate = hashRecoveryCode(code);
  const match = hashes.find((hash) => safeEqual(hash, candidate));
  if (!match) return { ok: false };
  return { ok: true, remaining: hashes.filter((hash) => hash !== match) };
}

export function generateRecoveryCodeSet(): {
  codes: string[];
  hashes: string[];
} {
  const codes = generateRecoveryCodes(10);
  return { codes, hashes: codes.map(hashRecoveryCode) };
}

export { encryptSecret, decryptSecret };
