import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getBusinessReportData } from "@/lib/business/reports";
import { exportClientsExcel, exportLeadsExcel, exportPaymentsExcel, exportRevenueExcel } from "@/lib/excel-report";

function toCsv(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
}

export async function GET(request: Request) {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "leads";
  const format = searchParams.get("format") || "xlsx";
  const data = await getBusinessReportData();

  let filename = `${type}-report.${format === "csv" ? "csv" : "xlsx"}`;
  let body: Buffer | string;
  let contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  if (type === "revenue") {
    if (format === "csv") { body = toCsv(data.revenue.monthlyTrends as unknown as Record<string, unknown>[]); contentType = "text/csv; charset=utf-8"; }
    else body = await exportRevenueExcel(data.revenue);
  } else if (type === "payments") {
    if (format === "csv") { body = toCsv(data.payments.payments as unknown as Record<string, unknown>[]); contentType = "text/csv; charset=utf-8"; }
    else body = await exportPaymentsExcel(data.payments);
  } else if (type === "clients") {
    if (format === "csv") { body = toCsv(data.clients.clients as unknown as Record<string, unknown>[]); contentType = "text/csv; charset=utf-8"; }
    else body = await exportClientsExcel(data.clients);
  } else {
    filename = `leads-report.${format === "csv" ? "csv" : "xlsx"}`;
    if (format === "csv") { body = toCsv(data.leads.leads as unknown as Record<string, unknown>[]); contentType = "text/csv; charset=utf-8"; }
    else body = await exportLeadsExcel(data.leads);
  }

  return new NextResponse(body as BodyInit, { headers: { "Content-Type": contentType, "Content-Disposition": `attachment; filename="${filename}"` } });
}
