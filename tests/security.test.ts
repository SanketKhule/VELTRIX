import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TOTP, Secret } from "otpauth";

process.env.AUTH_SECRET ??= "test-secret-".padEnd(48, "x");

import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  checkPasswordPolicy,
} from "../lib/security/passwords";
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "../lib/security/headers";
import {
  createReauthToken,
  decryptSecret,
  encryptSecret,
  generateOpaqueToken,
  generateRecoveryCodes,
  hashOpaqueToken,
  hashRecoveryCode,
  safeEqual,
  sha256Hex,
  verifyReauthToken,
} from "../lib/security/token";
import {
  createTotpEnrollment,
  verifyRecoveryCode,
  verifyTotpCode,
} from "../lib/security/totp";
import {
  clientIpFromHeaders,
  rateLimit,
  resetRateLimit,
} from "../lib/rate-limit";
import {
  isSameOriginRequest,
  readJsonBody,
} from "../lib/security/api";
import {
  loginSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
} from "../lib/validation";

describe("password policy", () => {
  it("enforces minimum and maximum lengths", () => {
    assert.equal(MIN_PASSWORD_LENGTH, 12);
    assert.equal(checkPasswordPolicy("short").ok, false);
    assert.equal(
      checkPasswordPolicy("a".repeat(MAX_PASSWORD_LENGTH + 1)).ok,
      false,
    );
  });

  it("rejects common passwords and sequences", () => {
    assert.equal(checkPasswordPolicy("password1234").ok, false);
    assert.equal(checkPasswordPolicy("qwerty123456").ok, false);
    assert.equal(checkPasswordPolicy("aaaaaaaaaaaaaa").ok, false);
  });

  it("rejects names and email fragments", () => {
    const emailResult = checkPasswordPolicy("Asha.Verma-2026!", {
      email: "asha.verma@example.com",
    });
    assert.equal(emailResult.ok, false);
    const nameResult = checkPasswordPolicy("SanketKM-Garden-92", {
      name: "Sanket Khule",
    });
    assert.equal(nameResult.ok, false);
  });

  it("accepts a long, varied passphrase", () => {
    assert.equal(
      checkPasswordPolicy("Juniper-Lantern-42-Skyline").ok,
      true,
    );
  });
});

describe("token utilities", () => {
  it("hashes opaque tokens deterministically without storing the raw value", () => {
    const token = generateOpaqueToken();
    assert.notEqual(token, generateOpaqueToken());
    assert.equal(hashOpaqueToken(token), hashOpaqueToken(token));
    assert.notEqual(hashOpaqueToken(token), hashOpaqueToken(`${token}x`));
    assert.equal(sha256Hex("abc").length, 64);
  });

  it("compares strings safely", () => {
    assert.equal(safeEqual("abc", "abc"), true);
    assert.equal(safeEqual("abc", "abd"), false);
    assert.equal(safeEqual("abc", "abcd"), false);
  });

  it("encrypts and decrypts secrets with tamper detection", () => {
    const payload = encryptSecret("JBSWY3DPEHPK3PXP");
    assert.notEqual(payload, "JBSWY3DPEHPK3PXP");
    assert.equal(decryptSecret(payload), "JBSWY3DPEHPK3PXP");
    const parts = payload.split(".");
    const tampered = [parts[0], parts[1], parts[2], `${parts[3]}A`].join(".");
    assert.throws(() => decryptSecret(tampered));
  });

  it("issues short-lived reauth tokens bound to the user", () => {
    const token = createReauthToken("user_1");
    assert.equal(verifyReauthToken(token, "user_1"), true);
    assert.equal(verifyReauthToken(token, "user_2"), false);
    assert.equal(verifyReauthToken(undefined, "user_1"), false);
    assert.equal(
      verifyReauthToken(token, "user_1", Date.now() + 16 * 60 * 1000),
      false,
    );
  });

  it("generates formatted recovery codes and normalises hashes", () => {
    const codes = generateRecoveryCodes(3);
    assert.equal(codes.length, 3);
    for (const code of codes) {
      assert.match(code, /^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/);
    }
    assert.equal(
      hashRecoveryCode(codes[0].toLowerCase()),
      hashRecoveryCode(codes[0]),
    );
  });
});

describe("TOTP", () => {
  it("verifies a current code and rejects invalid input", () => {
    const enrollment = createTotpEnrollment("admin@example.com");
    const encrypted = encryptSecret(enrollment.secret);
    const totp = new TOTP({
      issuer: "VELTRIX",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: Secret.fromBase32(enrollment.secret),
    });
    const code = totp.generate();
    assert.equal(verifyTotpCode(encrypted, code), true);
    assert.equal(verifyTotpCode(encrypted, "000000"), false);
    assert.equal(verifyTotpCode(encrypted, "not-a-code"), false);
  });

  it("consumes recovery codes exactly once", () => {
    const codes = generateRecoveryCodes(2);
    const hashes = codes.map(hashRecoveryCode);
    const first = verifyRecoveryCode(codes[0], hashes);
    assert.equal(first.ok, true);
    if (!first.ok) return;
    assert.equal(first.remaining.length, 1);
    assert.equal(verifyRecoveryCode(codes[0], first.remaining).ok, false);
    assert.equal(verifyRecoveryCode(codes[1], first.remaining).ok, true);
  });
});

