import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/admin/password-reset-forms";
import { BrandLoader } from "@/components/site/brand-loader";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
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
              Regain access,
              <br />
              <span className="editorial aurora-text">without shortcuts.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Reset links are single-use, expire in 30 minutes, and never bypass
              two-factor authentication.
            </p>
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            VELTRIX — Command Center
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <Suspense fallback={<BrandLoader label="Preparing recovery" />}>
          <ForgotPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
