import { expect, test } from "@playwright/test";

// Smoke check + visual capture of the home hero across viewports. The PNG is
// written to the per-test output dir (test-results/, gitignored) so you can
// eyeball how the hero renders. The globe lives on /cv now (see cv.spec.ts),
// so the home page should carry no WebGL canvas at all.
test("home hero renders and is captured", async ({ page }, testInfo) => {
  await page.goto("/");

  // The hero heading is the page h1.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Leonardo Acha Boiano",
  );

  // Let the entrance animation settle so the capture isn't mid-transition.
  await page.waitForTimeout(1200);

  // Large screens center the text; phones push the buttons to the bottom.
  const cta = await page.getByRole("link", { name: "View CV" }).boundingBox();
  const eyebrow = await page
    .getByRole("main")
    .getByText("Mechatronics Engineer", { exact: true })
    .boundingBox();
  const height = page.viewportSize()?.height ?? 0;
  if (!cta || !eyebrow) throw new Error("hero content is missing");
  if (testInfo.project.name === "desktop") {
    const middle = (eyebrow.y + cta.y + cta.height) / 2;
    expect(Math.abs(middle - height / 2)).toBeLessThan(height * 0.1);
  } else {
    expect(cta.y).toBeGreaterThan(height * 0.7);
  }

  await page.screenshot({
    path: testInfo.outputPath(`hero-${testInfo.project.name}.png`),
  });
});
