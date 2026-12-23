import { expect, test } from "@playwright/test";

test("project photos come ready made and in the smaller format", async ({
  page,
}) => {
  const photos: { url: string; status: number; type: string }[] = [];
  page.on("response", (response) => {
    if (!/\/images\/|_next\/image/.test(response.url())) return;
    photos.push({
      url: response.url(),
      status: response.status(),
      type: response.headers()["content-type"],
    });
  });
  await page.goto("/en/projects/talos", { waitUntil: "networkidle" });

  expect(photos.length).toBeGreaterThan(0);
  for (const photo of photos) {
    expect(photo.url).toContain("/images/sized/");
    expect(photo.status).toBe(200);
    expect(photo.type).toBe("image/avif");
  }
});

test("browsers without avif still get a photo", async ({ request }) => {
  const response = await request.get(
    "/images/sized/projects/talos/climbing-640.webp",
    { headers: { Accept: "image/webp,*/*" } },
  );
  expect(response.headers()["content-type"]).toBe("image/webp");
});

test("project photos are not larger than the page needs", async ({ page }) => {
  await page.goto("/en/projects/battery-trolley");
  const cover = page.locator("article img").first();
  await expect(cover).toHaveJSProperty("complete", true);
  const { needed, loaded } = await cover.evaluate(
    (image: HTMLImageElement) => ({
      needed: image.clientWidth * window.devicePixelRatio,
      loaded: Number(image.currentSrc.match(/-(\d+)\.webp$/)?.[1]),
    }),
  );
  expect(loaded).toBeGreaterThanOrEqual(needed);
  expect(loaded).toBeLessThan(needed * 1.5);
});