describe("security headers", () => {
  it("locks down framing, objects, and base URLs", () => {
    const csp = buildContentSecurityPolicy({ development: false });
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /form-action 'self'/);
    assert.doesNotMatch(csp, /frame-src/);
    assert.doesNotMatch(csp, /unsafe-eval/);
    assert.match(csp, /upgrade-insecure-requests/);
  });

  it("allows development tooling only in development", () => {
    const csp = buildContentSecurityPolicy({ development: true });
    assert.match(csp, /unsafe-eval/);
    assert.match(csp, /ws:/);
    assert.doesNotMatch(csp, /upgrade-insecure-requests/);
  });

  it("adds HSTS only in production", () => {
    const production = buildSecurityHeaders({ production: true });
    assert.match(production["Strict-Transport-Security"], /max-age=63072000/);
    assert.equal(production["X-Frame-Options"], "DENY");
    assert.equal(production["X-Content-Type-Options"], "nosniff");
    const development = buildSecurityHeaders({ production: false });
    assert.equal(development["Strict-Transport-Security"], undefined);
  });
});

describe("rate limiting", () => {
  it("consumes, blocks, peeks, and resets a window", async () => {
    const key = `test:${generateOpaqueToken(8)}`;
    const windowMs = 60_000;
    const first = await rateLimit(key, 2, windowMs);
    const second = await rateLimit(key, 2, windowMs);
    const third = await rateLimit(key, 2, windowMs);
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.equal(third.ok, false);
    assert.ok(third.retryAfterSeconds >= 1);

    const peek = await rateLimit(key, 2, windowMs, { consume: false });
    assert.equal(peek.ok, false);

    await resetRateLimit(key);
    const afterReset = await rateLimit(key, 2, windowMs);
    assert.equal(afterReset.ok, true);
  });

  it("extracts a validated client IP from trusted proxy headers", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.9, 10.0.0.1",
    });
    assert.equal(clientIpFromHeaders(headers), "203.0.113.9");
    assert.equal(
      clientIpFromHeaders(new Headers({ "x-real-ip": "198.51.100.7" })),
      "198.51.100.7",
    );
    assert.equal(
      clientIpFromHeaders(
        new Headers({ "x-forwarded-for": "not-an-ip" }),
      ),
      "unknown",
    );
  });
});

describe("API hardening", () => {
  it("accepts small JSON objects only", async () => {
    const ok = await readJsonBody(
      new Request("https://example.com/api", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Test" }),
      }),
    );
    assert.equal(ok.ok, true);

    const wrongType = await readJsonBody(
      new Request("https://example.com/api", {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: "hello",
      }),
    );
    assert.equal(wrongType.ok, false);
    if (!wrongType.ok) assert.equal(wrongType.response.status, 415);

    const oversized = await readJsonBody(
      new Request("https://example.com/api", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ value: "x".repeat(40 * 1024) }),
      }),
    );
    assert.equal(oversized.ok, false);
    if (!oversized.ok) assert.equal(oversized.response.status, 413);

    const invalid = await readJsonBody(
      new Request("https://example.com/api", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{not-json",
      }),
    );
    assert.equal(invalid.ok, false);
  });

  it("rejects cross-origin browser requests", () => {
    assert.equal(
      isSameOriginRequest(
        new Request("https://example.com/api", {
          headers: { origin: "https://example.com" },
        }),
      ),
      true,
    );
    assert.equal(
      isSameOriginRequest(
        new Request("https://example.com/api", {
          headers: { origin: "https://evil.example" },
        }),
      ),
      false,
    );
  });
});

describe("authentication schemas", () => {
  it("accepts optional MFA codes", () => {
    const result = loginSchema.safeParse({
      email: "ADMIN@Example.com",
      password: "Juniper-Lantern-42-Skyline",
      code: "123456",
    });
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.email, "admin@example.com");
  });

  it("requires matching reset passwords", () => {
    const mismatch = passwordResetSchema.safeParse({
      token: "a".repeat(40),
      password: "Juniper-Lantern-42-Skyline",
      confirmPassword: "Different-Lantern-42-Skyline",
    });
    assert.equal(mismatch.success, false);
  });

  it("validates reset request emails", () => {
    assert.equal(
      passwordResetRequestSchema.safeParse({ email: "not-an-email" }).success,
      false,
    );
    assert.equal(
      passwordResetRequestSchema.safeParse({
        email: "ADMIN@Example.com",
      }).success,
      true,
    );
  });
});
