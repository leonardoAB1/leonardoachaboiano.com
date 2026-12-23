import { UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { ContactFeatured } from "@/components/contact/ContactFeatured";
import { ContactLinkCard } from "@/components/contact/ContactLinkCard";
import { ContactSocialRow } from "@/components/contact/ContactSocialRow";
import { ProfileQrToggle } from "@/components/contact/ProfileQrToggle";
import { buttonClasses } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { contactLinks } from "@/data/contact-links";
import { siteConfig } from "@/lib/constants";
import { qrRoundedPath } from "@/lib/qr";

const STAGGER_MS = 45;

export function ContactLinkHub(): ReactElement {
  const t = useTranslations("Contact");
  const tCommon = useTranslations("Common");
  // Built on the server, so the qrcode library never reaches the browser.
  const qr = qrRoundedPath(`${siteConfig.url}/card`);

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center px-4 py-8 text-center sm:py-10">
      <ProfileQrToggle
        photoSrc="/images/headshot.webp"
        photoAlt={siteConfig.name}
        qrAlt={t("qrAlt")}
        qrPath={qr.path}
        qrViewBox={qr.viewBox}
        tapHint={t("tapHint")}
        qrCaption={t("qrCaption")}
        showQrLabel={t("showQr")}
        showPhotoLabel={t("showPhoto")}
      />
      <Heading
        as="h1"
        size="lg"
        className="mt-4 font-serif tracking-normal text-brand"
      >
        {siteConfig.name}
      </Heading>
      <Text size="sm">{tCommon("role")}</Text>
      <Text size="sm" className="mt-3 max-w-sm">
        {t("intro")}
      </Text>

      <a
        href="/contact.vcf"
        className={buttonClasses({
          size: "lg",
          className: "mt-6 w-full gap-2 rounded-none",
        })}
      >
        <UserPlus aria-hidden="true" className="size-5" />
        {t("saveContact")}
      </a>

      <ContactFeatured />

      <ul className="mt-2 flex w-full flex-col gap-2 text-left">
        {contactLinks.map((link, index) => (
          <li
            key={link.id}
            className="rise-in"
            style={{ animationDelay: `${(index + 1) * STAGGER_MS}ms` }}
          >
            <ContactLinkCard
              link={link}
              title={t(`links.${link.id}.title`)}
              description={
                t.has(`links.${link.id}.description`)
                  ? t(`links.${link.id}.description`)
                  : undefined
              }
            />
          </li>
        ))}
      </ul>

      <ContactSocialRow />
    </div>
  );
}
