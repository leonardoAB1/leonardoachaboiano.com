import { expect, test } from "@playwright/test";

test("projects page is reachable from the menu and shows its cards", async ({
  page,
}, testInfo) => {
  await page.goto("/en");
  if (testInfo.project.name === "mobile") {
    await page.locator('button[aria-haspopup="dialog"]').click();
  }
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Projects" })
    .click();

  await expect(page).toHaveURL(/\/en\/projects$/);
  const card = page.getByRole("heading", { name: "Micro Quadruped Robot" });
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();
});

test("cv dates do not depend on the visitor's time zone", async ({
  browser,
}) => {
  for (const timezoneId of ["America/La_Paz", "Europe/Zurich", "Asia/Tokyo"]) {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    await page.goto("/en/cv");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Aug 2025 - Present").first()).toBeVisible();
    await context.close();
  }
});
