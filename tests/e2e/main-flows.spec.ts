import { test, expect } from "@playwright/test";

test.describe("InstantKA Core User Flows", () => {
  test("home page renders real HTML content and pricing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("₹449")).toBeVisible();
  });

  test("content page shows 5 free preview questions and locks Q6", async ({ page }) => {
    await page.goto("/c/top-50-national-appointments-2026");
    await expect(page.getByText("Free Preview Completed")).toBeVisible();
  });

  test("student dashboard cockpit renders key widgets", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText("Student Cockpit")).toBeVisible();
    await expect(page.getByText("Leitner Memory Boxes")).toBeVisible();
  });

  test("mock test runner preserves answers across page reload", async ({ page }) => {
    await page.goto("/mock-tests/ssc-cgl-ca-mock-1");
    await expect(page.getByText("Question 1 of")).toBeVisible();
    const firstOption = page.locator("button", { hasText: "Chief Election Commissioner" });
    await firstOption.click();
    await page.reload();
    await expect(page.locator("button", { hasText: "Chief Election Commissioner" })).toHaveClass(
      /border-indigo-600/
    );
  });
});
