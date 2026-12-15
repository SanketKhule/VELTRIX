"use client";

import Link from "next/link";
import { Loader2, MailCheck, ShieldCheck } from "lucide-react";
import {
  requestPasswordResetAction,
  resetPasswordAction,
} from "@/app/admin/password-reset/actions";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordResetAction,
    null,
  );

  if (state?.success) {
    return (
      <div className="w-full max-w-sm">
        <span className="grid size-11 place-items-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <MailCheck className="size-5" />
        </span>
        <h1 className="mt-5 font-heading text-xl font-medium tracking-[-0.02em]">
          Check your inbox
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          {state.success}
        </p>
        <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
          The link expires in 30 minutes and works once. You will still need
          your authenticator code at sign-in if two-factor authentication is
          enabled.
        </p>
        <Link
          href="/admin/login"
          className="mt-6 inline-flex text-[12px] text-foreground underline decoration-border underline-offset-4 hover:text-primary"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="w-full max-w-sm">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-border bg-card/60 text-primary">
          <ShieldCheck className="size-4" />
        </span>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Account recovery
          </p>
          <h1 className="font-heading text-xl font-medium tracking-[-0.02em]">
            Reset your password
          </h1>
        </div>
      </div>

      <p className="mt-5 text-[12.5px] leading-relaxed text-muted-foreground">
        Enter the email address for your admin account. If it matches an
        account, a single-use reset link will be sent.
      </p>

      <div className="mt-6">
        <label htmlFor="forgot-email" className="field-label">
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          className="field-input"
          autoComplete="username"
          required
          maxLength={160}
        />
      </div>

      {state?.error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        className="mt-6 w-full"
        disabled={pending}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending reset link
          </>
        ) : (
          "Send reset link"
        )}
      </Button>

      <Link
        href="/admin/login"
        className="mt-6 inline-flex text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, null);

  return (
    <form action={action} noValidate className="w-full max-w-sm">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-border bg-card/60 text-primary">
          <ShieldCheck className="size-4" />
        </span>
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Account recovery
          </p>
          <h1 className="font-heading text-xl font-medium tracking-[-0.02em]">
            Choose a new password
          </h1>
        </div>
      </div>

      <input type="hidden" name="token" value={token} />

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="reset-password" className="field-label">
            New password
          </label>
          <input
            id="reset-password"
            name="password"
            type="password"
            className="field-input"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={200}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            At least 12 characters. Avoid names, email fragments, common
            passwords, or keyboard sequences.
          </p>
        </div>
        <div>
          <label htmlFor="reset-confirm" className="field-label">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            name="confirmPassword"
            type="password"
            className="field-input"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={200}
          />
        </div>
      </div>

      {state?.error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        className="mt-6 w-full"
        disabled={pending}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Updating password
          </>
        ) : (
          "Update password"
        )}
      </Button>

      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        Updating your password signs out every existing session. If
        two-factor authentication is enabled, you will still need your
        authenticator code.
      </p>
    </form>
  );
}
