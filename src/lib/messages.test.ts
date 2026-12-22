import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import fr from "../../messages/fr.json";
import it_ from "../../messages/it.json";

const catalogs: Record<string, typeof en | object> = {
  en,
  es,
  de,
  it: it_,
  fr,
};

// Arrays keep their index in the path, so a missing bullet shows up as well.
function keyPaths(value: unknown, path = ""): string[] {
  if (typeof value !== "object" || value === null) return [path];
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, `${path}.${key}`),
  );
}

describe("message catalogs", () => {
  // Only translations carry a localized university name.
  const optional = ".Timeline.entries.ucbMechatronics.org";
  const paths = (catalog: object) =>
    keyPaths(catalog)
      .filter((path) => path !== optional)
      .sort();

  for (const locale of routing.locales) {
    it(`${locale} has the same keys and list lengths as en`, () => {
      expect(paths(catalogs[locale])).toEqual(paths(en));
    });
  }
});
