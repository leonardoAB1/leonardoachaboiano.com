import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 320, height: 640 } });

test("german headings fit on the narrowest phones", async ({ page }) => {
  for (const path of ["", "/cv", "/projects", "/projects/talos", "/contact"]) {
    await page.goto(`/de${path}`);
    await page.evaluate(() => document.fonts.ready);
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("h1, h2, h3")]
        .filter((heading) => heading.scrollWidth > heading.clientWidth)
        .map((heading) => heading.textContent),
    );
    expect(overflowing).toEqual([]);
  }
});
