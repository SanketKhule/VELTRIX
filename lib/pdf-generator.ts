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

  // Header row
  worksheet.getRow(1).values = ["VELTRIX Revenue Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:G1");

  // Date range
  worksheet.addRow([
    "Period:",
    `${data.dateRange.start.toLocaleDateString()} - ${data.dateRange.end.toLocaleDateString()}`,
  ]);
  worksheet.getRow(2).font = { italic: true };

  // Summary section
  worksheet.addRow([]);
  const summaryRow = worksheet.addRow(["Summary"]);
  summaryRow.font = { bold: true, underline: "single" };

  worksheet.addRow(["Total Income", formatMinor(data.totalIncome)]);
  worksheet.addRow(["Total Expenses", formatMinor(data.totalExpenses)]);
  worksheet.addRow(["Net Profit", formatMinor(data.netProfit)]);

  // By Currency section
  worksheet.addRow([]);
  const currencySectionRow = worksheet.addRow(["By Currency"]);
  currencySectionRow.font = { bold: true, underline: "single" };

  const currencyHeaders = ["Currency", "Income", "Expenses", "Net"];
  const currencyRow = worksheet.addRow(currencyHeaders);
  currencyRow.font = { bold: true };

  data.byCurrency = data.byCurrency || {};
  const currencyKeys = Object.keys(data.byCurrency).sort();
  for (const key of currencyKeys) {
    const currencyData = data.byCurrency[key];
    const net = (currencyData.income || 0) - (currencyData.expenses || 0);
    worksheet.addRow([key, formatMinor(currencyData.income), formatMinor(currencyData.expenses), formatMinor(net)]);
  }

  // Monthly trends section
  worksheet.addRow([]);
  const monthlyTitleRow = worksheet.addRow(["Monthly Trends"]);
  monthlyTitleRow.font = { bold: true, underline: "single" };

  const monthlyHeaders = ["Month", "Income", "Expenses", "Net"];
  const monthlyRow = worksheet.addRow(monthlyHeaders);
  monthlyRow.font = { bold: true };

  data.monthlyTrends = data.monthlyTrends || [];
  for (const trend of data.monthlyTrends) {
    worksheet.addRow([trend.month, formatMinor(trend.income), formatMinor(trend.expenses), formatMinor(trend.net)]);
  }

  // Output to buffer
  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportPaymentsExcel(data: PaymentReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Payment Report");

  // Header row
  worksheet.getRow(1).values = ["VELTRIX Payment Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:I1");

  // Summary
  worksheet.addRow([`Total Income: ${formatMinor(data.totalIncome)}`]);
  worksheet.addRow([`Total Expenses: ${formatMinor(data.totalExpenses)}`]);
  worksheet.addRow([`Net Profit: ${formatMinor(data.netProfit)}`]);
  worksheet.addRow([]);

  // Payment columns
  const paymentHeaders = [
    "ID",
    "Title",
    "Direction",
    "Amount",
    "Currency",
    "Status",
    "Method",
    "Date",
    "Project/Client",
  ];

  const headerRow = worksheet.addRow(paymentHeaders);
  headerRow.font = { bold: true };

  data.payments = data.payments || [];
  for (const payment of data.payments) {
    const cleanAmt = payment.amount.replace(/[^\d]/g, "") || "0";
    const amtNum = isNaN(Number(cleanAmt)) ? 0 : Number(cleanAmt);
    const projectClient = payment.projectTitle || payment.clientName || "";
    worksheet.addRow([payment.id, payment.title, payment.direction, formatMinor(amtNum), payment.currency, payment.status, payment.method, payment.date.toLocaleDateString(), projectClient]);
  }

  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportLeadsExcel(data: LeadReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Lead Report");

  // Header row
  worksheet.getRow(1).values = ["VELTRIX Lead Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:J1");

  // Summary
  worksheet.addRow([`Total Leads: ${data.totalLeads}`]);
  worksheet.addRow([`New Leads: ${data.newLeads}`]);
  worksheet.addRow([]);

  // Lead columns
  const leadHeaders = [
    "ID",
    "Name",
    "Email",
    "Company",
    "Service",
    "Budget",
    "Deadline",
    "Status",
    "Source",
    "Created",
  ];

  const headerRow = worksheet.addRow(leadHeaders);

  data.leads = data.leads || [];
  for (const lead of data.leads) {
    worksheet.addRow([lead.id, lead.name, lead.email, lead.company || "", lead.service || "", lead.budget || "", lead.deadline, lead.status, lead.source, lead.createdAt.toLocaleDateString()]);
  }

  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}

export async function exportClientsExcel(data: ClientReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Client Report");

  // Header row
  worksheet.getRow(1).values = ["VELTRIX Client Report"];
  worksheet.getRow(1).font = { bold: true, size: 16 };
  worksheet.mergeCells("A1:J1");

  // Summary
  worksheet.addRow([`Total Clients: ${data.totalClients}`]);
  worksheet.addRow([`Active Clients: ${data.activeClients}`]);
  worksheet.addRow([]);

  // Client columns
  const clientHeaders = [
    "ID",
    "Name",
    "Email",
    "Company",
    "Currency",
    "Total Payments",
    "Total Amount",
    "Outstanding",
    "First Engagement",
    "Last Engagement",
  ];

  const headerRow = worksheet.addRow(clientHeaders);

  data.clients = data.clients || [];
  for (const client of data.clients) {
    worksheet.addRow([client.id, client.name, client.email, client.company || "", client.currency, client.totalPayments, formatMinor(client.totalAmount), formatMinor(client.outstandingAmount), client.firstEngagement, client.lastEngagement]);
  }

  const buffer = workbook.xlsx.writeBuffer() as unknown as Buffer;
  return buffer;
}