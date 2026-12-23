import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ProjectList } from "@/components/projects/ProjectList";
import { AnimatedSection } from "@/components/shared/AnimatedSection";
import { Heading } from "@/components/ui/Typography";
import { mainProjects } from "@/data/projects";
import { Link } from "@/i18n/navigation";

const HOME_PROJECT_COUNT = 3;

export function FeaturedProjects(): ReactElement {
  const t = useTranslations("Home.FeaturedProjects");

  return (
    <Section>
      <Container>
        <AnimatedSection className="flex flex-col gap-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <Heading as="h2" size="lg">
              {t("heading")}
            </Heading>
            <Link
              href="/projects"
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              {t("viewAll")}
            </Link>
          </div>
          <ProjectList
            hasLead
            projects={mainProjects.slice(0, HOME_PROJECT_COUNT)}
          />
        </AnimatedSection>
      </Container>
    </Section>
  );
}
