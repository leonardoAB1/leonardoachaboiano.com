import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the home text is visible", async ({ page }) => {
    await page.goto("/en");
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeInViewport();
    // Playwright counts opacity 0 as visible, so check it along the ancestors.
    await expect
      .poll(() =>
        heading.evaluate((element) => {
          let opacity = 1;
          for (
            let node: Element | null = element;
            node;
            node = node.parentElement
          )
            opacity *= Number(getComputedStyle(node).opacity);
          return opacity;
        }),
      )
      .toBe(1);
  });
});

test("only the cv page downloads the globe textures", async ({ page }) => {
  const textures: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/globe/")) textures.push(request.url());
  });
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  expect(textures).toEqual([]);
});

test("no page shows a missing text", async ({ page }) => {
  const missing: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("MISSING_MESSAGE"))
      missing.push(message.text());
  });
  for (const path of ["", "/cv", "/projects", "/projects/talos", "/contact"]) {
    await page.goto(`/en${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByText(/\b(Projects|Home|CV|Nav|Contact)\.\w+/),
    ).toHaveCount(0);
  }
  expect(missing).toEqual([]);
});
