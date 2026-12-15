import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  estimateRequestSchema,
  feedbackRequestSchema,
  leadContactSchema,
  leadRequestSchema,
  slugify,
  toList,
  toProcess,
} from "../lib/validation";

const validLead = {
  name: "Asha Verma",
  email: "ASHA@Example.com",
  message: "We need a new marketing website for our studio.",
  consent: true,
};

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
