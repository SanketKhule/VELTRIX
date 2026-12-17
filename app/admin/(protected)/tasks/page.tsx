import type { Metadata } from "next";
import { AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteTaskAction } from "@/app/admin/actions";
import { quickSaveTaskAction } from "@/app/admin/(protected)/quick-actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate } from "@/lib/business/format";

export const metadata: Metadata = { title: "Tasks" };
export const instant = false;
const statuses = ["TODO","IN_PROGRESS","DONE","BLOCKED"] as const;

async function loadTasks() {
  return prisma.task.findMany({ orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }], include: { engagement: { select: { title: true, client: { select: { name: true } } } } } });
}

type TaskRow = Awaited<ReturnType<typeof loadTasks>>[number];
type EngagementOption = {id:string; title:string; client:{name:string}};

export default async function Page() {
  await requireAdmin();
  let tasks: TaskRow[] = []; let engagements: EngagementOption[] = []; let dbFailed = false;
  try { [tasks, engagements] = await Promise.all([loadTasks(), prisma.engagement.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, client: { select: { name: true } } } })]); } catch { dbFailed = true; }
  return <div className="space-y-6"><AdminPageHeader kicker="Delivery" title="Task manager" description="Track work items across client projects." />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div> : <>
    <form action={quickSaveTaskAction} className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <div className="xl:col-span-2"><label className="field-label" htmlFor="t-eng">Project</label><select id="t-eng" name="engagementId" className="field-input" required defaultValue="">{engagements.length===0 ? <option value="">Create a project first</option> : <><option value="" disabled>Select project</option>{engagements.map((e)=><option key={e.id} value={e.id}>{e.client.name} â€” {e.title}</option>)}</>}</select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="t-title">Task</label><input id="t-title" name="title" className="field-input" required maxLength={160} placeholder="Design homepage hero" /></div>
      <div><label className="field-label" htmlFor="t-status">Status</label><select id="t-status" name="status" className="field-input" defaultValue="TODO">{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select></div>
      <div><label className="field-label" htmlFor="t-due">Due date</label><input id="t-due" name="dueDate" type="date" className="field-input" /></div>
      <div className="xl:col-span-5"><label className="field-label" htmlFor="t-desc">Description</label><input id="t-desc" name="description" className="field-input" maxLength={2000} placeholder="Optional details" /></div>
      <div className="flex items-end"><button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground">Add task</button></div>
    </form>
    {tasks.length===0 ? <EmptyState title="No tasks yet" description="Add tasks for an engagement to track delivery." /> : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{tasks.map((t)=>(<li key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-[13.5px] font-medium">{t.title}</p><StatusBadge status={t.status} /></div><p className="mt-1 text-[11px] text-muted-foreground">{t.engagement.client.name} Â· {t.engagement.title}{t.dueDate ? ` Â· Due ${formatDate(t.dueDate)}` : ""}{t.description ? ` Â· ${t.description}` : ""}</p></div><DeleteButton id={t.id} action={deleteTaskAction} label="" /></li>))}</ul></div>}
    </>}
  </div>;
}


