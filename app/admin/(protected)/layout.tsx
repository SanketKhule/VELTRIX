import { Suspense } from "react";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { BrandLoader } from "@/components/site/brand-loader";

export const instant = false;

async function AdminGuard({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={<BrandLoader label="Verifying secure access" fullScreen />}
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
