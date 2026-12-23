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
