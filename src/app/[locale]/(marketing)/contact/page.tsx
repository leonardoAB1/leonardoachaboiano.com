import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { ContactFrame } from "@/components/contact/ContactFrame";
import { ContactLinkHub } from "@/components/contact/ContactLinkHub";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return pageMetadata({
    locale,
    pathname: "/contact",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");

  return (
    // -mt-14 pulls the frame under the fixed navbar. The global footer is
    // hidden here, so the frame fills at least one screen and grows if needed.
    <section className="-mt-14 flex min-h-svh flex-col px-3 pb-2 pt-16 sm:px-6 lg:pb-4 lg:pt-20">
      <ContactFrame
        label={t("eyebrow")}
        marqueeText={`${t("heading")} · ${t("eyebrow")}`}
        outlineText={t("outlineLine")}
      >
        <ContactLinkHub />
      </ContactFrame>
    </section>
  );
}
