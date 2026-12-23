import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { AnimatedSection } from "@/components/shared/AnimatedSection";
import { buttonClasses } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { Link } from "@/i18n/navigation";

export function ContactCTA(): ReactElement {
  const t = useTranslations("Home.ContactCTA");

  return (
    <Section className="border-t border-border">
      <Container>
        <AnimatedSection className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <Heading as="h2" size="lg">
              {t("heading")}
            </Heading>
            <Text>{t("subtitle")}</Text>
          </div>
          <Link
            href="/contact"
            className={buttonClasses({ size: "lg", className: "shrink-0" })}
          >
            {t("getInTouch")}
          </Link>
        </AnimatedSection>
      </Container>
    </Section>
  );
}
