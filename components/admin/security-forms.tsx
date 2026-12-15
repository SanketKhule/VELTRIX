"use client";

import { useState } from "react";
import {
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  ShieldOff,
  Smartphone,
} from "lucide-react";
import {
  beginMfaEnrollmentAction,
  changePasswordAction,
  confirmMfaEnrollmentAction,
  disableMfaAction,
  logoutAllDevicesAction,
  reauthAction,
  regenerateRecoveryCodesAction,
} from "@/app/admin/(protected)/security/actions";
import { useActionState } from "react";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

const CODE_CLASS =
  "field-input font-mono tracking-[0.18em] uppercase";

export function ReauthForm({ mfaEnabled }: { mfaEnabled: boolean }) {
  const [state, action, pending] = useActionState(reauthAction, null);

  return (
    <form id="reauth" action={action} className="space-y-4">
      <div>
        <label htmlFor="reauth-password" className="field-label">
          Current password
        </label>
        <input
          id="reauth-password"
          name="password"
          type="password"
          className="field-input"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      </div>
      {mfaEnabled && (
        <div>
          <label htmlFor="reauth-code" className="field-label">
            Authenticator or recovery code
          </label>
          <input
            id="reauth-code"
            name="code"
            className={CODE_CLASS}
            inputMode="text"
            autoComplete="one-time-code"
            required
            maxLength={64}
            placeholder="123456 or XXXX-XXXX-XXXX-XXXX"
          />
        </div>
      )}
      <FormNotice error={state?.error} success={state?.success} />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Confirming
          </>
        ) : (
          <>
            <LockKeyhole className="size-4" />
            Confirm recent authentication
          </>
        )}
      </Button>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Confirmation lasts 15 minutes and is required for deleting content,
        disabling two-factor authentication, rotating recovery codes, changing
        the password, and revoking sessions.
      </p>
    </form>
  );
}

