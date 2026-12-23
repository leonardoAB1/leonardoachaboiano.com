import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement, ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { HideOnRoutes } from "@/components/layout/HideOnRoutes";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/layout/Providers";
import { ClientMessages } from "@/components/shared/ClientMessages";
import { PersonSchema } from "@/components/shared/PersonSchema";
import { type Locale, routing } from "@/i18n/routing";
import { siteConfig } from "@/lib/constants";
import { buildAlternates, ogLocaleFields } from "@/lib/metadata";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Serif display face for editorial accents (contact page lettering). Fraunces
// is the closest open font to the reference serif (Quincy CF): the opsz axis
// gives warm, soft display letterforms at heading sizes. WONK is intentionally
// not loaded so the quirky alternate glyphs stay off.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
  // Only the contact page uses it so far.
  preload: false,
});

// Pre-renders one static page per locale at build time instead of rendering on
// demand. Combined with setRequestLocale below, this keeps every locale fully
// static.
export function generateStaticParams(): { locale: Locale }[] {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("titleDefault");
  const description = t("description");

  return {
    title: {
      default: title,
      template: `%s - ${siteConfig.name}`,
    },
    description,
    metadataBase: new URL(siteConfig.url),
    keywords: [...siteConfig.keywords],
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    alternates: buildAlternates(locale, ""),
    openGraph: {
      type: "website",
      url: `${siteConfig.url}/${locale}`,
      title,
      description,
      siteName: siteConfig.name,
      ...ogLocaleFields(locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: ReactNode;
  params: Promise<{ locale: string }>;
}>): Promise<ReactElement> {
  const { locale } = await params;
  // Reject unknown locales with a 404 instead of rendering a broken page.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Opt this layout into static rendering for the resolved locale.
  setRequestLocale(locale);

  const tCommon = await getTranslations({ locale, namespace: "Common" });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable}`}
    >
      {/* Background (paper texture + fallback color) is owned by the body
          rule in globals.css, so no bg-* utility here. */}
      <body className="flex min-h-screen flex-col text-ink-1 antialiased">
        <PersonSchema jobTitle={tCommon("role")} />
        <ClientMessages paths={["Nav", "LanguageSwitcher", "ThemeToggle"]}>
          <Providers>
            <Navbar />
            <main className="flex-1 pt-14">{children}</main>
            {/* Contact is a viewport-fit page (no scroll); its box carries the
                copyright and socials, so the global footer stays off there. */}
            <HideOnRoutes routes={["/contact"]}>
              <Footer />
            </HideOnRoutes>
          </Providers>
        </ClientMessages>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
