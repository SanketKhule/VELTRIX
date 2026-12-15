import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { AdminNav } from "@/components/admin/admin-nav";
import { signOutAction } from "@/app/admin/actions";
import type { AdminUser } from "@/lib/admin-auth";

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminUser;
  children: ReactNode;
}) {
  const initials =
    admin.name
      ?.split(" ")
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "VX";

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-[linear-gradient(180deg,color-mix(in_srgb,var(--card)_65%,transparent),transparent_46%)] p-5 backdrop-blur-xl lg:flex">
          <Logo />
          <p className="mt-6 px-1 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            VELTRIX Command
          </p>
          <div className="mt-3">
            <AdminNav />
          </div>

          <div className="mt-auto space-y-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              View live site
              <ArrowUpRight className="size-3.5" />
            </Link>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-[10px] text-primary">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium">
                  {admin.name ?? "Administrator"}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  {admin.email}
                </p>
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                >
                  <LogOut className="size-4" />
                </button>
              </form>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl lg:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <Logo compact />
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  target="_blank"
                  className="rounded-full border border-border px-3 py-1.5 text-[11px] text-muted-foreground"
                >
                  View site
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] text-muted-foreground"
                  >
                    <LogOut className="size-3.5" />
                    Sign out
                  </button>
                </form>
              </div>
            </div>
            <div className="px-3 pb-2">
              <AdminNav />
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
