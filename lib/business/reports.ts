import "server-only";
import { prisma } from "@/lib/db";
import { formatMinor } from "@/lib/business/format";

export async function getBusinessReportData() {
  const [leads, payments, clients] = await Promise.all([
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.payment.findMany({ orderBy: { createdAt: "desc" }, include: { client: { select: { name: true } }, engagement: { select: { title: true } } } }),
    prisma.client.findMany({ orderBy: { createdAt: "desc" }, include: { payments: true, engagements: { orderBy: { createdAt: "desc" }, select: { title: true, createdAt: true } } } }),
  ]);

  const now = new Date();
  const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const monthlyMap = new Map<string, { income: number; expenses: number }>();
  for (const p of payments) {
    const k = monthKey(p.createdAt);
    const row = monthlyMap.get(k) ?? { income: 0, expenses: 0 };
    if (p.direction === "INCOME" && p.status === "VERIFIED") row.income += p.amountMinor;
    if (p.direction === "EXPENSE" && p.status === "VERIFIED") row.expenses += p.amountMinor;
    monthlyMap.set(k, row);
  }
  const monthlyTrends = [...monthlyMap.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([month, v]) => ({ month, income: v.income, expenses: v.expenses, net: v.income - v.expenses }));
  const byCurrency: Record<string, { income: number; expenses: number }> = {};
  for (const p of payments) {
    const row = byCurrency[p.currency] ?? { income: 0, expenses: 0 };
    if (p.direction === "INCOME" && p.status === "VERIFIED") row.income += p.amountMinor;
    if (p.direction === "EXPENSE" && p.status === "VERIFIED") row.expenses += p.amountMinor;
    byCurrency[p.currency] = row;
  }

  const totalIncome = payments.filter((p) => p.direction === "INCOME" && p.status === "VERIFIED").reduce((s, p) => s + p.amountMinor, 0);
  const totalExpenses = payments.filter((p) => p.direction === "EXPENSE" && p.status === "VERIFIED").reduce((s, p) => s + p.amountMinor, 0);

  return {
    revenue: { dateRange: { start: new Date(now.getFullYear(), 0, 1), end: now }, totalIncome, totalExpenses, netProfit: totalIncome - totalExpenses, byCurrency, monthlyTrends },
    payments: {
      payments: payments.map((p) => ({ id: p.id, title: p.title, direction: p.direction, amount: formatMinor(p.amountMinor, p.currency), currency: p.currency, status: p.status, method: p.method as "UPI" | "Card" | "Bank", date: p.createdAt, dueDate: p.dueDate ?? undefined, verifiedAt: p.verifiedAt ?? undefined, projectTitle: p.engagement?.title, clientName: p.client.name })),
      totalIncome, totalExpenses, netProfit: totalIncome - totalExpenses,
    },
    leads: { leads: leads.map((l) => ({ id: l.id, name: l.name, email: l.email, company: l.company ?? undefined, service: l.service ?? undefined, budget: l.budget ?? undefined, deadline: l.deadline ?? "", status: l.status, source: l.source, createdAt: l.createdAt })), totalLeads: leads.length, newLeads: leads.filter((l) => l.status === "NEW").length },
    clients: { clients: clients.map((c) => ({ id: c.id, name: c.name, email: c.email, company: c.company ?? undefined, currency: c.currency, totalPayments: c.payments.length, totalAmount: c.payments.filter((p)=>p.direction==="INCOME"&&p.status==="VERIFIED").reduce((s,p)=>s+p.amountMinor,0), outstandingAmount: c.payments.filter((p)=>p.direction==="INCOME"&&p.status==="PENDING").reduce((s,p)=>s+p.amountMinor,0), firstEngagement: c.engagements.at(-1)?.createdAt.toLocaleDateString("en-IN") ?? "-", lastEngagement: c.engagements[0]?.createdAt.toLocaleDateString("en-IN") ?? "-" })), totalClients: clients.length, activeClients: clients.filter((c) => c.engagements.length > 0).length },
  };
}
