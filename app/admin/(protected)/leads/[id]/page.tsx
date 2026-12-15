import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calculator,
  CalendarClock,
  Loader2,
  Mail,
  MessageSquare,
} from "lucide-react";
import { AdminPageHeader, StatusBadge } from "@/components/admin/admin-ui";
import { LeadEditor } from "@/components/admin/lead-editor";
import { EmailManagement } from "@/components/admin/email-management";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { projectTypeLabel } from "@/lib/pricing";
import { consultationCalendarUrl, getBookingConfig } from "@/lib/booking";

export const metadata: Metadata = { title: "Lead detail" };

export const instant = false;

type Breakdown = {
  selection?: {
    uiux?: string;
    delivery?: string;
    addOns?: string[];
    maintenance?: boolean;
  };
  quote?: {
    lines?: { label: string; amount: number }[];
    timelineWeeksMin?: number;
    timelineWeeksMax?: number;
    monthlyMaintenance?: number;
  };
};

function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function formatMoney(amount: number, currency: string): string {
  const divisor = currency === "USD" ? 84 : 1;
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount / divisor);
}

async function loadLead(id: string) {
  try {
    return await prisma.lead.findUnique({
      where: { id },
      include: {
        estimate: true,
        emailEvents: { orderBy: { createdAt: "desc" } },
      },
    });
  } catch {
    return null;
  }
}

async function LeadDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const lead = await loadLead(id);

  if (!lead) notFound();

  const booking = await getBookingConfig();
  const consultationUrl = booking
    ? consultationCalendarUrl(booking.url, {
        name: lead.name,
        email: lead.email,
        service: lead.service ?? undefined,
      })
    : null;

  const estimate = lead.estimate;
  const breakdown = (estimate?.breakdown ?? null) as Breakdown | null;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/leads"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All leads
      </Link>

      <AdminPageHeader
        kicker={`Received ${formatDateTime(lead.createdAt)}`}
        title={lead.name}
        description={lead.company ?? lead.email}
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={lead.status} />
        <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
          Source · {lead.source}
        </span>
        {estimate && (
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-primary">
            Has estimate
          </span>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-muted-foreground" />
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                Project brief
              </p>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90">
              {lead.message}
            </p>
          </div>

          {estimate && (
            <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Calculator className="size-4 text-muted-foreground" />
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    Estimate snapshot
                  </p>
                </div>
                <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  {formatDateTime(estimate.createdAt)}
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background/40 p-3.5">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    Project
                  </p>
                  <p className="mt-1 text-[13px] font-medium">
                    {projectTypeLabel(estimate.projectType)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {estimate.pages} pages / screens
                    {breakdown?.selection?.delivery === "priority"
                      ? " · priority"
                      : ""}
                    {breakdown?.selection?.maintenance ? " · maintenance" : ""}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/40 p-3.5">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    Range
                  </p>
                  <p className="mt-1 text-[13px] font-medium tabular-nums">
                    {formatMoney(estimate.totalMin, estimate.currency)} –{" "}
                    {formatMoney(estimate.totalMax, estimate.currency)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {breakdown?.quote?.timelineWeeksMin ?? "—"}–
                    {breakdown?.quote?.timelineWeeksMax ?? "—"} weeks indicative
                  </p>
                </div>
              </div>

              {breakdown?.quote?.lines && breakdown.quote.lines.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-border pt-4">
                  {breakdown.quote.lines.map((line) => (
                    <li
                      key={line.label}
                      className="flex items-center justify-between gap-4 text-[12px]"
                    >
                      <span className="text-muted-foreground">{line.label}</span>
                      <span className="tabular-nums">
                        {formatMoney(line.amount, estimate.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {breakdown?.selection?.addOns &&
                breakdown.selection.addOns.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-4">
                    {breakdown.selection.addOns.map((addOn) => (
                      <span
                        key={addOn}
                        className="rounded-full border border-border px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted-foreground"
                      >
                        {addOn.replaceAll("-", " ")}
                      </span>
                    ))}
                  </div>
                )}
            </div>
          )}

          <LeadEditor leadId={lead.id} status={lead.status} notes={lead.notes} />
          <EmailManagement
            leadId={lead.id}
            remindersPaused={lead.remindersPaused}
            optedOut={Boolean(lead.remindersOptedOutAt)}
            events={lead.emailEvents}
          />
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card/40 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              Consultation
            </p>
            {consultationUrl ? (
              <>
                <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                  {booking?.isGoogleCalendar
                    ? "Google Calendar booking is configured."
                    : "A booking link is configured; the calendar draft opens Google Calendar."}
                </p>
                <a
                  href={consultationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[12px] font-semibold text-primary-foreground transition-all hover:brightness-110"
                >
                  <CalendarClock className="size-3.5" />
                  Prepare Google Calendar invite
                </a>
                {booking && (
                  <p className="mt-2 truncate font-mono text-[9px] text-muted-foreground" title={booking.url}>
                    Source · {booking.source}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                No booking URL configured. Add one in Settings or set
                NEXT_PUBLIC_BOOKING_URL.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card/40 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              Contact
            </p>
            <dl className="mt-4 space-y-3 text-[12.5px]">
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Email
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex items-center gap-1.5 text-foreground underline decoration-border underline-offset-4 hover:text-primary"
                  >
                    <Mail className="size-3.5" />
                    {lead.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Phone / WhatsApp
                </dt>
                <dd className="mt-0.5">{lead.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Company
                </dt>
                <dd className="mt-0.5">{lead.company ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Service
                </dt>
                <dd className="mt-0.5">{lead.service ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Budget
                </dt>
                <dd className="mt-0.5">{lead.budget ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Deadline
                </dt>
                <dd className="mt-0.5">{lead.deadline ?? "—"}</dd>
              </div>
            </dl>
            <a
              href={`mailto:${lead.email}?subject=${encodeURIComponent("Your project enquiry — VELTRIX")}`}
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[12px] font-semibold text-primary-foreground transition-all hover:brightness-110"
            >
              <Mail className="size-3.5" />
              Reply by email
            </a>
          </div>

          <div className="rounded-2xl border border-border bg-card/40 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              Record
            </p>
            <dl className="mt-4 space-y-2.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
              <div className="flex items-center justify-between gap-3">
                <dt>Lead ID</dt>
                <dd className="text-foreground">{lead.id.slice(0, 10)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>Created</dt>
                <dd className="text-foreground">{formatDateTime(lead.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>Updated</dt>
                <dd className="text-foreground">{formatDateTime(lead.updatedAt)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function AdminLeadDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading lead
        </div>
      }
    >
      <LeadDetail {...props} />
    </Suspense>
  );
}
