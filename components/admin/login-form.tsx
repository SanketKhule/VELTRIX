"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const notice =
    searchParams.get("reset") === "1"
      ? "Password updated. Sign in with your new password and authenticator code."
      : searchParams.get("password") === "changed"
        ? "Password changed. Sign in again with your new password."
        : searchParams.get("reason") === "session"
          ? "Your session expired or was revoked. Sign in again."
          : searchParams.get("signedout") === "1"
            ? "You have been signed out."
            : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        code: code.trim() || undefined,
        redirect: false,
      });
      if (!result || result.error) {
        setError(
          "Incorrect credentials, missing verification code, or too many attempts.",
        );
        setSubmitting(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Sign in failed. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-border bg-card/60 text-primary">
          <LockKeyhole className="size-4" />
        </span>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            VELTRIX Command
          </p>
          <h1 className="font-heading text-xl font-medium tracking-[-0.02em]">
            Authorized sign in
          </h1>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-sky-500/25 bg-sky-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-sky-700 dark:text-sky-300"
        >
          {notice}
        </p>
      )}

      <div className="mt-8 space-y-4">
        <div>
          <label htmlFor="login-email" className="field-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="field-input"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={160}
          />
        </div>
        <div>
          <label htmlFor="login-password" className="field-label">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              className="field-input pr-11"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={200}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="login-code" className="field-label">
            Authenticator code{" "}
            <span className="font-normal text-muted-foreground">
              (if enabled)
            </span>
          </label>
          <input
            id="login-code"
            className="field-input font-mono tracking-[0.2em]"
            autoComplete="one-time-code"
            inputMode="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            maxLength={64}
            placeholder="6-digit code or recovery code"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        className="mt-6 w-full"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing in
          </>
        ) : (
          "Enter command center"
        )}
      </Button>

      <div className="mt-5 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to website
        </Link>
        <Link
          href="/admin/forgot-password"
          className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          Forgot password?
        </Link>
      </div>
    </form>
  );
}
