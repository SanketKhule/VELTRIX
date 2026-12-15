import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/password-reset-forms";
import { BrandLoader } from "@/components/site/brand-loader";
import { Logo } from "@/components/site/logo";
import { findValidResetToken } from "@/lib/security/password-reset";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : null;

  let valid = false;
  if (token) {
    try {
      valid = Boolean(await findValidResetToken(token));
    } catch {
      valid = false;
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-border lg:block">
        <div className="mesh" aria-hidden="true" />
        <div className="aurora-field absolute inset-0" aria-hidden="true" />
        <div className="grid-lines absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo />
          <div className="max-w-md">
            <p className="kicker">Recovery</p>
            <p className="mt-5 font-heading text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              A new key.
              <br />
              <span className="editorial aurora-text">The same fortress.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Choosing a new password revokes every active session and reset
              link for this account.
            </p>
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            VELTRIX — Command Center
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <Suspense fallback={<BrandLoader label="Verifying reset link" />}>
          {valid && token ? (
            <ResetPasswordForm token={token} />
          ) : (
            <div className="w-full max-w-sm">
              <h1 className="font-heading text-xl font-medium tracking-[-0.02em]">
                This link is no longer valid
              </h1>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Reset links expire after 30 minutes and can only be used once.
                Request a new link to continue.
              </p>
              <Link
                href="/admin/forgot-password"
                className="mt-6 inline-flex rounded-full bg-primary px-4 py-2.5 text-[12px] font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                Request a new link
              </Link>
            </div>
          )}
        </Suspense>
      </div>
    </div>
  );
}
