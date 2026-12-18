import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  estimateRequestSchema,
  feedbackRequestSchema,
  leadContactSchema,
  leadRequestSchema,
  meetingRequestSchema,
  qstashFeedbackJobSchema,
  qstashPaymentReminderJobSchema,
  slugify,
  toList,
  toProcess,
  visitorContactSchema,
} from "../lib/validation";

const validLead = {
  name: "Asha Verma",
  email: "ASHA@Example.com",
  message: "We need a new marketing website for our studio.",
  consent: true,
};

describe("visitorContactSchema", () => {
  it("accepts email and phone and normalises the email", () => {
    const parsed = visitorContactSchema.parse({
      email: "  Visitor@Example.com ",
      phone: "+91 98765 43210",
    });
    assert.equal(parsed.email, "visitor@example.com");
    assert.equal(parsed.phone, "+91 98765 43210");
  });

  it("requires both email and a valid phone", () => {
    assert.equal(
      visitorContactSchema.safeParse({ email: "bad", phone: "+91 98765 43210" })
        .success,
      false,
    );
    assert.equal(
      visitorContactSchema.safeParse({ email: "visitor@example.com" }).success,
      false,
    );
    assert.equal(
      visitorContactSchema.safeParse({
        email: "visitor@example.com",
        phone: "abc",
      }).success,
      false,
    );
  });

  it("rejects filled honeypot fields", () => {
    assert.equal(
      visitorContactSchema.safeParse({
        email: "visitor@example.com",
        phone: "+91 98765 43210",
        website: "spam.example",
      }).success,
      false,
    );
  });
});

describe("leadContactSchema", () => {
  it("accepts a valid inquiry and normalises the email", () => {
    const parsed = leadContactSchema.parse(validLead);
    assert.equal(parsed.email, "asha@example.com");
    assert.equal(parsed.website, "");
  });

  it("rejects missing consent", () => {
    const result = leadContactSchema.safeParse({ ...validLead, consent: false });
    assert.equal(result.success, false);
  });

  it("rejects short messages and invalid emails", () => {
    assert.equal(
      leadContactSchema.safeParse({ ...validLead, message: "too short" }).success,
      false,
    );
    assert.equal(
      leadContactSchema.safeParse({ ...validLead, email: "not-an-email" }).success,
      false,
    );
  });

  it("rejects filled honeypot fields", () => {
    assert.equal(
      leadContactSchema.safeParse({ ...validLead, website: "spam.example" })
        .success,
      false,
    );
  });

  it("treats blank optional fields as undefined", () => {
    const parsed = leadRequestSchema.parse({
      ...validLead,
      phone: "",
      company: "",
      service: "",
    });
    assert.equal(parsed.phone, undefined);
    assert.equal(parsed.company, undefined);
  });

  it("requires a valid estimator selection for estimate requests", () => {
    const result = estimateRequestSchema.safeParse({
      ...validLead,
      selection: {
        projectType: "ecommerce",
        pages: 10,
        uiux: "essentials",
        addOns: ["seo"],
        maintenance: false,
        delivery: "standard",
        currency: "INR",
      },
    });
    assert.equal(result.success, true);
  });
});

describe("feedbackRequestSchema", () => {
  const validFeedback = {
    name: "Asha Verma",
    email: "ASHA@Example.com",
    company: "Aster Labs",
    project: "Business website",
    rating: 5,
    message: "The process was clear, thoughtful, and professionally delivered.",
    consent: true,
  };

  it("normalises valid private contact data", () => {
    const parsed = feedbackRequestSchema.parse(validFeedback);
    assert.equal(parsed.email, "asha@example.com");
    assert.equal(parsed.rating, 5);
  });

  it("requires consent and a one-to-five rating", () => {
    assert.equal(
      feedbackRequestSchema.safeParse({ ...validFeedback, consent: false })
        .success,
      false,
    );
    assert.equal(
      feedbackRequestSchema.safeParse({ ...validFeedback, rating: 6 }).success,
      false,
    );
  });

  it("rejects a filled honeypot and very short feedback", () => {
    assert.equal(
      feedbackRequestSchema.safeParse({
        ...validFeedback,
        website: "spam.example",
      }).success,
      false,
    );
    assert.equal(
      feedbackRequestSchema.safeParse({ ...validFeedback, message: "Good" })
        .success,
      false,
    );
  });
});

describe("meetingRequestSchema", () => {
  const validMeeting = {
    name: "Asha Verma",
    email: "ASHA@Example.com",
    title: "Website consultation",
    date: "2026-12-21",
    time: "10:30",
  };

  it("normalises a valid weekday booking slot", () => {
    const parsed = meetingRequestSchema.parse(validMeeting);
    assert.equal(parsed.email, "asha@example.com");
    assert.equal(parsed.time, "10:30");
    assert.equal(parsed.details, undefined);
  });

  it("rejects slots outside business hours and malformed dates", () => {
    assert.equal(
      meetingRequestSchema.safeParse({ ...validMeeting, time: "08:00" }).success,
      false,
    );
    assert.equal(
      meetingRequestSchema.safeParse({ ...validMeeting, time: "18:30" }).success,
      false,
    );
    assert.equal(
      meetingRequestSchema.safeParse({ ...validMeeting, date: "21-12-2026" }).success,
      false,
    );
  });
});

describe("QStash job schemas", () => {
  it("accepts payment and feedback jobs only with exact kinds", () => {
    assert.equal(
      qstashPaymentReminderJobSchema.safeParse({
        kind: "payment-reminder",
        reminderId: "reminder_1",
      }).success,
      true,
    );
    assert.equal(
      qstashFeedbackJobSchema.safeParse({
        kind: "feedback-request",
        requestId: "request_1",
      }).success,
      true,
    );
    assert.equal(
      qstashFeedbackJobSchema.safeParse({
        kind: "payment-reminder",
        requestId: "request_1",
      }).success,
      false,
    );
  });
});

describe("form helpers", () => {
  it("slugifies titles", () => {
    assert.equal(slugify("Aster & Vale — Store"), "aster-vale-store");
    assert.equal(slugify("  "), "");
  });

  it("parses list input on newlines and commas", () => {
    assert.deepEqual(toList("Next.js, Prisma\nPostgreSQL\n\n"), [
      "Next.js",
      "Prisma",
      "PostgreSQL",
    ]);
  });

  it("parses process lines with a pipe separator", () => {
    assert.deepEqual(toProcess("Discover | Clarify goals\nBuild | Ship it\ninvalid"), [
      { title: "Discover", description: "Clarify goals" },
      { title: "Build", description: "Ship it" },
    ]);
  });
});
