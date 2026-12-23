import { expect, test } from "@playwright/test";

const languages = [
  { locale: "en", save: "Save contact" },
  { locale: "es", save: "Guardar contacto" },
  { locale: "de", save: "Kontakt speichern" },
  { locale: "it", save: "Salva contatto" },
  { locale: "fr", save: "Enregistrer le contact" },
];

test("contact page lists every link and turns the photo to the qr code", async ({
  page,
}, testInfo) => {
  await page.goto("/en/contact");
  const main = page.getByRole("main");

  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    "Leonardo Acha Boiano",
  );
  await expect(main.getByRole("link")).toHaveCount(9);
  await expect(main.getByRole("textbox")).toHaveCount(0);
  await page.waitForTimeout(3000);
  await page.screenshot({
    path: testInfo.outputPath(`contact-${testInfo.project.name}.png`),
    fullPage: true,
  });

  await main.getByRole("button", { name: "Show QR code" }).click();
  await expect(main.getByRole("button", { name: "Show photo" })).toBeVisible();
  await expect(
    main.getByRole("img", { name: "QR code linking to this page" }),
  ).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({
    path: testInfo.outputPath(`contact-${testInfo.project.name}-qr.png`),
    fullPage: true,
  });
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

test("saving the contact needs no scrolling and the featured card opens the project", async ({
  page,
}) => {
  await page.goto("/en/contact");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Save contact" })).toBeInViewport(
    { ratio: 1 },
  );
  await main.getByRole("link", { name: /robot that climbs walls/ }).click();
  await expect(page).toHaveURL(/\/en\/projects\/talos$/);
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
