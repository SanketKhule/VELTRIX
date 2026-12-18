"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { StatusBadge } from "@/components/admin/admin-ui";
import { leadStatusValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

export type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  budget: string | null;
  status: string;
  source: string;
  createdAt: string;
  hasEstimate: boolean;
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function LeadsTable({ leads }: { leads: LeadRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (status !== "ALL" && lead.status !== status) return false;
      if (!term) return true;
      return [lead.name, lead.email, lead.phone, lead.company, lead.service]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term));
    });
  }, [leads, query, status]);

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, phone…"
            className="field-input h-10 py-0 pl-9 text-[13px]"
            aria-label="Search leads"
          />
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="lead-status-filter"
            className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground"
          >
            Status
          </label>
          <select
            id="lead-status-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="field-input h-10 w-auto py-0 pr-8 text-[12px]"
          >
            <option value="ALL">All</option>
            {leadStatusValues.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <th className="py-3 pl-2 font-normal">Lead</th>
              <th className="py-3 font-normal">Interest</th>
              <th className="py-3 font-normal">Status</th>
              <th className="py-3 font-normal">Source</th>
              <th className="py-3 font-normal">Received</th>
              <th className="py-3 pr-2 font-normal">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((lead) => (
              <tr
                key={lead.id}
                className="group border-b border-border transition-colors hover:bg-card/40"
              >
                <td className="py-3.5 pl-2">
                  <Link href={`/admin/leads/${lead.id}`} className="block">
                    <span className="block text-[13px] font-medium group-hover:text-primary">
                      {lead.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {lead.email}
                    </span>
                    {(lead.phone || lead.company) && (
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {lead.phone ?? ""}
                        {lead.phone && lead.company ? " · " : ""}
                        {lead.company ?? ""}
                      </span>
                    )}
                  </Link>
                </td>
                <td className="py-3.5 text-[12px] text-muted-foreground">
                  {lead.service ?? "—"}
                  {lead.hasEstimate && (
                    <span className="ml-2 rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-primary">
                      Estimate
                    </span>
                  )}
                </td>
                <td className="py-3.5">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="py-3.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                  {lead.source}
                </td>
                <td className="py-3.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                  {formatDate(lead.createdAt)}
                </td>
                <td className="py-3.5 pr-2 text-right">
                  <Link
                    href={`/admin/leads/${lead.id}`}
                    aria-label={`Open ${lead.name}`}
                    className={cn(
                      "inline-grid size-7 place-items-center rounded-lg border border-transparent text-muted-foreground transition-colors",
                      "group-hover:border-border group-hover:text-foreground",
                    )}
                  >
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-[13px] text-muted-foreground">
          {leads.length === 0
            ? "No leads yet. New submissions will appear here."
            : "No leads match this filter."}
        </p>
      )}
    </div>
  );
}
