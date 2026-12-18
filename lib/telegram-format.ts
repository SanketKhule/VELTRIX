export type InquiryNotification = {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  service?: string | null;
  budget?: string | null;
  deadline?: string | null;
  message: string;
  source: string;
  id?: string | null;
};

const MESSAGE_LIMIT = 3000;

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sourceLabel(source: string): string {
  if (source === "estimator") return "Estimate request";
  if (source === "contact-page") return "Contact inquiry";
  if (source === "website-visitor") return "Visitor contact";
  return "Website inquiry";
}

export type FeedbackNotification = {
  id?: string | null;
  name: string;
  email: string;
  project: string;
  rating: number;
  message: string;
};

export type DeadlineNotification = {
  title: string;
  client?: string | null;
  dueDate: string;
  daysRemaining: number;
  status: string;
  id?: string | null;
};

export type PaymentNotification = {
  id?: string | null;
  client?: string | null;
  description: string;
  amount: string;
  dueDate?: string | null;
  status: string;
  direction?: "INCOME" | "EXPENSE" | null;
};

export type DailySummaryNotification = {
  date: string;
  newLeads: number;
  newFeedback: number;
  activeProjects: number;
  dueSoon: number;
  pendingIncome: string;
  overduePayments: number;
};

export function formatInquiryNotification(inquiry: InquiryNotification): string {
  const lines = [
    `<b>New ${sourceLabel(inquiry.source)}</b>`,
    `Name: ${escapeTelegramHtml(inquiry.name.trim())}`,
    `Email: ${escapeTelegramHtml(inquiry.email.trim())}`,
  ];

  function addField(label: string, value?: string | null): void {
    const trimmed = value?.trim();
    if (trimmed) lines.push(`${label}: ${escapeTelegramHtml(trimmed)}`);
  }

  addField("Phone", inquiry.phone);
  addField("Company", inquiry.company);
  addField("Service", inquiry.service);
  addField("Budget", inquiry.budget);
  addField("Deadline", inquiry.deadline);

  lines.push(
    "",
    "Message:",
    escapeTelegramHtml(inquiry.message.trim().slice(0, MESSAGE_LIMIT)),
  );

  if (inquiry.id) {
    lines.push("", `Lead ID: <code>${escapeTelegramHtml(inquiry.id)}</code>`);
  }

  return lines.join("\n");
}

function clip(value: string, limit = MESSAGE_LIMIT): string {
  return escapeTelegramHtml(value.trim().slice(0, limit));
}

export function formatFeedbackNotification(
  feedback: FeedbackNotification,
): string {
  const lines = [
    "<b>New client feedback</b>",
    `Name: ${clip(feedback.name, 120)}`,
    `Email: ${clip(feedback.email, 120)}`,
    `Project: ${clip(feedback.project, 160)}`,
    `Rating: ${Math.max(1, Math.min(5, Math.round(feedback.rating)))}/5`,
    "",
    "Message:",
    clip(feedback.message),
  ];
  if (feedback.id) {
    lines.push("", `Feedback ID: <code>${clip(feedback.id, 64)}</code>`);
  }
  return lines.join("\n");
}

export function formatDeadlineNotification(
  deadline: DeadlineNotification,
): string {
  const urgency =
    deadline.daysRemaining < 0
      ? "overdue"
      : deadline.daysRemaining === 0
        ? "due today"
        : `due in ${deadline.daysRemaining} day${deadline.daysRemaining === 1 ? "" : "s"}`;
  const lines = [
    `<b>Project deadline — ${escapeTelegramHtml(urgency)}</b>`,
    `Project: ${clip(deadline.title, 160)}`,
    `Status: ${clip(deadline.status, 60)}`,
    `Due: ${clip(deadline.dueDate, 60)}`,
  ];
  if (deadline.client) lines.push(`Client: ${clip(deadline.client, 120)}`);
  if (deadline.id) {
    lines.push("", `Project ID: <code>${clip(deadline.id, 64)}</code>`);
  }
  return lines.join("\n");
}

export function formatPendingPaymentNotification(
  payment: PaymentNotification,
): string {
  const direction = payment.direction === "EXPENSE" ? "Expense" : "Payment";
  const lines = [
    `<b>Pending ${escapeTelegramHtml(direction.toLowerCase())}</b>`,
    `Reference: ${clip(payment.description, 160)}`,
    `Amount: ${clip(payment.amount, 40)}`,
    `Status: ${clip(payment.status, 40)}`,
  ];
  if (payment.client) lines.push(`Client: ${clip(payment.client, 120)}`);
  if (payment.dueDate) lines.push(`Due: ${clip(payment.dueDate, 60)}`);
  if (payment.id) {
    lines.push("", `Record ID: <code>${clip(payment.id, 64)}</code>`);
  }
  return lines.join("\n");
}

export function formatDailySummary(
  summary: DailySummaryNotification,
): string {
  return [
    `<b>VELTRIX daily summary — ${clip(summary.date, 40)}</b>`,
    `New inquiries: ${summary.newLeads}`,
    `New feedback: ${summary.newFeedback}`,
    `Active projects: ${summary.activeProjects}`,
    `Deadlines within 7 days: ${summary.dueSoon}`,
    `Pending income: ${clip(summary.pendingIncome, 40)}`,
    `Overdue payments: ${summary.overduePayments}`,
  ].join("\n");
}
