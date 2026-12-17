import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteEngagementAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate, formatMinor } from "@/lib/business/format";
export const metadata: Metadata = { title: "Projects" };
export const instant = false;
async function loadRows() {
  return prisma.engagement.findMany({ orderBy: { createdAt: "desc" }, include: { client: { select: { name: true } }, _count: { select: { tasks: true, payments: true } } } });
}

type EngagementRow = Awaited<ReturnType<typeof loadRows>>[number];

export default async function Page() {
  await requireAdmin();
  let rows: EngagementRow[] = []; let dbFailed = false;
  try { rows = await loadRows(); } catch { dbFailed = true; }
  return <div className="space-y-6"><AdminPageHeader kicker="Delivery" title="Project management" description="Track client engagements from discovery to completion." action={{ href: "/admin/engagements/new", label: "New project" }} />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div>
    : rows.length === 0 ? <EmptyState title="No projects yet" description="Create an engagement to track scope, tasks, time, and payments." action={{ href: "/admin/engagements/new", label: "Add project" }} />
    : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{rows.map((r)=>(<li key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Link href={`/admin/engagements/${r.id}`} className="text-[13.5px] font-medium hover:text-primary">{r.title}</Link><StatusBadge status={r.status} /></div><p className="mt-1 text-[11px] text-muted-foreground">{r.client.name} · {r.budgetMinor ? formatMinor(r.budgetMinor, r.currency) : "No budget"} · Due {formatDate(r.dueDate)} · {r._count.tasks} tasks · {r._count.payments} payments</p></div><div className="flex items-center gap-2"><Link href={`/admin/engagements/${r.id}`} className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:border-foreground/25 hover:text-foreground">Edit</Link><DeleteButton id={r.id} action={deleteEngagementAction} label="" /></div></li>))}</ul></div>}
  </div>;
}
