"use client";

import { useMemo, useState } from "react";
import { CalendarX2, Search, Video } from "lucide-react";
import { cancelMeetingAction } from "@/app/admin/(protected)/meetings/actions";
import { StatusBadge } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

export type MeetingAdminRow = {
  id: string;
  name: string;
  email: string;
  title: string;
  startsAt: string;
  timeZone: string;
  meetLink: string;
  calendarLink: string | null;
  status: string;
};

function dateTime(value: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone,
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleString("en-IN");
  }
}

export function MeetingsTable({ rows }: { rows: MeetingAdminRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "ALL" && row.status !== status) return false;
      if (!term) return true;
      return [row.name, row.email, row.title].some((value) =>
        value.toLowerCase().includes(term),
      );
    });
  }, [query, rows, status]);

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="flex items-center gap-2 rounded-xl border border-border bg-background/30 px-3">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search meetings"
            className="h-10 min-w-0 flex-1 bg-transparent text-[12px] outline-none"
          />
        </label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="field-input h-10 py-0 text-[12px]"
          aria-label="Filter meetings by status"
        >
          <option value="ALL">All statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-[13px] text-muted-foreground">
          {rows.length ? "No meetings match these filters." : "No meetings have been booked yet."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="border-b border-border bg-card/40 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Client</th>
                <th scope="col" className="px-4 py-3">Topic</th>
                <th scope="col" className="px-4 py-3">Starts at</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((row) => (
                <tr key={row.id} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-medium">{row.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{row.email}</p>
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3" title={row.title}>{row.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{dateTime(row.startsAt, row.timeZone)}</td>
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={row.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open Google Meet for ${row.name}`}
                        title="Open Google Meet"
                        className={cn(
                          "inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors",
                          row.status === "CANCELLED" && "pointer-events-none opacity-40",
                        )}
                      >
                        <Video className="size-3.5" />
                      </a>
                      {row.status === "CONFIRMED" && (
                        <form
                          action={cancelMeetingAction}
                          onSubmit={(event) => {
                            if (!window.confirm(`Cancel the meeting with ${row.name}?`)) {
                              event.preventDefault();
                            }
                          }}
                        >
                          <input type="hidden" name="id" value={row.id} />
                          <button
                            type="submit"
                            aria-label={`Cancel meeting with ${row.name}`}
                            title="Cancel meeting (recent re-authentication required)"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-red-500/20 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-600"
                          >
                            <CalendarX2 className="size-3.5" />
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
