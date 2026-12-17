import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  kicker,
  title,
  description,
  action,
}: {
  kicker?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && (
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
            {kicker}
          </p>
        )}
        <h1 className="mt-2 font-heading text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[12px] font-semibold text-primary-foreground transition-all hover:brightness-110"
        >
          {action.label}
          <ArrowUpRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 sm:p-5",
        accent
          ? "border-primary/30 bg-primary/[0.06]"
          : "border-border bg-card/40",
      )}
    >
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 font-heading text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
        {value}
      </p>
      {hint && (
        <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

const statusStyles: Record<string, string> = {
  NEW: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  CONTACTED: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  QUALIFIED: "border-lime-500/30 bg-lime-500/10 text-lime-700 dark:text-lime-300",
  PROPOSAL_SENT: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  NEGOTIATING: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  ACCEPTED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECTED: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  COMPLETED: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  CLOSED: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  PENDING: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  APPROVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  FAILED: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  SENT: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  DELIVERED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  SCHEDULED: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  CONFIRMED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  CANCELLED: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  SKIPPED: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  PUBLISHED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  DRAFT: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  DISCOVERY: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  IN_PROGRESS: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  REVIEW: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  ON_HOLD: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  TODO: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  DONE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  BLOCKED: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  VERIFIED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  INCOME: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  EXPENSE: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  QUOTATION: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  INVOICE: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  CONTRACT: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em]",
        statusStyles[status] ?? "border-border bg-card text-muted-foreground",
      )}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-10 text-center">
      <p className="font-heading text-lg font-medium">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-[12px] transition-colors hover:border-foreground/30"
        >
          {action.label}
          <ArrowUpRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export function FormNotice({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  if (!error && !success) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3.5 py-2.5 text-[12px] leading-relaxed",
        error
          ? "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-300"
          : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      )}
    >
      {error ?? success}
    </p>
  );
}
