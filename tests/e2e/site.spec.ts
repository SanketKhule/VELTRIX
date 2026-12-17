import { expect, test } from "@playwright/test";

test("home page renders the primary call to action", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /start your project/i }).first()).toBeVisible();
});

test("booking page renders a form or a configured fallback", async ({ page }) => {
  await page.goto("/book");
  await expect(page.locator("h1").first()).toContainText(/next build/i);
  await expect(
    page
      .getByRole("button", { name: /book 30-minute meeting/i })
      .or(page.getByRole("heading", { name: /online booking is not available yet/i })),
  ).toBeVisible();
});

test("contact page exposes the enquiry form", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("form").first()).toBeVisible();
  await expect(page.getByLabel(/full name/i).first()).toBeVisible();
});
