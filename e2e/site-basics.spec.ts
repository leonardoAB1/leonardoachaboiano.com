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
  const card = page.getByRole("heading", { name: "Differential Drive Robot" });
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();
});

test("filter narrows the projects and a project page opens", async ({
  page,
}) => {
  await page.goto("/en/projects");
  await page.getByRole("button", { name: "Mechanics" }).click();
  await expect(page.getByRole("heading", { name: /TALOS/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Robotics" }).click();
  await page.getByRole("link", { name: /TALOS/ }).click();

  await expect(page).toHaveURL(/\/en\/projects\/talos$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("TALOS");
  await expect(page.getByRole("link", { name: "Source code" })).toBeVisible();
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

test("the name shows only once on the home page", async ({ page }) => {
  await page.goto("/en");
  const heading = page.getByRole("heading", { level: 1 });
  const navName = page
    .getByRole("navigation")
    .getByRole("link", { name: "Leonardo Acha Boiano" });
  await expect(heading).toBeInViewport();
  await expect(navName).toBeHidden();

  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect(heading).not.toBeInViewport();
  await expect(navName).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(navName).toBeHidden();

  // Other pages keep the name, and coming back without a reload hides it.
  await page.getByRole("link", { name: "View CV" }).click();
  await expect(page).toHaveURL(/\/en\/cv$/);
  await expect(navName).toBeVisible();
  await navName.click();
  await expect(heading).toHaveText("Leonardo Acha Boiano");
  await expect(navName).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect(navName).toBeVisible();
});
