import type { Metadata } from "next";
import { AdminPageHeader, StatCard } from "@/components/admin/admin-ui";
import {
  FeedbackManager,
  type FeedbackAdminRow,
} from "@/components/admin/feedback-manager";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Feedback" };
export const instant = false;

export default async function AdminFeedbackPage() {
  await requireAdmin();
  let rows: FeedbackAdminRow[] = [];
  let counts = { total: 0, pending: 0, approved: 0, average: null as number | null };
  let failed = false;

  try {
    const [feedback, total, pending, approved, average] = await Promise.all([
      prisma.feedback.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.feedback.count(),
      prisma.feedback.count({ where: { status: "PENDING" } }),
      prisma.feedback.count({ where: { status: "APPROVED" } }),
      prisma.feedback.aggregate({ where: { status: "APPROVED" }, _avg: { rating: true } }),
    ]);
    rows = feedback.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
    counts = { total, pending, approved, average: average._avg.rating };
  } catch {
    failed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader kicker="Reputation" title="Feedback" description="Moderate client feedback, feature selected approved reviews, and monitor customer ratings." />
      {failed ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Feedback data is unavailable. Confirm the latest database migration has been applied.</div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total feedback" value={counts.total} />
            <StatCard label="Pending review" value={counts.pending} accent={counts.pending > 0} />
            <StatCard label="Approved" value={counts.approved} />
            <StatCard label="Average rating" value={counts.average === null ? "—" : `${counts.average.toFixed(1)} / 5`} hint="approved reviews only" />
          </div>
          <div className="rounded-2xl border border-border bg-card/30 p-4 sm:p-5">
            <FeedbackManager rows={rows} />
          </div>
        </>
      )}
    </div>
  );
}
