import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { EngagementForm } from "@/components/admin/engagement-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
export const instant = false;
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { id } = await params; return { title: id === "new" ? "New project" : "Edit project" }; }
async function Editor({ params }: Props) {
  await requireAdmin(); const { id } = await params; const isNew = id === "new";
  const clients = await prisma.client.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, currency: true } });
  let engagement; if (!isNew) { const row = await prisma.engagement.findUnique({ where: { id } }); if (!row) notFound(); engagement = row; }
  return <div className="space-y-6"><Link href="/admin/engagements" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />All projects</Link><AdminPageHeader kicker="Delivery" title={isNew ? "New project" : "Edit project"} description="Manage client engagements and delivery status." />{clients.length === 0 ? <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] text-muted-foreground">Create a client first.</div> : <EngagementForm engagement={engagement as never} clients={clients} />}</div>;
}
export default function Page(props: Props) { return <Suspense fallback={<div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading</div>}><Editor {...props} /></Suspense>; }
