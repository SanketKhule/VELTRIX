import {
  formatMinor,
  parseAmountToMinor,
  referenceNumber,
} from "../../lib/business/format";
import { slugify, toList } from "../../lib/validation";

describe("business formatting", () => {
  it("formats integer minor units as Indian currency", () => {
    expect(formatMinor(150000, "INR")).toContain("1,500");
  });

  it("parses decimal amounts into safe minor units", () => {
    expect(parseAmountToMinor("1,250.50")).toBe(125050);
    expect(parseAmountToMinor("12.345")).toBeNull();
  });

  it("builds stable uppercase references", () => {
    expect(referenceNumber("INV", "abc12345")).toBe("INV-ABC12345");
  });
});

describe("form helpers", () => {
  it("slugifies titles", () => {
    expect(slugify("Aster & Vale — Store")).toBe("aster-vale-store");
  });

  it("parses newline and comma lists", () => {
    expect(toList("Next.js, Prisma\nPostgreSQL\n\n")).toEqual([
      "Next.js",
      "Prisma",
      "PostgreSQL",
    ]);
  });
});