export function MfaManager({ enabled }: { enabled: boolean }) {
  const [beginState, beginAction, beginPending] = useActionState(
    beginMfaEnrollmentAction,
    null,
  );
  const [confirmState, confirmAction, confirmPending] = useActionState(
    confirmMfaEnrollmentAction,
    null,
  );
  const [disableState, disableAction, disablePending] = useActionState(
    disableMfaAction,
    null,
  );
  const [recoveryState, recoveryAction, recoveryPending] = useActionState(
    regenerateRecoveryCodesAction,
    null,
  );
  const [copied, setCopied] = useState(false);

  const recoveryCodes =
    confirmState?.recoveryCodes ?? recoveryState?.recoveryCodes ?? null;
  const showEnrollment = !enabled && Boolean(beginState?.enrollment);

  async function copyCodes() {
    if (!recoveryCodes) return;
    try {
      await navigator.clipboard.writeText(recoveryCodes.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-background/50 text-primary">
          <Smartphone className="size-4" />
        </span>
        <div>
          <p className="text-[13px] font-medium">Authenticator app (TOTP)</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            {enabled
              ? "Enabled. A rotating 6-digit code is required at every sign-in, alongside your password."
              : "Add a second factor so a stolen password alone cannot unlock the dashboard."}
          </p>
        </div>
      </div>

      {!enabled && !showEnrollment && (
        <form action={beginAction}>
          <Button type="submit" variant="outline" disabled={beginPending}>
            {beginPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Generating secret
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" />
                Set up two-factor authentication
              </>
            )}
          </Button>
          <FormNotice error={beginState?.error} success={beginState?.success} />
        </form>
      )}

      {showEnrollment && beginState?.enrollment && (
        <div className="space-y-4 rounded-xl border border-border bg-background/40 p-4">
          <div>
            <p className="field-label">Setup secret</p>
            <code className="mt-1 block break-all rounded-lg border border-border bg-card px-3 py-2 font-mono text-[12px]">
              {beginState.enrollment.secret}
            </code>
          </div>
          <div>
            <p className="field-label">Or paste this URI into the app</p>
            <code className="mt-1 block break-all rounded-lg border border-border bg-card px-3 py-2 font-mono text-[10.5px] text-muted-foreground">
              {beginState.enrollment.uri}
            </code>
          </div>
          <form action={confirmAction} className="space-y-3">
            <div>
              <label htmlFor="mfa-confirm-code" className="field-label">
                Current 6-digit code
              </label>
              <input
                id="mfa-confirm-code"
                name="code"
                className={CODE_CLASS}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                minLength={6}
                maxLength={6}
                required
                placeholder="123456"
              />
            </div>
            <FormNotice error={confirmState?.error} />
            <Button type="submit" disabled={confirmPending}>
              {confirmPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Verifying
                </>
              ) : (
                "Confirm and enable"
              )}
            </Button>
          </form>
        </div>
      )}

      {enabled && (
        <div className="flex flex-wrap gap-2">
          <form action={recoveryAction}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              disabled={recoveryPending}
            >
              {recoveryPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              New recovery codes
            </Button>
          </form>
          <form
            action={disableAction}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  "Disable two-factor authentication? A password alone will unlock the dashboard.",
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <Button type="submit" variant="outline" size="sm" disabled={disablePending}>
              {disablePending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ShieldOff className="size-4" />
              )}
              Disable 2FA
            </Button>
          </form>
        </div>
      )}

      {recoveryCodes && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4">
          <p className="text-[12px] font-medium">
            Save these recovery codes now — they are shown once.
          </p>
          <pre className="mt-3 grid grid-cols-1 gap-1 font-mono text-[12px] leading-relaxed sm:grid-cols-2">
            {recoveryCodes.map((code) => (
              <span key={code}>{code}</span>
            ))}
          </pre>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={copyCodes}
          >
            {copied ? "Copied" : "Copy all codes"}
          </Button>
        </div>
      )}

      <FormNotice error={disableState?.error} success={disableState?.success} />
      <FormNotice error={recoveryState?.error} success={recoveryState?.success} />
    </div>
  );
}

export function PasswordChangeForm() {
  const [state, action, pending] = useActionState(changePasswordAction, null);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="change-current" className="field-label">
          Current password
        </label>
        <input
          id="change-current"
          name="currentPassword"
          type="password"
          className="field-input"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      </div>
      <div>
        <label htmlFor="change-new" className="field-label">
          New password
        </label>
        <input
          id="change-new"
          name="newPassword"
          type="password"
          className="field-input"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={200}
        />
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          At least 12 characters. Avoid names, email fragments, common
          passwords, and keyboard sequences.
        </p>
      </div>
      <div>
        <label htmlFor="change-confirm" className="field-label">
          Confirm new password
        </label>
        <input
          id="change-confirm"
          name="confirmPassword"
          type="password"
          className="field-input"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={200}
        />
      </div>
      <FormNotice error={state?.error} />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Updating password
          </>
        ) : (
          <>
            <KeyRound className="size-4" />
            Change password
          </>
        )}
      </Button>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Changing your password signs out every session, including this one.
      </p>
    </form>
  );
}

export function SessionsCard({ reauthActive }: { reauthActive: boolean }) {
  return (
    <div className="space-y-4">
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Revoke every issued session immediately. Useful after a lost device,
        suspected compromise, or team change.
      </p>
      <form
        action={logoutAllDevicesAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              "Sign out every session, including this one?",
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <Button
          type="submit"
          variant="outline"
          disabled={!reauthActive}
          title={
            reauthActive
              ? undefined
              : "Confirm recent authentication first"
          }
        >
          <LockKeyhole className="size-4" />
          Sign out all devices
        </Button>
      </form>
      {!reauthActive && (
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
          Recent authentication required — use the confirmation panel above.
        </p>
      )}
    </div>
  );
}
