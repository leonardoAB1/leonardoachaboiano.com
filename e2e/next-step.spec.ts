import { expect, test } from "@playwright/test";

test("a project page leads to the next project", async ({ page }) => {
  await page.goto("/en/projects/talos");
  await page.getByRole("link", { name: /Next project/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/sorting-cell$/);
});

test("home ends with an invitation to contact", async ({ page }) => {
  await page.goto("/en");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Get in touch" })
    .last()
    .click();
  await expect(page).toHaveURL(/\/en\/contact$/);
});

test("the second photo shows on hover and never loads on phones", async ({
  page,
}, testInfo) => {
  const requested: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("climb-test")) requested.push(request.url());
  });
  await page.goto("/en/projects");
  const card = page.getByRole("link", { name: /TALOS/ });
  await card.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const photo = card.locator('img[src*="climb-test"]');

  if (testInfo.project.name === "mobile") {
    expect(requested).toEqual([]);
    await expect(photo).toBeHidden();
    return;
  }
  await expect(photo).toHaveCSS("opacity", "0");
  await card.hover();
  await expect(photo).toHaveCSS("opacity", "1");
});
