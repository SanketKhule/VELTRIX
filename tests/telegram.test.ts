import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  escapeTelegramHtml,
  formatDailySummary,
  formatDeadlineNotification,
  formatFeedbackNotification,
  formatInquiryNotification,
  formatPendingPaymentNotification,
  type InquiryNotification,
} from "../lib/telegram-format";

const inquiry: InquiryNotification = {
  name: "Amit <Shah>",
  email: "amit@example.com",
  phone: "+91 98765 43210",
  company: "Acme & Co",
  service: "Web app",
  budget: "₹50,000",
  deadline: "2 weeks",
  message: "We need a <secure> portal & dashboard.",
  source: "contact-page",
  id: "lead-123",
};

describe("escapeTelegramHtml", () => {
  it("escapes characters Telegram treats as markup", () => {
    assert.equal(escapeTelegramHtml(`<a & "b" 'c'>`), "&lt;a &amp; &quot;b&quot; &#39;c&#39;&gt;");
  });
});

describe("formatInquiryNotification", () => {
  it("includes the submitted details and escapes user text", () => {
    const text = formatInquiryNotification(inquiry);

    assert.match(text, /<b>New Contact inquiry<\/b>/);
    assert.match(text, /Name: Amit &lt;Shah&gt;/);
    assert.match(text, /Email: amit@example\.com/);
    assert.match(text, /Phone: \+91 98765 43210/);
    assert.match(text, /Company: Acme &amp; Co/);
    assert.match(text, /Message:\nWe need a &lt;secure&gt; portal &amp; dashboard\./);
    assert.match(text, /Lead ID: <code>lead-123<\/code>/);
    assert.doesNotMatch(text, /<secure>/);
  });

  it("labels estimate requests and omits blank fields", () => {
    const text = formatInquiryNotification({
      name: "Priya",
      email: "priya@example.com",
      phone: null,
      company: "",
      service: null,
      budget: "₹25,000",
      deadline: null,
      message: "Quote please.",
      source: "estimator",
    });

    assert.match(text, /<b>New Estimate request<\/b>/);
    assert.match(text, /Budget: ₹25,000/);
    assert.doesNotMatch(text, /Phone:/);
    assert.doesNotMatch(text, /Company:/);
    assert.doesNotMatch(text, /Lead ID:/);
  });

  it("truncates long messages to stay within Telegram's limit", () => {
    const text = formatInquiryNotification({
      ...inquiry,
      message: "x".repeat(5000),
    });
    assert.match(text, /x{3000}/);
    assert.doesNotMatch(text, /x{3001}/);
  });
});

describe("business notification formatters", () => {
  it("escapes feedback text and clamps the rating", () => {
    const text = formatFeedbackNotification({
      name: "<Priya>",
      email: "priya@example.com",
      project: "Portal & App",
      rating: 9,
      message: "Loved the <work>",
    });
    assert.match(text, /Name: &lt;Priya&gt;/);
    assert.match(text, /Project: Portal &amp; App/);
    assert.match(text, /Rating: 5\/5/);
    assert.doesNotMatch(text, /<work>/);
  });

  it("labels overdue deadlines and pending payments", () => {
    const deadline = formatDeadlineNotification({
      title: "Store launch",
      dueDate: "2026-12-01",
      daysRemaining: -2,
      status: "IN_PROGRESS",
    });
    assert.match(deadline, /overdue/);
    assert.match(deadline, /Store launch/);

    const payment = formatPendingPaymentNotification({
      description: "Milestone 1",
      amount: "Rs 50,000",
      status: "PENDING",
      direction: "INCOME",
    });
    assert.match(payment, /Pending payment/);
    assert.match(payment, /Amount: Rs 50,000/);
  });

  it("renders a compact daily summary", () => {
    const text = formatDailySummary({
      date: "2026-12-12",
      newLeads: 2,
      newFeedback: 1,
      activeProjects: 3,
      dueSoon: 1,
      pendingIncome: "Rs 25,000",
      overduePayments: 0,
    });
    assert.match(text, /New inquiries: 2/);
    assert.match(text, /Pending income: Rs 25,000/);
  });
});
