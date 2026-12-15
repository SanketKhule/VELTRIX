"use server";

import ExcelJS from "exceljs";
import { formatMinor } from "@/lib/business/format";

export interface RevenueReportData {
  dateRange: { start: Date; end: Date };
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  byCurrency?: Record<string, { income: number; expenses: number }>;
  monthlyTrends?: Array<{ month: string; income: number; expenses: number; net: number }>;
}

export interface PaymentReportData {
  payments: Array<{
    id: string;
    title: string;
    direction: "INCOME" | "EXPENSE";
    amount: string;
    currency: string;
    status: "PENDING" | "VERIFIED" | "REJECTED";
    method: "UPI" | "Card" | "Bank";
    date: Date;
    dueDate?: Date;
    verifiedAt?: Date;
    projectTitle?: string;
    clientName?: string;
  }>;
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
}

export interface LeadReportData {
  leads: Array<{
    id: string;
    name: string;
    email: string;
    company?: string;
    service?: string;
    budget?: string;
    deadline: string;
    status: string;
    source: string;
    createdAt: Date;
  }>;
  totalLeads: number;
  newLeads: number;
}

export interface ClientReportData {
  clients: Array<{
    id: string;
    name: string;
    email: string;
    company?: string;
    currency: string;
    totalPayments: number;
    totalAmount: number;
    outstandingAmount: number;
    firstEngagement: string;
    lastEngagement: string;
  }>;
  totalClients: number;
  activeClients: number;
}

export async function exportRevenueExcel(data: RevenueReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Revenue Report");

  worksheet.getRow(1).values = ["VELTRIX Revenue Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:G1");

  worksheet.addRow(["Period:", `${data.dateRange.start.toLocaleDateString()} - ${data.dateRange.end.toLocaleDateString()}`]);
  worksheet.getRow(2).font = { italic: true };

  worksheet.addRow([]);
  const summaryRow = worksheet.addRow(["Summary"]);
  summaryRow.font = { bold: true, underline: "single" };

  worksheet.addRow(["Total Income", formatMinor(data.totalIncome)]);
  worksheet.addRow(["Total Expenses", formatMinor(data.totalExpenses)]);
  worksheet.addRow(["Net Profit", formatMinor(data.netProfit)]);

  worksheet.addRow([]);
  const currencyRow = worksheet.addRow(["By Currency"]);
  currencyRow.font = { bold: true, underline: "single" };

  const currencyHeaders = ["Currency", "Income", "Expenses", "Net"];
  const hdrRow = worksheet.addRow(currencyHeaders);
  hdrRow.font = { bold: true };

  data.byCurrency = data.byCurrency || {};
  const currencyKeys = Object.keys(data.byCurrency).sort();
  for (const key of currencyKeys) {
    const currencyData = data.byCurrency[key];
    const net = (currencyData.income || 0) - (currencyData.expenses || 0);
    worksheet.addRow([key, formatMinor(currencyData.income), formatMinor(currencyData.expenses), formatMinor(net)]);
  }

  worksheet.addRow([]);
  const monthlyRow = worksheet.addRow(["Monthly Trends"]);
  monthlyRow.font = { bold: true, underline: "single" };

  const mHeaders = ["Month", "Income", "Expenses", "Net"];
  const mHdrRow = worksheet.addRow(mHeaders);
  mHdrRow.font = { bold: true };

  data.monthlyTrends = data.monthlyTrends || [];
  for (const trend of data.monthlyTrends) {
    worksheet.addRow([trend.month, formatMinor(trend.income), formatMinor(trend.expenses), formatMinor(trend.net)]);
  }

  // $FlowFixMe
  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportPaymentsExcel(data: PaymentReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Payment Report");

  worksheet.getRow(1).values = ["VELTRIX Payment Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:I1");

  worksheet.addRow([`Total Income: ${formatMinor(data.totalIncome)}`]);
  worksheet.addRow([`Total Expenses: ${formatMinor(data.totalExpenses)}`]);
  worksheet.addRow([`Net Profit: ${formatMinor(data.netProfit)}`]);
  worksheet.addRow([]);

  const paymentHeaders = ["ID", "Title", "Direction", "Amount", "Currency", "Status", "Method", "Date", "Project/Client"];
  const hdrRow = worksheet.addRow(paymentHeaders);
  hdrRow.font = { bold: true };

  data.payments = data.payments || [];
  for (const payment of data.payments) {
    const cleanAmt = payment.amount.replace(/[^\d]/g, "") || "0";
    const amtNum = isNaN(Number(cleanAmt)) ? 0 : Number(cleanAmt);
    const projectClient = payment.projectTitle || payment.clientName || "";
    worksheet.addRow([payment.id, payment.title, payment.direction, formatMinor(amtNum), payment.currency, payment.status, payment.method, payment.date.toLocaleDateString(), projectClient]);
  }

  // $FlowFixMe
  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportLeadsExcel(data: LeadReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Lead Report");

  worksheet.getRow(1).values = ["VELTRIX Lead Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:J1");

  worksheet.addRow([`Total Leads: ${data.totalLeads}`]);
  worksheet.addRow([`New Leads: ${data.newLeads}`]);
  worksheet.addRow([]);

  const leadHeaders = ["ID", "Name", "Email", "Company", "Service", "Budget", "Deadline", "Status", "Source", "Created"];
  const hdrRow = worksheet.addRow(leadHeaders);
  hdrRow.font = { bold: true };

  data.leads = data.leads || [];
  for (const lead of data.leads) {
    worksheet.addRow([lead.id, lead.name, lead.email, lead.company || "", lead.service || "", lead.budget || "", lead.deadline, lead.status, lead.source, lead.createdAt.toLocaleDateString()]);
  }

  // $FlowFixMe
  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportClientsExcel(data: ClientReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Client Report");

  worksheet.getRow(1).values = ["VELTRIX Client Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:J1");

  worksheet.addRow([`Total Clients: ${data.totalClients}`]);
  worksheet.addRow([`Active Clients: ${data.activeClients}`]);
  worksheet.addRow([]);

  const clientHeaders = ["ID", "Name", "Email", "Company", "Currency", "Total Payments", "Total Amount", "Outstanding", "First Engagement", "Last Engagement"];
  const hdrRow = worksheet.addRow(clientHeaders);
  hdrRow.font = { bold: true };

  data.clients = data.clients || [];
  for (const client of data.clients) {
    worksheet.addRow([client.id, client.name, client.email, client.company || "", client.currency, client.totalPayments, formatMinor(client.totalAmount), formatMinor(client.outstandingAmount), client.firstEngagement, client.lastEngagement]);
  }

  // $FlowFixMe
  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}