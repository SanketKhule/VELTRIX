"use client";

import { useMemo, useState } from "react";
import { Check, Search, Star, Trash2, X } from "lucide-react";
import {
  deleteFeedbackAction,
  moderateFeedbackAction,
} from "@/app/admin/(protected)/feedback/actions";
import { StatusBadge } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

export type FeedbackAdminRow = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  project: string;
  rating: number;
  message: string;
  status: string;
  featured: boolean;
  createdAt: string;
};

function date(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function ActionButton({
  action,
  label,
  children,
  dangerous,
}: {
  action: "APPROVE" | "REJECT" | "FEATURE" | "UNFEATURE";
  label: string;
  children: React.ReactNode;
  dangerous?: boolean;
}) {
  return (
    <button
      type="submit"
      name="action"
      value={action}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg border text-muted-foreground transition-colors",
        dangerous
          ? "border-red-500/20 hover:bg-red-500/10 hover:text-red-600"
          : "border-border hover:border-foreground/25 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function FeedbackManager({ rows }: { rows: FeedbackAdminRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [rating, setRating] = useState("ALL");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "ALL" && row.status !== status) return false;
      if (rating !== "ALL" && row.rating !== Number(rating)) return false;
      if (!term) return true;
      return [row.name, row.email, row.company, row.project, row.message]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(term));
    });
  }, [query, rating, rows, status]);

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label className="flex items-center gap-2 rounded-xl border border-border bg-background/30 px-3">
          <Search className="size-3.5 text-muted-foreground" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search feedback" className="h-10 min-w-0 flex-1 bg-transparent text-[12px] outline-none" />
        </label>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="field-input h-10 py-0 text-[12px]" aria-label="Filter feedback by status">
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="field-input h-10 py-0 text-[12px]" aria-label="Filter feedback by rating">
          <option value="ALL">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((row) => (
          <article key={row.id} className="rounded-2xl border border-border bg-card/35 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[14px] font-semibold">{row.name}</h2>
                  <StatusBadge status={row.status} />
                  {row.featured && <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-primary">Featured</span>}
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{row.email} · {row.company ? `${row.company} · ` : ""}{row.project} · {date(row.createdAt)}</p>
              </div>
              <div className="flex shrink-0 gap-0.5" aria-label={`${row.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((value) => <Star key={value} className="size-3.5 text-primary" fill={value <= row.rating ? "currentColor" : "none"} />)}
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[12.5px] leading-relaxed text-muted-foreground">{row.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <form action={moderateFeedbackAction} className="flex items-center gap-2">
                <input type="hidden" name="id" value={row.id} />
                {row.status !== "APPROVED" && <ActionButton action="APPROVE" label="Approve feedback"><Check className="size-3.5" /></ActionButton>}
                {row.status !== "REJECTED" && <ActionButton action="REJECT" label="Reject feedback" dangerous><X className="size-3.5" /></ActionButton>}
                {row.status === "APPROVED" && <ActionButton action={row.featured ? "UNFEATURE" : "FEATURE"} label={row.featured ? "Remove featured status" : "Feature feedback"}><Star className="size-3.5" fill={row.featured ? "currentColor" : "none"} /></ActionButton>}
              </form>
              <form action={deleteFeedbackAction} className="ml-auto">
                <input type="hidden" name="id" value={row.id} />
                <button type="submit" aria-label="Delete feedback" title="Delete feedback (recent re-authentication required)" className="inline-flex size-8 items-center justify-center rounded-lg border border-red-500/20 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-600"><Trash2 className="size-3.5" /></button>
              </form>
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="py-12 text-center text-[13px] text-muted-foreground">{rows.length ? "No feedback matches these filters." : "No feedback has been submitted yet."}</p>}
      </div>
    </div>
  );
}
