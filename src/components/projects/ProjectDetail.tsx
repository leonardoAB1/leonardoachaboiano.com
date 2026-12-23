import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { MoreProjects } from "@/components/projects/MoreProjects";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectStory } from "@/components/projects/ProjectStory";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow, Heading, Text } from "@/components/ui/Typography";
import type { MainProject } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface ProjectDetailProps {
  project: MainProject;
}

export function ProjectDetail({ project }: ProjectDetailProps): ReactElement {
  const t = useTranslations("Projects");

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <Link
          href="/projects"
          className="flex w-fit items-center gap-2 text-sm text-ink-3 transition-colors hover:text-brand"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("labels.back")}
        </Link>
        <Eyebrow className="mt-4">{t(`${project.id}.context`)}</Eyebrow>
        <Heading as="h1" size="xl">
          {t(`${project.id}.title`)}
        </Heading>
        <Text size="lg" className="max-w-2xl">
          {t(`${project.id}.description`)}
        </Text>
      </header>

      {project.cover ? (
        <div
          className={cn(
            "isolate overflow-hidden rounded-lg",
            project.isCutout && "bg-surface-tile",
          )}
        >
          <Photo
            src={project.cover.src}
            alt={t(`${project.id}.coverAlt`)}
            width={project.cover.width}
            height={project.cover.height}
            priority
            sizes="(max-width: 1024px) calc(100vw - 3rem), 60rem"
            className={cn(
              "max-h-[36rem] w-full",
              project.isCutout
                ? "object-contain mix-blend-multiply"
                : "object-cover",
            )}
          />
        </div>
      ) : null}

      <ProjectFacts project={project} className="grid gap-x-8 sm:grid-cols-3" />
      <ProjectStory project={project} />
      <MoreProjects current={project} />
    </article>
  );
}
