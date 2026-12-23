import { expect, test } from "@playwright/test";

const languages = [
  { locale: "en", save: "Save contact" },
  { locale: "es", save: "Guardar contacto" },
  { locale: "de", save: "Kontakt speichern" },
  { locale: "it", save: "Salva contatto" },
  { locale: "fr", save: "Enregistrer le contact" },
];

test("contact page lists every link and opens the qr code", async ({
  page,
}, testInfo) => {
  await page.goto("/en/contact");
  const main = page.getByRole("main");

  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    "Leonardo Acha Boiano",
  );
  await expect(main.getByRole("link")).toHaveCount(8);
  await expect(main.getByRole("textbox")).toHaveCount(0);
  await page.waitForTimeout(3000);
  await page.screenshot({
    path: testInfo.outputPath(`contact-${testInfo.project.name}.png`),
    fullPage: true,
  });

  await main.getByRole("button", { name: "Show QR code" }).click();
  await expect(
    main.getByRole("img", { name: "QR code linking to this page" }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath(`contact-${testInfo.project.name}-qr.png`),
  });
  await main.getByRole("button", { name: "Close QR code" }).click();
  await expect(
    main.getByRole("img", { name: "QR code linking to this page" }),
  ).toBeHidden();
});

test("every link can be reached on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const { locale, save } of languages) {
    await page.goto(`/${locale}/contact`);
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: save })).toBeVisible();
    const last = main.getByRole("link", { name: /Facebook/ });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("the link titles run from longest to shortest", async ({ page }) => {
  for (const { locale } of languages) {
    await page.goto(`/${locale}/contact`);
    const lengths = await page
      .getByRole("main")
      .locator("ul")
      .first()
      .locator("li span:first-child")
      .evaluateAll((titles) =>
        titles.map((title) => title.textContent?.length ?? 0),
      );
    expect(lengths).toHaveLength(5);
    expect(lengths).toEqual(lengths.toSorted((a, b) => b - a));
  }
});

test("every visit shows a new mix of photos", async ({ page }) => {
  const mixes = new Set<string>();
  for (let visit = 0; visit < 3; visit++) {
    await page.goto("/en/contact");
    const photos = page.locator('img[src*="wall"]');
    await expect(photos).toHaveCount(54);
    const sources = await photos.evaluateAll((images) =>
      images.map((image) => image.getAttribute("src")),
    );
    expect(new Set(sources).size).toBe(18);
    mixes.add(sources.join());
  }
  expect(mixes.size).toBe(3);
});

test("saving the contact needs no scrolling", async ({ page }) => {
  await page.goto("/en/contact");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Save contact" })).toBeInViewport(
    { ratio: 1 },
  );
});

test("the contact file has the right type and content", async ({ request }) => {
  const response = await request.get("/contact.vcf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/vcard");
  const card = await response.text();
  expect(card).toContain("FN:Leonardo Acha Boiano\r\n");
  expect(card).toMatch(/TEL;TYPE=CELL:\+\d{11}\r\n/);
  expect(card).toContain("EMAIL;TYPE=INTERNET:");
  expect(card).toContain("linkedin.com/in/");
});

test("the card address opens contact in the visitor's language with one redirect", async ({
  request,
}) => {
  for (const { locale } of languages) {
    const response = await request.get("/card", {
      headers: { "Accept-Language": locale },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(
      new RegExp(`/${locale}/contact$`),
    );
  }
});
