import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeEstimate,
  convertFromInr,
  formatMoney,
  type EstimateSelection,
} from "../lib/pricing";

const baseSelection: EstimateSelection = {
  projectType: "business-website",
  pages: 5,
  uiux: "essentials",
  addOns: [],
  maintenance: false,
  delivery: "standard",
  currency: "INR",
};

describe("computeEstimate", () => {
  it("rounds the base website estimate to the nearest 500", () => {
    const quote = computeEstimate(baseSelection);
    assert.equal(quote.subtotal, 14999);
    assert.equal(quote.totalMin, 15000);
    assert.equal(quote.totalMax, 22000);
    assert.equal(quote.extraPages, 0);
  });

  it("charges only for pages beyond the included allowance", () => {
    const quote = computeEstimate({
      ...baseSelection,
      projectType: "landing-page",
      pages: 3,
    });
    assert.equal(quote.extraPages, 2);
    assert.ok(quote.lines.some((line) => line.label.includes("Additional")));
    assert.equal(quote.subtotal, 6999 + 2 * 2500);
  });

  it("applies the priority delivery multiplier", () => {
    const standard = computeEstimate(baseSelection);
    const priority = computeEstimate({
      ...baseSelection,
      delivery: "priority",
    });
    assert.equal(priority.rushApplied, true);
    assert.ok(priority.subtotal > standard.subtotal);
    assert.ok(priority.timelineWeeksMin <= standard.timelineWeeksMin);
  });

  it("adds selected add-ons and maintenance", () => {
    const quote = computeEstimate({
      ...baseSelection,
      uiux: "elevated",
      addOns: ["authentication", "seo"],
      maintenance: true,
    });
    const amounts = quote.lines.map((line) => line.amount);
    for (const amount of [14999, 7999, 4999]) {
      assert.ok(amounts.includes(amount), `expected line amount ${amount}`);
    }
    assert.equal(quote.monthlyMaintenance, 2999);
  });

  it("rejects invalid page counts", () => {
    assert.throws(() => computeEstimate({ ...baseSelection, pages: 0 }));
    assert.throws(() => computeEstimate({ ...baseSelection, pages: 41 }));
  });
});

describe("currency helpers", () => {
  it("converts INR to USD at the configured rate", () => {
    assert.equal(convertFromInr(8400, "USD"), 100);
    assert.equal(convertFromInr(8484, "USD"), 101);
    assert.equal(convertFromInr(4999, "INR"), 4999);
  });

  it("formats values without decimals", () => {
    assert.match(formatMoney(14999, "INR"), /14,999/);
    assert.ok(formatMoney(14999, "USD").includes("179"));
  });
});
