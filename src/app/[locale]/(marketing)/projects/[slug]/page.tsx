import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import { mainProjects } from "@/data/projects";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/metadata";

interface ProjectPageProps {
  params: Promise<{ locale: Locale; slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return mainProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = mainProjects.find((entry) => entry.slug === slug);
  if (!project) return {};
  const t = await getTranslations({ locale, namespace: "Projects" });
  return pageMetadata({
    locale,
    pathname: `/projects/${slug}`,
    title: t(`${project.id}.title`),
    description: t(`${project.id}.description`),
  });
}

export default async function ProjectPage({
  params,
}: ProjectPageProps): Promise<ReactElement> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = mainProjects.find((entry) => entry.slug === slug);
  if (!project) notFound();

  return (
    <Section>
      <Container>
        <ProjectDetail project={project} />
      </Container>
    </Section>
  );
}
