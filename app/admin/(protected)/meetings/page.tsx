import type { Metadata } from "next";
import { AdminPageHeader, StatCard } from "@/components/admin/admin-ui";
import {
  MeetingsTable,
  type MeetingAdminRow,
} from "@/components/admin/meetings-table";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Meetings" };
export const instant = false;

export default async function AdminMeetingsPage() {
  await requireAdmin();
  let rows: MeetingAdminRow[] = [];
  let counts = { total: 0, confirmed: 0, upcoming: 0, cancelled: 0 };
  let failed = false;

  try {
    const [meetings, total, confirmed, upcoming, cancelled] = await Promise.all([
      prisma.meeting.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          title: true,
          startsAt: true,
          timeZone: true,
          meetLink: true,
          calendarLink: true,
          status: true,
        },
        orderBy: { startsAt: "desc" },
      }),
      prisma.meeting.count(),
      prisma.meeting.count({ where: { status: "CONFIRMED" } }),
      prisma.meeting.count({
        where: { status: "CONFIRMED", startsAt: { gt: new Date() } },
      }),
      prisma.meeting.count({ where: { status: "CANCELLED" } }),
    ]);
    rows = meetings.map((meeting) => ({
      ...meeting,
      status: String(meeting.status),
      startsAt: meeting.startsAt.toISOString(),
    }));
    counts = { total, confirmed, upcoming, cancelled };
  } catch {
    failed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Scheduling"
        title="Meetings"
        description="Review Google Meet consultations, open calendar events, and cancel upcoming bookings."
        action={{ href: "/book", label: "Public booking page" }}
      />
      {failed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">
          Meeting data is unavailable. Confirm the latest database migration has been applied.
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total meetings" value={counts.total} />
            <StatCard label="Confirmed" value={counts.confirmed} />
            <StatCard label="Upcoming" value={counts.upcoming} accent={counts.upcoming > 0} />
            <StatCard label="Cancelled" value={counts.cancelled} />
          </div>
          <div className="rounded-2xl border border-border bg-card/30 p-4 sm:p-5">
            <MeetingsTable rows={rows} />
          </div>
        </>
      )}
    </div>
  );
}
