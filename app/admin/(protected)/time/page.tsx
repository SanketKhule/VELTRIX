import type { Metadata } from "next";
import { AdminPageHeader, EmptyState } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteTimeEntryAction } from "@/app/admin/actions";
import { quickSaveTimeEntryAction } from "@/app/admin/(protected)/quick-actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata: Metadata = { title: "Time Tracker" };
export const instant = false;
function minutesToLabel(min:number){ const h=Math.floor(min/60); const m=min%60; return `${h}h ${m}m`; }

async function loadData() {
  return Promise.all([
    prisma.timeEntry.findMany({ orderBy:{startedAt:"desc"}, include:{ engagement:{select:{title:true,client:{select:{name:true}}}}, task:{select:{title:true}} }, take:100 }),
    prisma.engagement.findMany({orderBy:{createdAt:"desc"}, select:{id:true,title:true,client:{select:{name:true}}}}),
    prisma.task.findMany({orderBy:{createdAt:"desc"}, select:{id:true,title:true,engagementId:true}}),
  ]);
}

type TimeEntryRow = Awaited<ReturnType<typeof loadData>>[0][number];
type EngagementOption = Awaited<ReturnType<typeof loadData>>[1][number];
type TaskOption = Awaited<ReturnType<typeof loadData>>[2][number];

export default async function Page() {
  await requireAdmin();
  let entries:TimeEntryRow[]=[]; let engagements:EngagementOption[]=[]; let tasks:TaskOption[]=[]; let dbFailed=false;
  try { [entries,engagements,tasks]=await loadData(); } catch { dbFailed=true; }
  const total = entries.reduce((s,e)=>s+e.durationMinutes,0);
  return <div className="space-y-6"><AdminPageHeader kicker="Delivery" title="Time tracker" description="Log billable/project time by engagement and task." />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div> : <>
    <form action={quickSaveTimeEntryAction} className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <div className="xl:col-span-2"><label className="field-label" htmlFor="te-eng">Project</label><select id="te-eng" name="engagementId" className="field-input" required defaultValue="">{engagements.length===0?<option value="">Create a project first</option>:<><option value="" disabled>Select project</option>{engagements.map((e)=><option key={e.id} value={e.id}>{e.client.name} â€” {e.title}</option>)}</>}</select></div>
      <div className="xl:col-span-2"><label className="field-label" htmlFor="te-task">Task (optional)</label><select id="te-task" name="taskId" className="field-input" defaultValue=""><option value="">No task</option>{tasks.map((t)=>{const eng=engagements.find((e)=>e.id===t.engagementId); return <option key={t.id} value={t.id}>{eng?.title ?? "Project"} â€” {t.title}</option>;})}</select></div>
      <div><label className="field-label" htmlFor="te-start">Start</label><input id="te-start" name="startedAt" type="datetime-local" className="field-input" required /></div>
      <div><label className="field-label" htmlFor="te-end">End</label><input id="te-end" name="endedAt" type="datetime-local" className="field-input" required /></div>
      <div className="xl:col-span-5"><label className="field-label" htmlFor="te-desc">Description</label><input id="te-desc" name="description" className="field-input" maxLength={500} placeholder="What was done?" /></div>
      <div className="flex items-end"><button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground">Log time</button></div>
    </form>
    <div className="rounded-2xl border border-border bg-card/30 px-5 py-4 text-[13px]">Total logged: <span className="font-medium">{minutesToLabel(total)}</span></div>
    {entries.length===0 ? <EmptyState title="No time entries yet" description="Log work sessions to track effort and billing." /> : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{entries.map((e)=>(<li key={e.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><p className="text-[13.5px] font-medium">{e.engagement.client.name} â€” {e.engagement.title}</p><p className="mt-1 text-[11px] text-muted-foreground">{e.task?.title ? `${e.task.title} Â· ` : ""}{minutesToLabel(e.durationMinutes)} Â· {new Date(e.startedAt).toLocaleString("en-IN")} to {new Date(e.endedAt).toLocaleTimeString("en-IN")}{e.description ? ` Â· ${e.description}` : ""}</p></div><DeleteButton id={e.id} action={deleteTimeEntryAction} label="" /></li>))}</ul></div>}
    </>}
  </div>;
}


