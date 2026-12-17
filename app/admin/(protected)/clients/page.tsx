import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState } from "@/components/admin/admin-ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteClientAction } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
export const metadata: Metadata = { title: "Clients" };
export const instant = false;
export default async function AdminClientsPage() {
  await requireAdmin();
  let clients: { id:string; name:string; email:string; company:string|null; currency:string; createdAt:Date; _count:{engagements:number; payments:number} }[] = [];
  let dbFailed = false;
  try { clients = await prisma.client.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { engagements: true, payments: true } } } }); } catch { dbFailed = true; }
  return <div className="space-y-6"><AdminPageHeader kicker="CRM" title="Clients" description="Client records for projects, payments, and documents." action={{ href: "/admin/clients/new", label: "New client" }} />
    {dbFailed ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Database not reachable.</div>
    : clients.length === 0 ? <EmptyState title="No clients yet" description="Create a client to start tracking projects, payments, and documents." action={{ href: "/admin/clients/new", label: "Add first client" }} />
    : <div className="overflow-hidden rounded-2xl border border-border bg-card/30"><ul className="divide-y divide-border">{clients.map((c)=>(<li key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><Link href={`/admin/clients/${c.id}`} className="text-[13.5px] font-medium hover:text-primary">{c.name}</Link><p className="mt-1 text-[11px] text-muted-foreground">{c.email}{c.company ? ` · ${c.company}` : ""} · {c.currency} · {c._count.engagements} projects · {c._count.payments} payments</p></div><div className="flex items-center gap-2"><Link href={`/admin/clients/${c.id}`} className="rounded-lg border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:border-foreground/25 hover:text-foreground">Edit</Link><DeleteButton id={c.id} action={deleteClientAction} label="" /></div></li>))}</ul></div>}
  </div>;
}
