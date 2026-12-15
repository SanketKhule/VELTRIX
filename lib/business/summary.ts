import "server-only";
import { prisma } from "@/lib/db";
import { formatMinor } from "@/lib/business/format";
import type { DailySummaryNotification } from "@/lib/telegram-format";

/** Builds a compact, privacy-conscious summary from aggregate counts only. */
export async function buildDailySummary(): Promise<DailySummaryNotification> {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const inSevenDays = new Date(now.getTime() + 7 * 86_400_000);

  const [newLeads, newFeedback, activeProjects, dueSoon, pending, overdue] =
    await Promise.all([
      prisma.lead.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.feedback.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.engagement.count({
        where: {
          status: { in: ["DISCOVERY", "IN_PROGRESS", "REVIEW", "DELIVERED"] },
        },
      }),
      prisma.engagement.count({
        where: {
          status: { notIn: ["COMPLETED", "CANCELLED"] },
          dueDate: { gte: now, lte: inSevenDays },
        },
      }),
      prisma.payment.aggregate({
        where: { direction: "INCOME", status: "PENDING" },
        _sum: { amountMinor: true },
      }),
      prisma.payment.count({
        where: { status: "PENDING", dueDate: { lt: now } },
      }),
    ]);

  return {
    date: new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeZone: "Asia/Kolkata",
    }).format(now),
    newLeads,
    newFeedback,
    activeProjects,
    dueSoon,
    pendingIncome: formatMinor(pending._sum.amountMinor ?? 0),
    overduePayments: overdue,
  };
}
