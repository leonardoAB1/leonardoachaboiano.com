import { UserPlus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { ContactLinks } from "@/components/contact/ContactLinks";
import { ContactPortrait } from "@/components/contact/ContactPortrait";
import { QrPopover } from "@/components/contact/QrPopover";
import { buttonClasses } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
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
    // -mt-14 pulls the portrait under the fixed navbar. The global footer is
    // hidden here.
    <section className="-mt-14 lg:grid lg:min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <ContactPortrait />
      <div className="mx-auto w-full max-w-xl px-6 pb-10 pt-7 sm:px-8 lg:self-center lg:py-24">
        <Text size="lg" className="max-w-[36ch]">
          {t("intro")}
        </Text>
        <div className="mt-6 flex gap-3">
          <a
            href="/contact.vcf"
            className={buttonClasses({
              size: "lg",
              className:
                "h-13 flex-1 gap-2 whitespace-nowrap rounded-full px-4",
            })}
          >
            <UserPlus aria-hidden="true" className="size-5" />
            {t("saveContact")}
          </a>
          <QrPopover />
        </div>
        <ContactLinks />
      </div>
    </section>
  );
}
