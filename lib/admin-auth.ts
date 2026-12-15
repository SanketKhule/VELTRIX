import "server-only";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasRecentReauth } from "@/lib/security/reauth";

export type AdminUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: string;
};

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: string;
  sessionVersion?: number;
};

async function verifiedAdmin(): Promise<AdminUser | null> {
  await io();
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  if (!user?.id || user.role !== "ADMIN") return null;

  try {
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        sessionVersion: true,
      },
    });
    if (!record || record.role !== "ADMIN") return null;
    if (record.sessionVersion !== (user.sessionVersion ?? 0)) return null;
    return {
      id: record.id,
      name: record.name,
      email: record.email,
      role: record.role,
    };
  } catch (error) {
    // The dashboard must still render its database-unavailable state.
    console.error(
      "[admin-auth] Could not verify session against the database.",
      error instanceof Error ? error.message : "",
    );
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await verifiedAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function getAdmin(): Promise<AdminUser | null> {
  return verifiedAdmin();
}

export async function requireRecentReauth(admin: AdminUser): Promise<void> {
  if (!(await hasRecentReauth(admin.id))) {
    redirect("/admin/security?reauth=required");
  }
}

export function assertAdminResource<T extends { role: string }>(
  admin: AdminUser,
  resource: T | null,
): T {
  if (admin.role !== "ADMIN" || !resource) {
    redirect("/admin/login");
  }
  return resource;
}
