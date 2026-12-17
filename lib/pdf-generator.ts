import "server-only";
import PdfPrinter from "pdfmake";
import type { TDocumentDefinitions } from "pdfmake/interfaces";

type DocKind = "QUOTATION" | "INVOICE" | "CONTRACT";
type PdfDocument = {
  on(event: "data", listener: (chunk: Buffer) => void): PdfDocument;
  on(event: "end", listener: () => void): PdfDocument;
  on(event: "error", listener: (error: Error) => void): PdfDocument;
  end(): void;
};
const fonts = { Roboto: { normal: "Helvetica", bold: "Helvetica-Bold", italics: "Helvetica-Oblique", bolditalics: "Helvetica-BoldOblique" } };
function money(minor: number | null | undefined, currency: string) {
  if (minor == null) return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: currency || "INR", maximumFractionDigits: 2 }).format(minor / 100);
}

export async function renderBusinessDocumentPdf(input: { kind: DocKind; number: string; title: string; issuedAt: Date; clientName: string; clientEmail: string; clientCompany?: string | null; engagementTitle?: string | null; notes?: string | null; amountMinor?: number | null; currency?: string; dueDate?: string | null; }): Promise<Buffer> {
  const printer = new (PdfPrinter as unknown as { new(fonts: unknown): { createPdfKitDocument(doc: TDocumentDefinitions): PdfDocument } })(fonts);
  const amount = money(input.amountMinor, input.currency || "INR");
  const isContract = input.kind === "CONTRACT";
  const doc: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [40, 48, 40, 48],
    content: [
      { columns: [[{ text: "VELTRIX", style: "brand" }, { text: "Engineering the Extraordinary.", style: "muted" }], [{ text: input.kind, style: "kind", alignment: "right" }, { text: input.number, alignment: "right", style: "muted" }]] },
      { canvas: [{ type: "line", x1: 0, y1: 12, x2: 515, y2: 12, lineWidth: 0.5, lineColor: "#d4d4d8" }] },
      { text: input.title, style: "title", margin: [0, 20, 0, 8] },
      { columns: [
        { width: "*", stack: [{ text: "Prepared for", style: "label" }, { text: input.clientName, style: "value" }, ...(input.clientCompany ? [{ text: input.clientCompany, style: "muted" }] : []), { text: input.clientEmail, style: "muted" }] },
        { width: 220, stack: [{ text: "Issued", style: "label" }, { text: input.issuedAt.toLocaleDateString("en-IN", { dateStyle: "medium" }), style: "value", margin: [0, 0, 0, 8] as [number,number,number,number] }, { text: "Project", style: "label" }, { text: input.engagementTitle || "-", style: "value", margin: [0, 0, 0, 8] as [number,number,number,number] }, { text: "Amount", style: "label" }, { text: amount, style: "value", margin: [0, 0, 0, 8] as [number,number,number,number] }, { text: "Due date", style: "label" }, { text: input.dueDate || "-", style: "value" }] },
      ] },
      { text: isContract ? "Agreement summary" : "Scope / Notes", style: "section", margin: [0, 24, 0, 8] },
      { text: input.notes || (isContract ? "This document confirms the agreed scope, timeline, responsibilities, payment terms, and delivery conditions between VELTRIX and the client." : "No additional notes."), style: "body" },
      ...(isContract ? [{ text: "Terms", style: "section", margin: [0, 18, 0, 8] as [number,number,number,number] }, { ul: ["Work begins after written confirmation and agreed advance payment.", "Client provides timely content, access, and approvals.", "Out-of-scope changes are quoted separately.", "Payment is due as agreed in the invoice/quotation schedule.", "Intellectual property transfers after full payment unless otherwise agreed."], style: "body" }] : []),
      { text: "Thank you for choosing VELTRIX.", style: "muted", margin: [0, 30, 0, 0] },
    ],
    styles: { brand: { fontSize: 18, bold: true, characterSpacing: 1 }, kind: { fontSize: 16, bold: true, color: "#0f766e" }, title: { fontSize: 18, bold: true }, section: { fontSize: 11, bold: true, color: "#0f766e" }, label: { fontSize: 8, color: "#71717a", bold: true, margin: [0,0,0,2] as [number,number,number,number] }, value: { fontSize: 11, margin: [0,0,0,2] as [number,number,number,number] }, body: { fontSize: 10, lineHeight: 1.4, color: "#27272a" }, muted: { fontSize: 9, color: "#71717a", lineHeight: 1.4 } },
    defaultStyle: { font: "Roboto" },
  };

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    const pdf = printer.createPdfKitDocument(doc);
    pdf.on("data", (c: Buffer) => chunks.push(c));
    pdf.on("end", () => resolve(Buffer.concat(chunks)));
    pdf.on("error", (error) => reject(error));
    pdf.end();
  });
}
