import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ClientForm } from "@/components/admin/client-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
export const instant = false;
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { id } = await params; return { title: id === "new" ? "New client" : "Edit client" }; }
async function Editor({ params }: Props) {
  await requireAdmin(); const { id } = await params; const isNew = id === "new";
  let client; if (!isNew) { const row = await prisma.client.findUnique({ where: { id } }); if (!row) notFound(); client = { ...row }; }
  return <div className="space-y-6"><Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />All clients</Link><AdminPageHeader kicker="CRM" title={isNew ? "New client" : "Edit client"} description="Client details used for projects, documents, and payments." /><ClientForm client={client} /></div>;
}
export default function Page(props: Props) { return <Suspense fallback={<div className="flex items-center gap-2 py-20 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading</div>}><Editor {...props} /></Suspense>; }
