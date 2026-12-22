import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { createElement } from "react";
import { CVDocument, type CVLabels } from "@/components/cv/pdf/CVDocument";
import { achievementKeys } from "@/data/achievements";
import { languages as languageEntries } from "@/data/languages";
import { allSkills, translatedSkillKeys } from "@/data/skills";
import { timelineEntries } from "@/data/timeline";
import type { Locale } from "@/i18n/routing";
import { siteConfig, socialLinks } from "@/lib/constants";
import { qrRoundedPath } from "@/lib/qr";
import { resolveTimelineEntry } from "@/lib/timeline-content";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;

  const [tTimeline, tCV, tAchievements, tCommon] = await Promise.all([
    getTranslations({ locale: locale as Locale, namespace: "Timeline" }),
    getTranslations({ locale: locale as Locale, namespace: "CV" }),
    getTranslations({ locale: locale as Locale, namespace: "Achievements" }),
    getTranslations({ locale: locale as Locale, namespace: "Common" }),
  ]);

  const workEntries = timelineEntries
    .filter((e) => e.cvVisible !== false && e.type === "work")
    .map((e) => resolveTimelineEntry(e, tTimeline, locale));

  // Education entries use year-only date ranges to match the original PDF format.
  const educationEntries = timelineEntries
    .filter((e) => e.cvVisible !== false && e.type === "education")
    .map((e) => {
      const resolved = resolveTimelineEntry(e, tTimeline, locale);
      const endYear =
        e.end === "present" ? new Date().getFullYear() : e.end.year;
      return { ...resolved, dateRange: `${e.start.year} - ${endYear}` };
    });

  const achievements = achievementKeys.map((key) => ({
    label: tAchievements(`${key}.label`),
    date: tAchievements(`${key}.date`),
    description: tAchievements(`${key}.description`),
  }));

  const languages = languageEntries.map(({ nameKey, levelKey }) => ({
    name: tCV(`languageNames.${nameKey}`),
    level: tCV(`languageLevels.${levelKey}`),
  }));

  const photoBuffer = await readFile(
    join(process.cwd(), "public", "images", "profile.jpg"),
  );
  const photoDataUrl = `data:image/jpeg;base64,${photoBuffer.toString("base64")}`;

  // Language-aware QR: scanning the printed CV opens the digital PDF in the same
  // language someone printed (e.g. the German print links to /de/cv/pdf).
  const qr = qrRoundedPath(`${siteConfig.url}/${locale}/cv/pdf`);

  const pdfBuffer = await renderToBuffer(
    createElement(CVDocument, {
      name: siteConfig.name,
      title: tCommon("role"),
      labels: tCV.raw("pdf") as CVLabels,
      email: siteConfig.email,
      phone: siteConfig.phone,
      location: tCV("location"),
      website: siteConfig.url,
      linkedin: socialLinks.linkedin,
      github: socialLinks.github,
      summary: tCV("summary"),
      workEntries,
      educationEntries,
      achievements,
      languages,
      hardSkills: allSkills.map((skill) => {
        const key = translatedSkillKeys[skill];
        return key ? tCV(`skillLabels.${key}`) : skill;
      }),
      softSkills: tCV.raw("softSkills") as string[],
      photoDataUrl,
      qr,
    }),
  );

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="leonardo-acha-boiano-cv-${locale}.pdf"`,
    },
  });
}
