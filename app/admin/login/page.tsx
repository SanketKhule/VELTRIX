import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";
import { BrandLoader } from "@/components/site/brand-loader";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export const instant = false;

async function LoginGate() {
  await io();
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-border lg:block">
        <div className="mesh" aria-hidden="true" />
        <div
          className="aurora-field absolute inset-0"
          aria-hidden="true"
        />
        <div className="grid-lines absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo />
          <div className="max-w-md">
            <p className="kicker">Restricted area</p>
            <p className="mt-5 font-heading text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              The company,
              <br />
              <span className="editorial aurora-text">behind the curtain.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Manage leads, estimates, portfolio projects, services, pricing,
              and public site settings. Authorised access only.
            </p>
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            VELTRIX — Command Center
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <Suspense
          fallback={<BrandLoader label="Opening command center" />}
        >
          <LoginGate />
        </Suspense>
      </div>
    </div>
  );
}
