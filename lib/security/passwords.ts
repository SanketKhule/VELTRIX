import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 200;

const COMMON_PASSWORDS = new Set(
  [
    "123456789012",
    "1234567890123",
    "password1234",
    "password12345",
    "qwertyuiop12",
    "administrator",
    "administrator1",
    "letmein12345",
    "welcome12345",
    "changeme1234",
    "iloveyou1234",
    "abc123456789",
    "password123!",
    "Password123!",
    "P@ssw0rd1234",
    "qwerty123456",
    "1q2w3e4r5t6y",
    "1234567890ab",
    "adminadmin12",
    "admin1234567",
    "superadmin12",
    "trustno1trustno1",
    "monkey123456",
    "dragon123456",
    "sunshine1234",
    "princess1234",
    "football1234",
    "baseball1234",
    "shadow123456",
    "master123456",
    "michael12345",
  ].map((value) => value.toLowerCase()),
);

const SEQUENCES = [
  "0123456789",
  "9876543210",
  "abcdefghijklmnopqrstuvwxyz",
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
];

function normalize(password: string): string {
  return password.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function checkPasswordPolicy(
  password: string,
  context: { email?: string | null; name?: string | null } = {},
): { ok: true } | { ok: false; message: string } {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: `Use at most ${MAX_PASSWORD_LENGTH} characters.`,
    };
  }

  const normalized = normalize(password);
  if (!normalized) {
    return { ok: false, message: "Use a mix of letters, numbers, or symbols." };
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase()) || COMMON_PASSWORDS.has(normalized)) {
    return {
      ok: false,
      message: "This password is too common. Choose something less predictable.",
    };
  }
  if (/^(.)\1+$/.test(normalized)) {
    return { ok: false, message: "Avoid repeating the same character." };
  }
  for (const sequence of SEQUENCES) {
    if (normalized.length >= 8 && (sequence.includes(normalized) || normalized.includes(sequence.slice(0, 8)))) {
      return {
        ok: false,
        message: "Avoid keyboard or alphabet sequences.",
      };
    }
  }

  const emailLocal = context.email?.split("@")[0]?.toLowerCase();
  if (emailLocal && emailLocal.length >= 3 && normalized.includes(normalize(emailLocal))) {
    return {
      ok: false,
      message: "Do not reuse your email address inside the password.",
    };
  }
  if (context.name) {
    const nameTokens = context.name
      .toLowerCase()
      .split(/\s+/)
      .filter((token) => token.length >= 3);
    if (nameTokens.some((token) => normalized.includes(normalize(token)))) {
      return {
        ok: false,
        message: "Do not reuse your name inside the password.",
      };
    }
  }

  return { ok: true };
}

export const passwordPolicySchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`)
  .max(MAX_PASSWORD_LENGTH, `Use at most ${MAX_PASSWORD_LENGTH} characters`)
  .superRefine((value, ctx) => {
    const result = checkPasswordPolicy(value);
    if (!result.ok) {
      ctx.addIssue({ code: "custom", message: result.message });
    }
  });
