import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { renderBusinessDocumentPdf } from "@/lib/pdf-generator";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
    include: { client: true, engagement: { select: { title: true } } },
  });
  if (!doc) notFound();
  const data = (doc.data ?? {}) as Record<string, unknown>;
  const pdf = await renderBusinessDocumentPdf({
    kind: doc.kind as "QUOTATION" | "INVOICE" | "CONTRACT",
    number: doc.number,
    title: doc.title,
    issuedAt: doc.issuedAt,
    clientName: doc.client.name,
    clientEmail: doc.client.email,
    clientCompany: doc.client.company,
    engagementTitle: doc.engagement?.title ?? (typeof data.engagementTitle === "string" ? data.engagementTitle : null),
    notes: typeof data.notes === "string" ? data.notes : "",
    amountMinor: typeof data.amountMinor === "number" ? data.amountMinor : null,
    currency: typeof data.currency === "string" ? data.currency : "INR",
    dueDate: typeof data.dueDate === "string" ? data.dueDate : null,
  });

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${doc.number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
