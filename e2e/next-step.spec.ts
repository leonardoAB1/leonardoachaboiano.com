import { expect, test } from "@playwright/test";

test("a project page offers every other project in a sideways row", async ({
  page,
}) => {
  await page.goto("/en/projects/talos");
  const section = page.getByRole("region", { name: "More projects" });
  const row = section.getByRole("list");
  await expect(row.getByRole("link")).toHaveCount(10);
  await expect(row.getByRole("link", { name: /TALOS/ })).toHaveCount(0);

  await row.getByRole("link", { name: /Sorting cell/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/sorting-cell$/);
});

test("the buttons and arrow keys move the row and stop at the end", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "phones swipe");
  await page.goto("/en/projects/talos");
  const section = page.getByRole("region", { name: "More projects" });
  const row = section.getByRole("list");
  const position = (): Promise<number> => row.evaluate((e) => e.scrollLeft);
  const previous = section.getByRole("button", { name: /previous/ });
  const next = section.getByRole("button", { name: /next/ });

  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await row.getByRole("link").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(position).toBeGreaterThan(0);
  await expect(previous).toHaveAttribute("aria-disabled", "false");

  await expect(async () => {
    await next.click();
    await expect(next).toHaveAttribute("aria-disabled", "true", {
      timeout: 700,
    });
  }).toPass({ timeout: 15_000 });
  await expect(row.getByRole("link").last()).toBeInViewport({ ratio: 0.9 });
});

test("every caption in the row fits on one line", async ({ page }) => {
  for (const locale of ["en", "es", "de", "it", "fr"]) {
    await page.goto(`/${locale}/projects/chip-test-board`);
    const captions = page.locator(
      "section[aria-labelledby=more-projects] li .truncate",
    );
    await expect(captions).toHaveCount(10);
    const cut = await captions.evaluateAll((all) =>
      all
        .filter((e) => e.scrollWidth > e.clientWidth)
        .map((e) => e.textContent),
    );
    expect(cut).toEqual([]);
  }
});

test("the row stays inside a narrow page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/de/projects/talos");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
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
