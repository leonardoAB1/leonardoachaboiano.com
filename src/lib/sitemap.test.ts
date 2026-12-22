import type { IConfig } from "next-sitemap";
import { describe, expect, it } from "vitest";
import { mainProjects } from "@/data/projects";
import { routing } from "@/i18n/routing";
import { navLinks, siteUrl } from "@/lib/constants";
import sitemapConfig from "../../next-sitemap.config.js";

type PathsArgument = Parameters<NonNullable<IConfig["additionalPaths"]>>[0];

describe("sitemap", () => {
  it("lists every page in every language", async () => {
    const entries =
      (await sitemapConfig.additionalPaths?.({} as PathsArgument)) ?? [];
    const urls = entries.map((entry) => entry?.loc);
    const paths = [
      "",
      ...navLinks.map((link) => link.href),
      ...mainProjects.map((project) => `/projects/${project.slug}`),
    ];
    const expected = paths.flatMap((path) =>
      routing.locales.map((locale) => `${siteUrl}/${locale}${path}`),
    );

    expect([...urls].sort()).toEqual([...expected].sort());
  });
});
